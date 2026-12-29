"use client";

// P2P File Transfer — Send Anywhere-style, up to 50 GB, zero server storage.
//
// Same architecture as the P2P Chat tool: the free PeerJS cloud broker
// (0.peerjs.com) only relays the one-time WebRTC handshake so the two browsers
// can find each other. After that, every byte flows directly between the two
// devices over an encrypted (DTLS) RTCDataChannel — the broker never sees the
// files, nothing is stored anywhere, and closing the page destroys the room.
//
// Sender: picks files → gets a 6-digit code + QR + invite link. When the
// receiver pairs, the sender negotiates "turbo mode": the receiver opens 3
// extra parallel data channels to the same peer, and chunks are striped
// across all 4 (offset-tagged so they can be reassembled in order). If the
// handshake fails the sender falls back to a single channel — both sides
// accept either frame format, so mixed old/new versions still interoperate.
// Each file is announced with a small JSON control message.
//
// Receiver: enters the code (or scans the QR / opens the link), picks a save
// location once (File System Access API) and files stream straight to disk.
// Browsers without FSA (Firefox, Safari, iOS) fall back to in-memory buffers
// and get one download link per finished file.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Peer, { type DataConnection } from "peerjs";

import { UiIcon, type UiIconName } from "@/components/ui-icon";
import { FileUploader } from "@/components/file-uploader";
import { SameNetSync } from "@/components/same-net-sync";
import {
  MIN_CHUNK,
  MAX_CHUNK,
  CHUNK_SAFETY_MARGIN,
  DEFAULT_CHUNK,
  TURBO_FLAG,
  FRAME_HDR,
  TURBO_CHANNELS,
  TURBO_CHUNK,
  TURBO_HIGH_WATER,
  BUFFER_HIGH_WATER,
  DISK_BATCH_BYTES,
  READ_BLOCK_BYTES,
  buildTurboFrame,
  writeTurboFrameInto,
  buildLegacyFrame,
  parseBinaryFrame,
  sanitizeTransferFilename,
} from "@/lib/transfer-protocol";
// ─── Constants ───────────────────────────────────────────────────────────

const CODE_LENGTH = 6;
const CODE_TTL_MS = 10 * 60 * 1000; // pairing code expires after 10 minutes

function bestChunkSize(conn: DataConnection): number {
  try {
    const max = (conn.peerConnection as RTCPeerConnection | undefined)?.sctp?.maxMessageSize;
    if (typeof max === "number" && max > MIN_CHUNK + CHUNK_SAFETY_MARGIN) {
      return Math.max(MIN_CHUNK, Math.min(MAX_CHUNK, max - CHUNK_SAFETY_MARGIN));
    }
  } catch {
    /* noop */
  }
  return DEFAULT_CHUNK; // conservative cross-browser fallback
}

const TURBO_OPEN_TIMEOUT_MS = 4_000;
const TURBO_ACK_TIMEOUT_MS = 4_800; // slightly longer than receiver open timeout so turbo succeeds over WAN

/** Resolves when the channel drains below the high-water mark (event-driven, with a poll safety net). */
function drainChannel(dc: RTCDataChannel, highWater: number): Promise<void> {
  return new Promise((resolve) => {
    if (dc.readyState !== "open" || dc.bufferedAmount <= highWater) {
      resolve();
      return;
    }
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      dc.removeEventListener("bufferedamountlow", finish);
      resolve();
    };
    dc.addEventListener("bufferedamountlow", finish);
    window.setTimeout(finish, 25); // ultra-tight safety net to prevent stall gaps
  });
}

/**
 * Load-balanced multi-channel sender. JSON control messages and binary turbo
 * frames go down whichever channel currently has the fewest buffered bytes;
 * backpressure waits until any channel drains below its ceiling.
 */
class TurboTransport {
  private readonly channels: DataConnection[];
  private readonly highWater: number;
  private configuredDcs = new WeakSet<RTCDataChannel>();

  constructor(channels: DataConnection[], highWater: number) {
    this.channels = channels;
    this.highWater = highWater;
    this.ensureThresholds();
  }

  private ensureThresholds(): void {
    for (const c of this.channels) {
      if (c.dataChannel && !this.configuredDcs.has(c.dataChannel)) {
        this.configuredDcs.add(c.dataChannel);
        try {
          c.dataChannel.bufferedAmountLowThreshold = Math.floor(this.highWater / 2);
        } catch {
          /* noop */
        }
      }
    }
  }

  /** Best safe chunk size across all open channels (up to 240 KB on Chromium↔Chromium). */
  bestChunkSize(): number {
    let minMax = MAX_CHUNK;
    let found = false;
    for (const c of this.channels) {
      if (!c.open) continue;
      const sz = bestChunkSize(c);
      if (sz < minMax) minMax = sz;
      found = true;
    }
    return found ? Math.max(MIN_CHUNK, Math.min(MAX_CHUNK, minMax)) : TURBO_CHUNK;
  }

  get ready(): boolean {
    return this.channels.some((c) => c.open);
  }

  /** True once every open channel is backed up to its ceiling. */
  get saturated(): boolean {
    for (const c of this.channels) {
      if (c.open && (!c.dataChannel || c.dataChannel.bufferedAmount < this.highWater)) return false;
    }
    return this.ready;
  }

  /** The open channel with the fewest bytes still in flight. */
  private pick(): DataConnection {
    this.ensureThresholds();
    let best: DataConnection | null = null;
    let bestAmount = Number.POSITIVE_INFINITY;
    for (const c of this.channels) {
      if (!c.open) continue;
      const amount = c.dataChannel ? c.dataChannel.bufferedAmount : 0;
      if (amount < bestAmount) {
        bestAmount = amount;
        best = c;
      }
    }
    if (!best) throw new Error("Connection lost");
    return best;
  }

  sendJSON(json: string): void {
    this.pick().send(json);
  }

  /** Turbo frame: [u32 fileId|TURBO_FLAG][f64 offset][payload]. */
  sendFrame(fileId: number, offset: number, chunk: ArrayBuffer | Uint8Array): void {
    this.pick().send(buildTurboFrame(fileId, offset, chunk));
  }

  /** Send a pre-built reusable frame buffer (zero GC churn on 2GB+ transfers). */
  sendRawFrame(frame: ArrayBuffer | Uint8Array): void {
    this.pick().send(frame);
  }

  /** Legacy frame: [u32 fileId][payload] — used in single-channel mode. */
  sendLegacyFrame(fileId: number, chunk: ArrayBuffer | Uint8Array): void {
    this.pick().send(buildLegacyFrame(fileId, chunk));
  }

  /** Resolves once at least one channel has room below its ceiling. */
  async waitForDrain(isCancelled: () => boolean): Promise<void> {
    this.ensureThresholds();
    for (;;) {
      if (isCancelled()) throw new Error("cancelled");
      if (!this.ready) throw new Error("Connection lost");
      const open = this.channels.filter((c) => c.open);
      const roomy = open.some((c) => !c.dataChannel || c.dataChannel.bufferedAmount < this.highWater);
      if (roomy) return;
      await Promise.race([
        ...open.map((c) => (c.dataChannel ? drainChannel(c.dataChannel, this.highWater) : Promise.resolve())),
        sleep(15),
      ]);
    }
  }

  /** Wait until all in-flight WebRTC send buffers flush before marking transfer complete. */
  async waitForAllDrained(isCancelled: () => boolean, maxWaitMs = 15_000): Promise<void> {
    const deadline = Date.now() + maxWaitMs;
    while (Date.now() < deadline) {
      if (isCancelled()) throw new Error("cancelled");
      const open = this.channels.filter((c) => c.open);
      if (open.length === 0) break;
      const pending = open.reduce((sum, c) => sum + (c.dataChannel ? c.dataChannel.bufferedAmount : 0), 0);
      if (pending === 0) return;
      await sleep(50);
    }
  }
}

const MAX_TOTAL_BYTES = 50 * 1024 * 1024 * 1024; // 50 GB
const JOIN_TIMEOUT_MS = 30_000;
const ICE_SERVERS: RTCIceServer[] = [
  {
    urls: [
      "stun:stun.l.google.com:19302",
      "stun:stun1.l.google.com:19302",
      "stun:stun2.l.google.com:19302",
    ],
  },
  { urls: "stun:stun.cloudflare.com:3478" },
  {
    urls: [
      "turn:openrelay.metered.ca:80",
      "turn:openrelay.metered.ca:443?transport=tcp",
      "turns:openrelay.metered.ca:443?transport=tcp",
    ],
    username: "openrelayproject",
    credential: "openrelayproject",
  },
];

// ─── Wire protocol ───────────────────────────────────────────────────────
// Control messages are JSON strings; file bytes are raw ArrayBuffer frames
// (serialization "raw" = untouched passthrough). Legacy frames: [u32 file id]
// [payload], strictly sequential. Turbo frames: [u32 file id | 0x80000000]
// [f64 offset][payload] — striped across parallel data channels and
// reassembled in order on the receiving side.

interface HelloMsg {
  t: "hello";
  device: string;
}
interface AcceptMsg {
  t: "accept";
  device: string;
}
interface ManifestMsg {
  t: "manifest";
  files: FileMeta[];
  totalSize: number;
}
interface FileStartMsg {
  t: "file-start";
  id: number;
  name: string;
  size: number;
  mime: string;
  /** 0-based index within the manifest. */
  idx: number;
  count: number;
}
interface FileDoneMsg {
  t: "file-done";
  id: number;
}
interface AllDoneMsg {
  t: "all-done";
}
interface CancelMsg {
  t: "cancel";
  reason: string;
}
interface TurboHelloMsg {
  t: "turbo-hello";
  channels: number;
}
interface TurboReadyMsg {
  t: "turbo-ready";
  channels: number;
}

type ControlMsg =
  | HelloMsg
  | AcceptMsg
  | ManifestMsg
  | FileStartMsg
  | FileDoneMsg
  | AllDoneMsg
  | CancelMsg
  | TurboHelloMsg
  | TurboReadyMsg;

interface FileMeta {
  id: number;
  name: string;
  size: number;
  mime: string;
}

// ─── Small helpers ───────────────────────────────────────────────────────

const CODE_CHARS = "0123456789";

function generateCode(): string {
  const buf = new Uint32Array(CODE_LENGTH);
  crypto.getRandomValues(buf);
  let out = "";
  for (let i = 0; i < CODE_LENGTH; i++) out += CODE_CHARS[buf[i] % 10];
  return out;
}

function normalizeCode(input: string): string {
  return input.replace(/\D/g, "").slice(0, CODE_LENGTH);
}

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let value = bytes;
  let i = 0;
  while (value >= 1024 && i < units.length - 1) {
    value /= 1024;
    i++;
  }
  return `${value >= 100 || i === 0 ? Math.round(value) : value.toFixed(1)} ${units[i]}`;
}

function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function fileIcon(name: string, mime: string): UiIconName {
  const lower = name.toLowerCase();
  if (mime.startsWith("image/")) return "fileImage";
  if (mime.startsWith("video/")) return "fileVideo";
  if (mime.startsWith("audio/")) return "fileAudio";
  if (mime === "application/pdf" || lower.endsWith(".pdf")) return "filePdf";
  if (/\.(zip|rar|7z|tar|gz|bz2|xz)$/.test(lower) || mime.includes("zip")) return "fileArchive";
  if (/\.(docx?|odt|rtf)$/.test(lower)) return "fileDoc";
  if (/\.(pptx?|key)$/.test(lower)) return "fileSlides";
  if (/\.(xlsx?|csv|ods)$/.test(lower)) return "fileSheet";
  if (mime.startsWith("text/") || /\.(txt|md|json|xml|html?)$/.test(lower)) return "fileText";
  if (/\.(exe|dmg|apk|msi|appimage)$/.test(lower)) return "gear";
  return "fileGeneric";
}

function guessDevice(): string {
  const ua = navigator.userAgent;
  const os = /Android/i.test(ua)
    ? "Android"
    : /iPhone|iPad|iPod/i.test(ua)
      ? "iOS"
      : /Mac/i.test(ua)
        ? "Mac"
        : /Windows/i.test(ua)
          ? "Windows"
          : /Linux/i.test(ua)
            ? "Linux"
            : "Device";
  const browser = /Edg\//i.test(ua)
    ? "Edge"
    : /OPR\//i.test(ua)
      ? "Opera"
      : /Chrome\//i.test(ua)
        ? "Chrome"
        : /Firefox\//i.test(ua)
          ? "Firefox"
          : /Safari\//i.test(ua)
            ? "Safari"
            : "Browser";
  return `${os} · ${browser}`;
}

/** Receiver save target: either a disk directory handle or in-memory buffers. */
interface SaveTarget {
  streaming: boolean;
  dir?: FileSystemDirectoryHandle;
  /** Fallback map: fileId → offset-tagged chunks (memory receive mode). */
  memory: Map<number, { offset: number; chunk: Uint8Array | ArrayBuffer }[]>;
}

interface ReceivedFile {
  id: number;
  idx: number;
  name: string;
  size: number;
  mime: string;
  received: number;
  /** Bytes contiguous-from-zero written (disk) or held in order (memory). */
  ingested: number;
  done: boolean;
  /** Sender announced completion — finalization may still be pending bytes. */
  doneSignaled?: boolean;
  url?: string;
  savedToDisk?: boolean;
  failed?: boolean;
}

const sleep = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));

function Spinner({ light = false }: { light?: boolean }) {
  return (
    <span
      className={`w-4 h-4 rounded-full border-2 animate-spin-slow shrink-0 inline-block ${
        light ? "border-white/25 border-t-white" : "border-border-strong border-t-accent"
      }`}
      aria-hidden="true"
    />
  );
}

// ─── Component ───────────────────────────────────────────────────────────

type Role = null | "sending" | "receiving";

interface LogEntry {
  id: number;
  ts: number;
  text: string;
  tone: "info" | "success" | "error";
}

export function TransferClient() {
  const [role, setRole] = useState<Role>(null);
  const [error, setError] = useState<string | null>(null);

  // Sender state
  const [files, setFiles] = useState<File[]>([]);
  const [phase, setPhase] = useState<"idle" | "creating" | "waiting" | "connected" | "transferring" | "done" | "failed">("idle");
  const [code, setCode] = useState("");
  const [codeExpiry, setCodeExpiry] = useState<number | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [showQr, setShowQr] = useState(false);
  const [copied, setCopied] = useState<"code" | "link" | null>(null);
  const [peerDevice, setPeerDevice] = useState<string | null>(null);
  const [sentBytes, setSentBytes] = useState(0);
  const [sendStartedAt, setSendStartedAt] = useState<number | null>(null);
  const [sendFinishedAt, setSendFinishedAt] = useState<number | null>(null);
  const [activeName, setActiveName] = useState<string | null>(null);
  const [activeProgress, setActiveProgress] = useState(0);
  const [elapsedTick, setElapsedTick] = useState(0);
  // Ticker-sampled timestamp — render code reads this instead of Date.now(),
  // keeping render pure while still updating once per second.
  const [nowTs, setNowTs] = useState(() => (typeof window === "undefined" ? 0 : Date.now()));

  // Receiver state
  const [codeInput, setCodeInput] = useState(() =>
    typeof window === "undefined" ? "" : normalizeCode(new URLSearchParams(window.location.search).get("code") ?? "")
  );
  const [joinPhase, setJoinPhase] = useState<"idle" | "connecting" | "connected" | "transferring" | "done" | "failed">("idle");
  const [incoming, setIncoming] = useState<ReceivedFile[]>([]);
  const [manifestCount, setManifestCount] = useState(0);
  const [manifestSize, setManifestSize] = useState(0);
  const [saveMode, setSaveMode] = useState<"streaming" | "memory" | null>(null);
  const [receivedBytes, setReceivedBytes] = useState(0);
  const [pickProgress, setPickProgress] = useState(false);

  // Shared refs
  const peerRef = useRef<Peer | null>(null);
  const connRef = useRef<DataConnection | null>(null);
  const filesRef = useRef<File[]>([]);
  const cancelRef = useRef(false);
  const intentionallyClosedRef = useRef(false);
  const logIdRef = useRef(0);
  const joinTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const expiryTimerRef = useRef<number | null>(null);
  const saveTargetRef = useRef<SaveTarget | null>(null);
  const codeRef = useRef("");
  const mountedRef = useRef(false);
  const transferActiveRef = useRef(false);
  const sentBytesRef = useRef(0);
  const receivedBytesRef = useRef(0);
  const activeProgressRef = useRef(0);
  const lastFlushRef = useRef(0);
  const receiveActiveRef = useRef(false);
  const deviceName = useMemo(() => (typeof navigator === "undefined" ? "Device" : guessDevice()), []);

  const totalBytes = useMemo(() => files.reduce((sum, f) => sum + f.size, 0), [files]);
  const totalSizeTooBig = totalBytes > MAX_TOTAL_BYTES;

  const inviteLink =
    typeof window !== "undefined" && code ? `${window.location.origin}/transfer?code=${code}` : "";

  // ─── Logs ──────────────────────────────────────────────────────────────
  const [log, setLog] = useState<LogEntry[]>([]);
  // Warn user before reloading or closing tab while a transfer is active
  useEffect(() => {
    const active =
      phase === "transferring" ||
      phase === "connected" ||
      joinPhase === "transferring" ||
      joinPhase === "connected";
    if (!active) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [phase, joinPhase]);

  const addLog = useCallback((text: string, tone: LogEntry["tone"] = "info") => {
    const id = ++logIdRef.current;
    setLog((prev) => [...prev.slice(-40), { id, ts: Date.now(), text, tone }]);
  }, []);

  // Countdown ticker for code expiry + elapsed time (only active when waiting or transferring)
  useEffect(() => {
    const active =
      phase === "waiting" ||
      phase === "transferring" ||
      joinPhase === "transferring";
    if (!active) return;
    const t = window.setInterval(() => {
      setElapsedTick((v) => v + 1);
      setNowTs(Date.now());
    }, 1000);
    return () => window.clearInterval(t);
  }, [phase, joinPhase]);

  useEffect(() => {
    filesRef.current = files;
  }, [files]);

  const clearTimers = useCallback(() => {
    for (const ref of [joinTimerRef, copyTimerRef, expiryTimerRef]) {
      if (ref.current !== null) {
        window.clearTimeout(ref.current);
        ref.current = null;
      }
    }
  }, []);

  const destroyPeer = useCallback(() => {
    try {
      connRef.current?.close();
    } catch {
      /* noop */
    }
    try {
      peerRef.current?.destroy();
    } catch {
      /* noop */
    }
    connRef.current = null;
    peerRef.current = null;
  }, []);

  const teardown = useCallback(() => {
    clearTimers();
    cancelRef.current = true;
    destroyPeer();
    cancelRef.current = false;
    intentionallyClosedRef.current = false;
    transferActiveRef.current = false;
  }, [clearTimers, destroyPeer]);

  // Unmount cleanup that survives Fast Refresh (dev) and StrictMode's
  // double-mount: destruction is deferred a tick and skipped entirely if the
  // component mounted again in the meantime — a live P2P link is never killed
  // by a dev-time rebuild. Real tab closes are handled by `pagehide` below.
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      window.setTimeout(() => {
        if (mountedRef.current) return; // remounted (Fast Refresh) — keep the link
        clearTimers();
        try {
          connRef.current?.close();
        } catch {
          /* noop */
        }
        try {
          peerRef.current?.destroy();
        } catch {
          /* noop */
        }
      }, 300);
    };
  }, [clearTimers]);

  // Tell the other device when this tab actually closes (skip bfcache hides).
  useEffect(() => {
    const onHide = (e: PageTransitionEvent) => {
      if (e.persisted) return;
      try {
        connRef.current?.close();
        peerRef.current?.destroy();
      } catch {
        /* noop */
      }
    };
    window.addEventListener("pagehide", onHide);
    return () => window.removeEventListener("pagehide", onHide);
  }, []);

  // Guard long transfers against accidental tab closes.
  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!transferActiveRef.current) return;
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, []);

  const copyToClipboard = useCallback(async (text: string, key: "code" | "link") => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
      } catch {
        /* noop */
      }
      document.body.removeChild(ta);
    }
    setCopied(key);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopied(null), 2000);
  }, []);

  // ─── Sender: send a whole queue of files ───────────────────────────────
  const sendAllFiles = useCallback(
    async (conn: DataConnection, transport: TurboTransport | null = null) => {
      const queue = filesRef.current;
      const total = queue.reduce((s, f) => s + f.size, 0);
      sentBytesRef.current = 0;
      lastFlushRef.current = 0;
      setSentBytes(0);
      setPhase("transferring");
      setSendStartedAt(Date.now());
      transferActiveRef.current = true;
      addLog(`Transferring ${queue.length} file${queue.length === 1 ? "" : "s"} (${formatBytes(total)})…`);
      try {
        const manifest: ManifestMsg = {
          t: "manifest",
          files: queue.map((f, i) => ({ id: i, name: f.name, size: f.size, mime: f.type || "application/octet-stream" })),
          totalSize: total,
        };
        const rootWire = transport ?? new TurboTransport([conn], BUFFER_HIGH_WATER);
        rootWire.sendJSON(JSON.stringify(manifest));

        const chunkSize = transport ? transport.bestChunkSize() : bestChunkSize(conn);
        const scratchFrame = new ArrayBuffer(FRAME_HDR + chunkSize);
        addLog(`Streaming with ${formatBytes(chunkSize)} chunks${transport ? " across parallel channels" : ""}…`);
        for (let i = 0; i < queue.length; i++) {
          if (cancelRef.current) throw new Error("cancelled");
          const file = queue[i];
          const mime = file.type || "application/octet-stream";
          const wireId = i;
          setActiveName(file.name);
          setActiveProgress(0);
          activeProgressRef.current = 0;

          const wire = rootWire;
          wire.sendJSON(
            JSON.stringify({ t: "file-start", id: wireId, name: file.name, size: file.size, mime, idx: i, count: queue.length } satisfies FileStartMsg)
          );

          // 4 MB super-block read-ahead pipeline: minimizes disk IPC roundtrips on 4GB+ files,
          // then slices 240 KB wire frames synchronously and bursts without awaiting until saturated.
          let blockStart = 0;
          let pendingBlock: Promise<ArrayBuffer | null> =
            file.size > 0
              ? file.slice(0, Math.min(file.size, READ_BLOCK_BYTES)).arrayBuffer()
              : Promise.resolve(null);

          while (blockStart < file.size) {
            if (cancelRef.current) throw new Error("cancelled");
            const blockBuf = await pendingBlock;
            if (blockBuf === null || blockBuf.byteLength === 0) break;
            const nextBlockStart = blockStart + blockBuf.byteLength;
            pendingBlock =
              nextBlockStart < file.size
                ? file.slice(nextBlockStart, Math.min(file.size, nextBlockStart + READ_BLOCK_BYTES)).arrayBuffer()
                : Promise.resolve(null);

            const blockView = new Uint8Array(blockBuf);
            let localOff = 0;
            while (localOff < blockView.byteLength) {
              if (cancelRef.current) throw new Error("cancelled");
              if (!wire.ready) throw new Error("Connection lost");
              const end = Math.min(blockView.byteLength, localOff + chunkSize);
              const sliceView = blockView.subarray(localOff, end);
              const absOffset = blockStart + localOff;

              if (wire.saturated) {
                await wire.waitForDrain(() => cancelRef.current);
              }
              if (transport) {
                wire.sendRawFrame(writeTurboFrameInto(scratchFrame, wireId, absOffset, sliceView));
              } else {
                wire.sendLegacyFrame(wireId, sliceView);
              }

              localOff = end;
              sentBytesRef.current += sliceView.byteLength;
              const filePos = blockStart + localOff;
              activeProgressRef.current = file.size > 0 ? filePos / file.size : 1;
              const t = Date.now();
              if (t - lastFlushRef.current >= 200) {
                lastFlushRef.current = t;
                setSentBytes(sentBytesRef.current);
                setActiveProgress(activeProgressRef.current);
              }
            }
            blockStart = nextBlockStart;
          }
          void pendingBlock;
          wire.sendJSON(JSON.stringify({ t: "file-done", id: wireId } satisfies FileDoneMsg));
        }

        rootWire.sendJSON(JSON.stringify({ t: "all-done" } satisfies AllDoneMsg));
        await rootWire.waitForAllDrained(() => cancelRef.current);
        setActiveName(null);
        setActiveProgress(1);
        setSentBytes(sentBytesRef.current);
        setSendFinishedAt(Date.now());
        setPhase("done");
        transferActiveRef.current = false;
        addLog("All files sent — transfer complete.", "success");
      } catch (err) {
        transferActiveRef.current = false;
        if (cancelRef.current) {
          setPhase("idle");
          return;
        }
        setActiveName(null);
        setPhase("failed");
        const message = err instanceof Error && err.message === "Connection lost"
          ? "Connection to the other device was lost."
          : "Sending failed — the connection dropped.";
        setError(message);
        addLog(message, "error");
        try {
          conn.send(JSON.stringify({ t: "cancel", reason: "sender-error" } satisfies CancelMsg));
        } catch {
          /* noop */
        }
      }
    },
    [addLog]
  );

  // ─── Receiver: control message handling ────────────────────────────────
  const attachReceiverConn = useCallback(
    (conn: DataConnection, saveTarget: SaveTarget) => {
      const incomingById = new Map<number, ReceivedFile>();
      const memoryParts = saveTarget.memory;
      const dir = saveTarget.dir;
      // One writable per active file when streaming to disk — chunks are written
      // sequentially as they arrive, so 50 GB never has to fit in RAM.
      const writables = new Map<number, FileSystemWritableFileStream>();
      const opfsHandles = new Map<number, FileSystemFileHandle>();
      const streamingFiles = new Set<number>();
      // Strict write serialization + 2 MB batching to cut disk IPC calls 30x on 4GB+ files.
      const writeChains = new Map<number, Promise<void>>();
      const writeBatches = new Map<number, (Uint8Array | ArrayBuffer)[]>();
      const writeBatchBytes = new Map<number, number>();
      // Offset-tagged chunks that arrived before the writable finished opening.
      const pendingBeforeWritable = new Map<number, { offset: number; chunk: Uint8Array | ArrayBuffer }[]>();
      // Out-of-order chunks (turbo mode stripes across parallel channels).
      const reorder = new Map<number, Map<number, Uint8Array | ArrayBuffer>>();
      // Parallel channels opened on the sender's turbo-hello offer.
      const turboConns: DataConnection[] = [];

      /** Contiguous-prefix bookkeeping: returns true if this offset was the next expected byte. */
      const nextOffset = (rf: ReceivedFile) => rf.ingested;

      /** Flush every buffered chunk that is now contiguous, iteratively (zero recursion). */
      const flushReorder = (rf: ReceivedFile, writeChunk: (id: number, chunk: Uint8Array | ArrayBuffer) => void) => {
        const buf = reorder.get(rf.id);
        if (!buf) return;
        for (;;) {
          const chunk = buf.get(rf.ingested);
          if (!chunk) break;
          buf.delete(rf.ingested);
          rf.ingested += chunk.byteLength;
          writeChunk(rf.id, chunk);
        }
        if (buf.size === 0) reorder.delete(rf.id);
      };

      let finalizeIfComplete: (rf: ReceivedFile) => void = () => {};
      const makeIngester = (writeChunk: (id: number, chunk: Uint8Array | ArrayBuffer, onFail?: () => void) => void) => {
        const ingest = (id: number, chunk: Uint8Array | ArrayBuffer, offset: number) => {
          const rf = incomingById.get(id);
          if (!rf || offset !== rf.ingested) return; // stale/duplicate — ignore
          rf.ingested = offset + chunk.byteLength;
          writeChunk(id, chunk);
          flushReorder(rf, writeChunk);
          if (rf.doneSignaled && rf.ingested >= rf.size) finalizeIfComplete(rf);
        };
        return ingest;
      };

      const flushWriteBatch = (id: number, onFail?: () => void) => {
        const batch = writeBatches.get(id);
        if (!batch || batch.length === 0) return;
        const totalLen = writeBatchBytes.get(id) ?? 0;
        writeBatches.set(id, []);
        writeBatchBytes.set(id, 0);
        const prev = writeChains.get(id) ?? Promise.resolve();
        const next = prev
          .then(async () => {
            const w = writables.get(id);
            if (!w) return;
            if (batch.length === 1) {
              await w.write(batch[0] as BufferSource);
            } else {
              // Coalesce into a single contiguous Uint8Array for direct BufferSource IPC write (much faster than Blob)
              const merged = new Uint8Array(totalLen);
              let pos = 0;
              for (let i = 0; i < batch.length; i++) {
                const item = batch[i];
                const u8 = item instanceof Uint8Array ? item : new Uint8Array(item);
                merged.set(u8, pos);
                pos += u8.byteLength;
              }
              await w.write(merged);
            }
          })
          .catch(() => {
            writables.delete(id);
            streamingFiles.delete(id);
            const rf = incomingById.get(id);
            if (rf) rf.savedToDisk = false;
            const parts = memoryParts.get(id) ?? [];
            for (const c of batch) parts.push({ offset: -1, chunk: c });
            memoryParts.set(id, parts);
            onFail?.();
          });
        writeChains.set(id, next);
      };

      const enqueueWrite = (id: number, chunk: Uint8Array | ArrayBuffer, onFail?: () => void) => {
        const batch = writeBatches.get(id) ?? [];
        batch.push(chunk);
        writeBatches.set(id, batch);
        const nextBytes = (writeBatchBytes.get(id) ?? 0) + chunk.byteLength;
        writeBatchBytes.set(id, nextBytes);
        if (nextBytes >= DISK_BATCH_BYTES) {
          flushWriteBatch(id, onFail);
        }
      };

      const closeWritable = async (id: number, keep: boolean) => {
        if (keep) flushWriteBatch(id);
        else {
          writeBatches.delete(id);
          writeBatchBytes.delete(id);
        }
        // Wait for all queued writes to finish before closing/aborting.
        await writeChains.get(id);
        writeChains.delete(id);
        const w = writables.get(id);
        if (!w) return;
        writables.delete(id);
        try {
          if (keep) await w.close();
          else await w.abort();
        } catch {
          /* noop */
        }
      };

      const finalizeMemoryFile = (rf: ReceivedFile) => {
        try {
          const parts = memoryParts.get(rf.id) ?? [];
          const blob = new Blob(parts.map(p => p.chunk as BlobPart), { type: rf.mime });
          memoryParts.delete(rf.id);
          const url = URL.createObjectURL(blob);
          rf.done = true;
          rf.received = rf.size;
          setIncoming(prev => prev.map(f => (f.id === rf.id ? { ...f, received: rf.size, done: true, url } : f)));
          setReceivedBytes(receivedBytesRef.current);
          addLog(`"${rf.name}" ready to save (${formatBytes(rf.size)}).`, "success");
          maybeAllComplete();
        } catch {
          rf.failed = true;
          setIncoming(prev => prev.map(f => (f.id === rf.id ? { ...f, failed: true } : f)));
          addLog(`Couldn't assemble "${rf.name}" — out of memory. Use Chrome/Edge for very large files.`, "error");
        }
      };

      /** Disk-stream (Folder or OPFS) or memory-assemble a fully received file. */
      const finalizeFile = (rf: ReceivedFile) => {
        if (streamingFiles.has(rf.id)) {
          void (async () => {
            try {
              for (let i = 0; i < 250 && !writables.has(rf.id) && pendingBeforeWritable.has(rf.id); i++) await sleep(20);
              if (!writables.has(rf.id) && pendingBeforeWritable.has(rf.id)) {
                finalizeMemoryFile(rf);
                return;
              }
              await closeWritable(rf.id, true);
              memoryParts.delete(rf.id);
              const opfsHandle = opfsHandles.get(rf.id);
              rf.done = true;
              rf.received = rf.size;
              if (opfsHandle) {
                opfsHandles.delete(rf.id);
                const diskFile = await opfsHandle.getFile();
                const url = URL.createObjectURL(diskFile);
                setIncoming(prev => prev.map(f => (f.id === rf.id ? { ...f, received: rf.size, done: true, savedToDisk: false, url } : f)));
                addLog(`"${rf.name}" ready to save (${formatBytes(rf.size)}) via disk stream.`, "success");
              } else {
                setIncoming(prev => prev.map(f => (f.id === rf.id ? { ...f, received: rf.size, done: true, savedToDisk: true } : f)));
                addLog(`Saved "${rf.name}" (${formatBytes(rf.size)}).`, "success");
              }
              setReceivedBytes(receivedBytesRef.current);
              maybeAllComplete();
            } catch {
              finalizeMemoryFile(rf);
            }
          })();
        } else {
          finalizeMemoryFile(rf);
        }
      };

      /** Finalize only when the sender signaled done AND every byte ingested. */
      finalizeIfComplete = (rf: ReceivedFile) => {
        if (!rf.doneSignaled || rf.done || rf.failed || rf.ingested < rf.size) return;
        finalizeFile(rf);
      };

      /** Flip the session to "done" once every file has been finalized. */
      const maybeAllComplete = () => {
        const all = Array.from(incomingById.values());
        if (all.length === 0 || !all.every(f => f.done)) return;
        setJoinPhase("done");
        setReceivedBytes(receivedBytesRef.current);
        addLog("All files received — transfer complete.", "success");
      };

      // Where ordered bytes go: disk stream (Folder or OPFS), or memory buffer.
      const ingestToStorage = (id: number, chunk: Uint8Array | ArrayBuffer) => {
        if (streamingFiles.has(id)) {
          if (writables.has(id)) {
            enqueueWrite(id, chunk);
          } else {
            const queued = pendingBeforeWritable.get(id) ?? [];
            queued.push({ offset: -1, chunk });
            pendingBeforeWritable.set(id, queued);
          }
        } else {
          const parts = memoryParts.get(id) ?? [];
          parts.push({ offset: -1, chunk });
          memoryParts.set(id, parts);
        }
      };
      const ingestOrdered = makeIngester(ingestToStorage);

      const handleBinaryFrame = (rawBuf: ArrayBuffer | ArrayBufferView) => {
        const parsed = parseBinaryFrame(rawBuf);
        if (!parsed) return;
        const rf = incomingById.get(parsed.wireId);
        if (!rf) return;
        const offset = parsed.offset ?? rf.ingested;
        rf.received += parsed.chunk.byteLength;
        receivedBytesRef.current += parsed.chunk.byteLength;
        if (parsed.isTurbo && offset !== rf.ingested) {
          const buf = reorder.get(parsed.wireId) ?? new Map<number, Uint8Array | ArrayBuffer>();
          buf.set(offset, parsed.chunk);
          reorder.set(parsed.wireId, buf);
        } else {
          ingestOrdered(parsed.wireId, parsed.chunk, offset);
        }
        const now = Date.now();
        if (now - lastFlushRef.current >= 300) {
          lastFlushRef.current = now;
          setReceivedBytes(receivedBytesRef.current);
          setIncoming(prev => prev.map(f => (f.id === rf.id ? { ...f, received: rf.received } : f)));
        }
      };

      const handleData = (raw: unknown) => {
        if (raw instanceof ArrayBuffer || ArrayBuffer.isView(raw)) {
          handleBinaryFrame(raw);
          return;
        }
        if (typeof Blob !== "undefined" && raw instanceof Blob) {
          void raw.arrayBuffer().then(handleBinaryFrame);
          return;
        }
        if (typeof raw !== "string") return;
        let msg: ControlMsg;
        try {
          msg = JSON.parse(raw) as ControlMsg;
        } catch {
          return;
        }
        if (!msg || typeof msg.t !== "string") return;

        switch (msg.t) {
          case "hello":
            setPeerDevice(msg.device ?? "Other device");
            addLog(`${msg.device} is ready to send.`);
            try {
              conn.send(JSON.stringify({ t: "accept", device: deviceName } satisfies AcceptMsg));
            } catch {
              /* noop */
            }
            break;
          case "turbo-hello":
            // Sender announced parallel channels — open the matching set.
            openTurboChannels(msg.channels);
            break;
          case "manifest":
            setManifestCount(msg.files.length);
            setManifestSize(msg.totalSize);
            setJoinPhase("transferring");
            addLog(`Receiving ${msg.files.length} file${msg.files.length === 1 ? "" : "s"} (${formatBytes(msg.totalSize)})…`);
            break;
          case "file-start": {
            const useOpfs = !dir && msg.size >= 32 * 1024 * 1024 && typeof navigator !== "undefined" && !!navigator.storage?.getDirectory;
            const willStream = Boolean((dir && saveTarget.streaming) || useOpfs);
            if (willStream) streamingFiles.add(msg.id);
            const rf: ReceivedFile = {
              id: msg.id,
              idx: msg.idx,
              name: msg.name,
              size: msg.size,
              mime: msg.mime,
              received: 0,
              ingested: 0,
              done: false,
              savedToDisk: Boolean(dir && saveTarget.streaming),
            };
            incomingById.set(msg.id, rf);
            memoryParts.set(msg.id, []);
            setIncoming(prev => [...prev, rf]);
            if (willStream) {
              void (async () => {
                let writable: FileSystemWritableFileStream | null = null;
                try {
                  if (dir && saveTarget.streaming) {
                    const handle = await dir.getFileHandle(sanitizeTransferFilename(rf.name), { create: true });
                    writable = await handle.createWritable();
                  } else if (useOpfs) {
                    const opfsRoot = await navigator.storage.getDirectory();
                    const opfsName = `fw-${Date.now()}-${rf.id}-${sanitizeTransferFilename(rf.name)}`;
                    const handle = await opfsRoot.getFileHandle(opfsName, { create: true });
                    writable = await handle.createWritable();
                    opfsHandles.set(rf.id, handle);
                  }
                } catch {
                  streamingFiles.delete(rf.id);
                  rf.savedToDisk = false;
                  addLog(`Couldn't open disk stream for "${rf.name}" — buffering in memory instead.`, "error");
                }
                if (writable) {
                  writables.set(rf.id, writable);
                }
                const queued = pendingBeforeWritable.get(rf.id);
                if (queued) {
                  pendingBeforeWritable.delete(rf.id);
                  if (writables.has(rf.id)) {
                    for (const { chunk } of queued) enqueueWrite(rf.id, chunk);
                  } else {
                    const parts = memoryParts.get(rf.id) ?? [];
                    for (const { chunk } of queued) parts.push({ offset: -1, chunk });
                    memoryParts.set(rf.id, parts);
                  }
                }
              })();
            }
            break;
          }
          case "file-done": {
            const rf = incomingById.get(msg.id);
            if (!rf || rf.doneSignaled) break; // dedupe (control + binary can race across channels)
            // Drain the reorder buffer first, then defer finalization if tail
            // chunks are still in flight on a parallel channel.
            flushReorder(rf, ingestToStorage);
            rf.doneSignaled = true;
            finalizeIfComplete(rf);
            break;
          }
          case "all-done": {
            // UI completion is driven by maybeAllComplete() when every file
            // has actually been written — never before. Fallback: if every
            // file ended done OR failed (e.g. out-of-memory), unblock the UI.
            const all = Array.from(incomingById.values());
            if (all.length > 0 && all.every(f => f.done || f.failed)) {
              setJoinPhase("done");
              setReceivedBytes(receivedBytesRef.current);
              addLog("Transfer ended — all files processed.", all.every(f => f.done) ? "success" : "error");
            }
            break;
          }
          case "cancel":
            for (const id of Array.from(writables.keys())) void closeWritable(id, false);
            receiveActiveRef.current = false;
            if (msg.reason === "busy") {
              setError("The sender is already paired with another device. Ask them to cancel that transfer or generate a new code, then try again.");
              addLog("Sender busy — already connected to another device.", "error");
            } else {
              setError("The sender cancelled the transfer or an error occurred on their side.");
              addLog("The sender cancelled the transfer or an error occurred.", "error");
            }
            setJoinPhase("failed");
            break;
        }
      };

      conn.on("data", handleData);

      conn.on("close", () => {
        if (intentionallyClosedRef.current) return;
        for (const id of Array.from(writables.keys())) void closeWritable(id, false);
        receiveActiveRef.current = false;
        setReceivedBytes(receivedBytesRef.current);
        setJoinPhase(prev => (prev === "done" ? prev : "failed"));
        if (incomingById.size === 0) {
          setError("The sender closed the connection before any files were sent. Ask for a fresh code and try again.");
        }
        addLog("Connection closed — the sender went offline. Completed files are kept.", "error");
      });

      conn.on("error", () => {
        /* final state reported by `close` */
      });

      /**
        * Turbo: answer the sender's offer by opening parallel data channels to
        * the same peer id and confirming with turbo-ready. Data only starts
        * flowing after this, so late registration is safe.
        */
      const openTurboChannels = (count: number) => {
        if (count <= 1) {
          try { conn.send(JSON.stringify({ t: "turbo-ready", channels: 1 } satisfies TurboReadyMsg)); } catch { /* noop */ }
          return;
        }
        const connAny = conn as unknown as { peer: string; provider: Peer };
        const want = count - 1;
        let opened = 0;
        let readySent = false;
        const maybeReady = () => {
          if (readySent) return;
          readySent = true;
          if (opened > 0) addLog(`Turbo mode — opening ${opened + 1} parallel channels for the transfer.`);
          try { conn.send(JSON.stringify({ t: "turbo-ready", channels: opened + 1 } satisfies TurboReadyMsg)); } catch { /* noop */ }
        };
        for (let c = 0; c < want; c++) {
          try {
            const extra = connAny.provider.connect(connAny.peer, {
              reliable: true,
              serialization: "raw",
              metadata: { turbo: true },
            });
            turboConns.push(extra);
            extra.on("data", handleData);
            extra.on("open", () => {
              opened++;
              if (opened >= want) maybeReady(); // ack only when the full set is live
            });
          } catch {
            /* fall through to the timeout ack with fewer channels */
          }
        }
        // If channels are slow or fail, ack with whatever is open — the sender
        // falls back to single-channel after its own timeout regardless.
        window.setTimeout(maybeReady, TURBO_OPEN_TIMEOUT_MS);
      };
    },
    [addLog, deviceName]
  );

  // ─── Sender: create room & wait for receiver ───────────────────────────
  const createRoom = useCallback(
    async () => {
      setError(null);
      setPhase("creating");
      sentBytesRef.current = 0;
      setSentBytes(0);
      setSendFinishedAt(null);
      setActiveName(null);
      setActiveProgress(0);
      setShowQr(false);
      setLog([]);
      destroyPeer();
      intentionallyClosedRef.current = false;

      const MAX_CODE_ATTEMPTS = 3;
      let outcome: "open" | "taken" | "fatal" = "fatal";
      let newCode = "";
      let liveConns: DataConnection[] = [];

      for (let attemptIdx = 0; attemptIdx < MAX_CODE_ATTEMPTS; attemptIdx++) {
        destroyPeer();
        newCode = generateCode();
        codeRef.current = newCode;
        liveConns = [];
        let peer: Peer;
        try {
          peer = new Peer(`fw-tx-${newCode}`, { config: { iceServers: ICE_SERVERS, iceCandidatePoolSize: 8 } });
        } catch {
          setError("This browser does not support WebRTC, which is required for transfers.");
          setPhase("failed");
          return;
        }
        peerRef.current = peer;

        outcome = await new Promise<"open" | "taken" | "fatal">((resolve) => {
          let settled = false;
          const openTimer = window.setTimeout(() => {
            if (!settled) {
              setError("Couldn't reach the connection broker (timed out). Check your internet connection or try disabling VPN/ad blockers.");
              settle("fatal");
            }
          }, 15_000);
          const settle = (r: "open" | "taken" | "fatal") => {
            if (settled) return;
            settled = true;
            window.clearTimeout(openTimer);
            resolve(r);
          };
          peer.on("open", () => settle("open"));
          peer.on("disconnected", () => {
            if (!intentionallyClosedRef.current && !peer.destroyed) {
              try {
                peer.reconnect();
              } catch {
                /* noop */
              }
            }
          });
          peer.on("connection", (conn) => {
            const meta = conn.metadata as { turbo?: boolean } | null | undefined;
            if (meta?.turbo && connRef.current) {
              conn.on("open", () => liveConns.push(conn));
              return;
            }
            if (connRef.current) {
              conn.on("open", () => {
                try {
                  conn.send(JSON.stringify({ t: "cancel", reason: "busy" } satisfies CancelMsg));
                } catch {
                  /* noop */
                }
                window.setTimeout(() => {
                  try { conn.close(); } catch { /* noop */ }
                }, 250);
              });
              return;
            }
            connRef.current = conn;
            conn.on("open", () => {
              liveConns.push(conn);
              setPhase("connected");
              setCodeExpiry(null);
              if (expiryTimerRef.current !== null) window.clearTimeout(expiryTimerRef.current);
              try {
                conn.send(JSON.stringify({ t: "hello", device: deviceName } satisfies HelloMsg));
              } catch {
                /* noop */
              }
              let started = false;
              const start = (turbo: boolean) => {
                if (started) return;
                started = true;
                const transport = turbo ? new TurboTransport(liveConns, TURBO_HIGH_WATER) : null;
                if (turbo) addLog(`Turbo mode — ${liveConns.length} parallel channels engaged.`);
                void sendAllFiles(conn, transport);
              };
              const ackTimer = window.setTimeout(() => start(false), TURBO_ACK_TIMEOUT_MS);
              conn.on("data", (raw: unknown) => {
                if (typeof raw !== "string") return;
                try {
                  const msg = JSON.parse(raw) as ControlMsg;
                  if (msg.t === "turbo-ready") {
                    window.clearTimeout(ackTimer);
                    start(true);
                  } else if (msg.t === "accept") {
                    setPeerDevice(msg.device ?? "Other device");
                  }
                } catch {
                  /* noop */
                }
              });
              try {
                conn.send(JSON.stringify({ t: "turbo-hello", channels: TURBO_CHANNELS } satisfies TurboHelloMsg));
              } catch {
                window.clearTimeout(ackTimer);
                start(false);
              }
            });
          });
          peer.on("error", (err) => {
            if (settled) return;
            if (err.type === "unavailable-id") settle("taken");
            else if (err.type === "network" || err.type === "server-error" || err.type === "socket-error" || err.type === "socket-closed" || err.type === "ssl-unavailable") {
              setError("Couldn't reach the free connection broker. Check your internet connection and try again.");
              settle("fatal");
            } else if (err.type === "browser-incompatible") {
              setError("Your browser doesn't support WebRTC, which is required for transfers.");
              settle("fatal");
            } else {
              setError(`Connection error (${err.type || "unknown"}). Please try again.`);
              settle("fatal");
            }
          });
        });

        if (outcome !== "taken") break;
      }

      if (outcome === "taken") {
        setError("Couldn't reserve a transfer code right now. Please tap Try Again.");
      }

      if (outcome === "open") {
        setCode(newCode);
        setPhase("waiting");
        setCodeExpiry(Date.now() + CODE_TTL_MS);
        // Auto-expire: tear down the room when the TTL passes and no one connected.
        if (expiryTimerRef.current !== null) window.clearTimeout(expiryTimerRef.current);
        expiryTimerRef.current = window.setTimeout(() => {
          if (!connRef.current?.open && !intentionallyClosedRef.current) {
            destroyPeer();
            setPhase("failed");
            setError("The code expired after 10 minutes. Add your files again to get a fresh code.");
            setCodeExpiry(null);
          }
        }, CODE_TTL_MS);
        addLog(`Room ready — share code ${newCode}.`);
        return;
      }
      setPhase("failed");
    },
    [addLog, destroyPeer, deviceName, sendAllFiles]
  );

  const handleSendClick = useCallback(() => {
    if (files.length === 0 || totalSizeTooBig) return;
    setRole("sending");
    void createRoom();
  }, [createRoom, files.length, totalSizeTooBig]);

  const generateNewCode = useCallback(() => {
    void createRoom();
  }, [createRoom]);

  // ─── Sender: file selection ────────────────────────────────────────────
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const addFiles = useCallback(
    (incoming: FileList | File[]) => {
      const list = Array.from(incoming);
      if (list.length === 0) return;
      setError(null);
      setFiles(prev => {
        const existing = new Set(prev.map(f => `${f.name}:${f.size}:${f.lastModified}`));
        const deduped = list.filter(f => !existing.has(`${f.name}:${f.size}:${f.lastModified}`));
        return [...prev, ...deduped];
      });
    },
    []
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      if (e.dataTransfer?.files?.length) addFiles(e.dataTransfer.files);
    },
    [addFiles]
  );

  const removeFile = useCallback((index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  }, []);

  const clearFiles = useCallback(() => setFiles([]), []);

  // ─── Clipboard paste support (files, screenshots, text) ──────────────
  const handlePasteFiles = useCallback(
    (e: ClipboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (phase !== "idle") return;

      const items = e.clipboardData?.items;
      const filesFromEvent = Array.from(e.clipboardData?.files ?? []);
      const newFiles: File[] = [...filesFromEvent];

      if (items) {
        for (let i = 0; i < items.length; i++) {
          const item = items[i];
          if (item.kind === "file") {
            const file = item.getAsFile();
            if (file && !newFiles.some(f => f.name === file.name && f.size === file.size)) {
              newFiles.push(file);
            }
          }
        }
      }

      if (newFiles.length === 0) {
        const text = e.clipboardData?.getData("text/plain")?.trim();
        if (text && text.length > 0) {
          const timestamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
          const textBlob = new Blob([text], { type: "text/plain;charset=utf-8" });
          const textFile = new File([textBlob], `pasted-text-${timestamp}.txt`, {
            type: "text/plain",
            lastModified: Date.now(),
          });
          newFiles.push(textFile);
        }
      }

      if (newFiles.length > 0) {
        e.preventDefault();
        addFiles(newFiles);
        addLog(`Pasted ${newFiles.length} item(s) from clipboard.`);
      }
    },
    [phase, addFiles, addLog]
  );

  useEffect(() => {
    window.addEventListener("paste", handlePasteFiles);
    return () => window.removeEventListener("paste", handlePasteFiles);
  }, [handlePasteFiles]);

  const handlePasteFromClipboard = useCallback(async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.read) {
        const items = await navigator.clipboard.read();
        const newFiles: File[] = [];
        for (const item of items) {
          for (const type of item.types) {
            if (type.startsWith("image/")) {
              const blob = await item.getType(type);
              const ext = type.split("/")[1] || "png";
              const timestamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
              const file = new File([blob], `pasted-image-${timestamp}.${ext}`, {
                type,
                lastModified: Date.now(),
              });
              newFiles.push(file);
            }
          }
        }
        if (newFiles.length > 0) {
          addFiles(newFiles);
          addLog(`Pasted ${newFiles.length} file(s) from clipboard.`);
          return;
        }
      }

      if (navigator.clipboard && navigator.clipboard.readText) {
        const text = (await navigator.clipboard.readText()).trim();
        if (text) {
          const timestamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
          const textBlob = new Blob([text], { type: "text/plain;charset=utf-8" });
          const textFile = new File([textBlob], `pasted-text-${timestamp}.txt`, {
            type: "text/plain",
            lastModified: Date.now(),
          });
          addFiles([textFile]);
          addLog("Pasted text snippet from clipboard as .txt file.");
          return;
        }
      }
    } catch {
      setError("Could not read clipboard automatically. Try pressing Ctrl+V (or Cmd+V) to paste.");
    }
  }, [addFiles, addLog]);

  const handlePasteCode = useCallback(async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.readText) {
        const text = (await navigator.clipboard.readText()).trim();
        if (text) {
          const code = normalizeCode(text);
          if (code) {
            setCodeInput(code);
            addLog(`Pasted transfer code ${code}`);
          }
        }
      }
    } catch {
      /* clipboard read permission denied */
    }
  }, [addLog]);

  // ─── Receiver: pick save location, then connect ────────────────────────
  const pickDirectory = useCallback(async (): Promise<SaveTarget> => {
    const anyWindow = window as unknown as {
      showDirectoryPicker?: (options?: { mode?: "readwrite" }) => Promise<FileSystemDirectoryHandle>;
    };
    if (anyWindow.showDirectoryPicker) {
      try {
        setPickProgress(true);
        const dir = await anyWindow.showDirectoryPicker({ mode: "readwrite" });
        setSaveMode("streaming");
        return { streaming: true, dir, memory: new Map() };
      } catch (err) {
        // User dismissed the picker — treat as abort, not fallback.
        if (err instanceof DOMException && err.name === "AbortError") throw err;
        // Picker exists but failed (permissions etc.) — fall through to memory.
      } finally {
        setPickProgress(false);
      }
    }
    setSaveMode("memory");
    return { streaming: false, memory: new Map() };
  }, []);

  const connectAsReceiver = useCallback(
    async (rawCode: string) => {
      const code6 = normalizeCode(rawCode);
      if (code6.length !== CODE_LENGTH) {
        setError(`Enter the full ${CODE_LENGTH}-digit code.`);
        return;
      }
      if (receiveActiveRef.current) return; // a receive session is already running
      setError(null);
      setIncoming([]);
      setReceivedBytes(0);
      receivedBytesRef.current = 0;
      lastFlushRef.current = 0;
      setManifestCount(0);
      setManifestSize(0);
      setPeerDevice(null);
      setJoinPhase("connecting");
      setLog([]);
      intentionallyClosedRef.current = false;

      let saveTarget: SaveTarget;
      try {
        saveTarget = await pickDirectory();
      } catch {
        return; // user dismissed the folder picker — stay idle
      }
      setRole("receiving"); // switch to the receiving view for the whole session
      receiveActiveRef.current = true;
      saveTargetRef.current = saveTarget;
      if (saveTarget.streaming) addLog("Files will stream straight to the folder you picked.");

      destroyPeer();
      let peer: Peer;
      try {
        peer = new Peer({ config: { iceServers: ICE_SERVERS, iceCandidatePoolSize: 8 } });
      } catch {
        setError("This browser does not support WebRTC, which is required for transfers.");
        setJoinPhase("failed");
        return;
      }
      peerRef.current = peer;

      joinTimerRef.current = window.setTimeout(() => {
        if (!connRef.current?.open) {
          receiveActiveRef.current = false;
          setError(`No sender found with code ${code6}. Double-check the code — it expires after 10 minutes, and the sender's tab must stay open.`);
          setJoinPhase("failed");
          destroyPeer();
        }
      }, JOIN_TIMEOUT_MS);

      peer.on("disconnected", () => {
        if (!intentionallyClosedRef.current && !peer.destroyed) {
          try {
            peer.reconnect();
          } catch {
            /* noop */
          }
        }
      });

      peer.on("open", () => {
        const conn = peer.connect(`fw-tx-${code6}`, { reliable: true, serialization: "raw" });
        connRef.current = conn;
        attachReceiverConn(conn, saveTarget);
        conn.on("open", () => {
          if (joinTimerRef.current !== null) {
            window.clearTimeout(joinTimerRef.current);
            joinTimerRef.current = null;
          }
          setJoinPhase("connected");
          addLog(`Connected to ${code6} — waiting for file info…`);
        });
      });

      peer.on("error", (err) => {
        if (connRef.current?.open) return;
        if (joinTimerRef.current !== null) {
          window.clearTimeout(joinTimerRef.current);
          joinTimerRef.current = null;
        }
        if (err.type === "peer-unavailable") {
          setError(`No sender found with code ${code6}. Double-check the code — it expires after 10 minutes.`);
        } else if (err.type === "network" || err.type === "server-error" || err.type === "socket-error" || err.type === "socket-closed" || err.type === "ssl-unavailable") {
          setError("Couldn't reach the free connection broker. Check your internet connection and try again.");
        } else if (err.type === "browser-incompatible") {
          setError("Your browser doesn't support WebRTC, which is required for transfers.");
        } else {
          setError("Connection failed. Check the code and try again.");
        }
        receiveActiveRef.current = false;
        setJoinPhase("failed");
        destroyPeer();
      });
    },
    [addLog, attachReceiverConn, destroyPeer, pickDirectory]
  );

  const handleReceiveClick = useCallback(() => {
    void connectAsReceiver(codeInput);
  }, [codeInput, connectAsReceiver]);

  // URL ?code= prefill is applied in the useState initializer above.

  // QR code generation (lazy-loaded, like image-qr-generator)
  useEffect(() => {
    if (!showQr || !inviteLink || qrDataUrl) return;
    let cancelled = false;
    void (async () => {
      try {
        const QRCode = (await import("qrcode")).default;
        const url = await QRCode.toDataURL(inviteLink, { width: 240, margin: 2 });
        if (!cancelled) setQrDataUrl(url);
      } catch {
        if (!cancelled) setQrDataUrl(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [showQr, inviteLink, qrDataUrl]);

  const backToHome = useCallback(() => {
    teardown();
    saveTargetRef.current = null;
    receiveActiveRef.current = false;
    setRole(null);
    setPhase("idle");
    setJoinPhase("idle");
    setCode("");
    setCodeExpiry(null);
    setQrDataUrl(null);
    setShowQr(false);
    setIncoming([]);
    setSaveMode(null);
    setSentBytes(0);
    setReceivedBytes(0);
    receivedBytesRef.current = 0;
    sentBytesRef.current = 0;
    setSendStartedAt(null);
    setSendFinishedAt(null);
    setActiveName(null);
    setActiveProgress(0);
    setPeerDevice(null);
    setError(null);
    setLog([]);
  }, [teardown]);

  // ─── Derived values ─────────────────────────────────────────────────────
  const totalSize = files.reduce((s, f) => s + f.size, 0);
  const transferTotal = role === "sending" ? totalSize : manifestSize;
  const transferProgress = transferTotal > 0 ? Math.min(1, (role === "sending" ? sentBytes : receivedBytes) / transferTotal) : 0;
  const elapsedLabel = useMemo(() => {
    void elapsedTick; // re-render every second
    if (!sendStartedAt) return null;
    const end = sendFinishedAt ?? nowTs;
    const secs = Math.max(1, Math.round((end - sendStartedAt) / 1000));
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return m > 0 ? `${m}m ${s}s` : `${s}s`;    }, [elapsedTick, nowTs, sendStartedAt, sendFinishedAt]);

  const speedLabel = useMemo(() => {
    void elapsedTick;
    if (!sendStartedAt) return null;
    const elapsedMs = (sendFinishedAt ?? nowTs) - sendStartedAt;
    if (elapsedMs < 800) return null;
    const bps = (role === "sending" ? sentBytes : receivedBytes) / (elapsedMs / 1000);
    return `${formatBytes(bps)}/s`;    }, [elapsedTick, nowTs, sendStartedAt, sendFinishedAt, role, sentBytes, receivedBytes]);

  const overallPct = Math.round(transferProgress * 100);
  const receivedDoneCount = incoming.filter(f => f.done).length;

  // ═══════════════════════════════════════════════════════════════════════
  // Render
  // ═══════════════════════════════════════════════════════════════════════

  // ── Landing: unified system window — upload on top, code input below ──
  const [transferMode, setTransferMode] = useState<"p2p" | "quick-sync">("p2p");

  useEffect(() => {
    const syncFromHash = () => {
      if (window.location.hash === "#quick-sync") {
        setTransferMode("quick-sync");
      } else if (window.location.hash === "#file-transfer") {
        setTransferMode("p2p");
      }
    };
    queueMicrotask(syncFromHash);
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, []);

  const selectTransferMode = useCallback((mode: "p2p" | "quick-sync") => {
    setTransferMode(mode);
    const nextHash = mode === "quick-sync" ? "#quick-sync" : "#file-transfer";
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}${nextHash}`);
    }
  }, []);

  if (role === null) {
    return (
      <div className="max-w-5xl mx-auto px-3.5 sm:px-6 lg:px-8 py-4 sm:py-8">
        {/* Mode Switcher: 50 GB File Transfer vs Quick Sync (Same Network) */}
        <div className="mb-5 sm:mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
          <div className="w-full sm:w-auto grid grid-cols-2 sm:inline-flex p-1 rounded-2xl bg-bg-surface border border-border-base shadow-xs" role="tablist" aria-label="Transfer mode">
            <button
              type="button"
              role="tab"
              aria-selected={transferMode === "p2p"}
              onClick={() => selectTransferMode("p2p")}
              className={`px-2.5 sm:px-4 py-2 rounded-xl text-[12px] sm:text-[13px] font-semibold text-center transition-all cursor-pointer truncate ${
                transferMode === "p2p"
                  ? "bg-accent text-text-on-accent shadow-xs"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              50 GB File Transfer
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={transferMode === "quick-sync"}
              onClick={() => selectTransferMode("quick-sync")}
              className={`px-2.5 sm:px-4 py-2 rounded-xl text-[12px] sm:text-[13px] font-semibold text-center transition-all cursor-pointer truncate ${
                transferMode === "quick-sync"
                  ? "bg-accent text-text-on-accent shadow-xs"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              Quick Sync (Same Net)
            </button>
          </div>
          <span className="text-[11.5px] sm:text-[12px] text-text-tertiary">
            {transferMode === "quick-sync"
              ? "Instant text, URLs & file clipboard across your devices"
              : "Direct WebRTC P2P transfer up to 50 GB"}
          </span>
        </div>

        {transferMode === "quick-sync" ? (
          <SameNetSync />
        ) : (
          <>
        {error && (
          <div className="mb-5 px-4 py-3 rounded-xl bg-danger/[0.05] border border-danger/25 flex items-start gap-3" role="alert">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-danger mt-0.5 shrink-0" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <line x1="15" y1="9" x2="9" y2="15" />
              <line x1="9" y1="9" x2="15" y2="15" />
            </svg>
            <p className="text-[13px] font-semibold text-danger flex-1">{error}</p>
            <button onClick={() => setError(null)} className="text-text-tertiary hover:text-danger transition-colors shrink-0 rounded-md p-1" aria-label="Dismiss">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        )}

        {/* Unified Send Files Window */}
        <section id="send" aria-labelledby="send-heading" className="mb-8 sm:mb-10 scroll-mt-20 rounded-2xl border border-border-base bg-bg-surface shadow-[var(--elevation-sm)] overflow-hidden">
          <div className="px-4 sm:px-7 py-4 sm:py-5 border-b border-border-base bg-bg-warm flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
            <div>
              <h1 id="send-heading" className="heading-md text-text-primary">
                Send files straight to any device
              </h1>
              <p className="text-[13.5px] text-text-secondary mt-0.5">
                Up to <strong className="text-text-primary font-semibold">50 GB</strong>, peer-to-peer and encrypted — no cloud storage.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-success shrink-0">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <path d="M9 12l2 2 4-4" />
              </svg>
              Direct WebRTC
            </span>
          </div>

          <div className="p-4 sm:p-7">
            <FileUploader
              accept="*/*"
              multiple={true}
              hint="Any file type · up to 50 GB total · direct device-to-device"
              onFilesChanged={(newFiles) => setFiles(newFiles)}
              simulateUpload={true}
            />

            {files.length > 0 && (
              <div className="mt-4 sm:mt-5 pt-3 sm:pt-4 border-t border-border-base">
                {totalSizeTooBig && (
                  <p className="text-danger font-semibold text-xs sm:text-sm mb-3 flex items-center gap-1.5">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="8" x2="12" y2="12" />
                      <line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                    Total size exceeds 50 GB limit. Please remove some files.
                  </p>
                )}
                <button
                  type="button"
                  onClick={handleSendClick}
                  disabled={totalSizeTooBig}
                  className="btn-primary w-full min-h-[48px] py-3 px-4 text-[14px] sm:text-[15px] font-bold flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all text-center leading-snug"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
                    <line x1="22" y1="2" x2="11" y2="13" />
                    <polygon points="22 2 15 22 11 13 2 9 22 2" />
                  </svg>
                  <span>Get transfer code ({files.length} file{files.length === 1 ? "" : "s"} · {formatBytes(totalSize)})</span>
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Divider */}
        <div className="flex items-center gap-4 mb-10" aria-hidden="true">
          <span className="h-px flex-1 bg-border-base" />
          <span className="text-[11px] font-bold uppercase tracking-wider text-text-tertiary">or</span>
          <span className="h-px flex-1 bg-border-base" />
        </div>

        {/* ② Receive with code */}
        <section id="receive" aria-labelledby="receive-heading" className="mb-10 scroll-mt-20">
          <div className="flex items-center gap-2.5 mb-3">
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-accent text-text-on-accent text-[11px] font-extrabold">2</span>
            <h2 id="receive-heading" className="heading-md text-text-primary">Receive files</h2>
          </div>
          <form
            className="panel p-4 sm:p-6"
            onSubmit={(e) => { e.preventDefault(); handleReceiveClick(); }}
          >
            <p className="text-[13px] text-text-secondary mb-3">
              Enter the <strong className="text-text-primary">6-digit code</strong> shown on the sending device. You&apos;ll pick a save folder before connecting.
            </p>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  placeholder="000000"
                  value={codeInput}
                  onChange={(e) => setCodeInput(normalizeCode(e.target.value))}
                  className="input w-full text-center font-mono text-xl tracking-[0.5em] sm:text-left sm:tracking-[0.35em] h-11 pr-20"
                  maxLength={CODE_LENGTH}
                  aria-label="6-digit transfer code"
                />
                <button
                  type="button"
                  onClick={handlePasteCode}
                  className="absolute right-2 top-1/2 -translate-y-1/2 btn-ghost text-xs px-2.5 py-1 flex items-center gap-1 text-text-tertiary hover:text-accent font-semibold"
                  title="Paste code from clipboard"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
                    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
                  </svg>
                  Paste
                </button>
              </div>
              <button type="submit" disabled={codeInput.length !== CODE_LENGTH || pickProgress} className="btn-primary h-11 px-5 text-sm shrink-0">
                {pickProgress ? (
                  <>
                    <Spinner light /> Pick a folder…
                  </>
                ) : (
                  "Receive"
                )}
              </button>
            </div>
            <p className="text-[11px] text-text-tertiary mt-2.5">
              Codes expire after 10 minutes and work only while the sender&apos;s tab stays open.
            </p>
          </form>
        </section>

        {/* Trust row */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="flex items-start gap-2.5 p-3.5 bg-bg-surface border border-border-base rounded-xl">
            <span className="w-8 h-8 rounded-lg bg-success/10 flex items-center justify-center shrink-0">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--success)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <path d="M9 12l2 2 4-4" />
              </svg>
            </span>
            <div>
              <p className="text-[12.5px] font-bold text-text-primary">Zero storage</p>
              <p className="text-[11.5px] text-text-secondary leading-snug mt-0.5">Files never touch a server — nothing is stored, ever.</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5 p-3.5 bg-bg-surface border border-border-base rounded-xl">
            <span className="w-8 h-8 rounded-lg bg-accent-subtle flex items-center justify-center shrink-0">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </span>
            <div>
              <p className="text-[12.5px] font-bold text-text-primary">End-to-end encrypted</p>
              <p className="text-[11.5px] text-text-secondary leading-snug mt-0.5">DTLS-encrypted direct link between the two devices.</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5 p-3.5 bg-bg-surface border border-border-base rounded-xl">
            <span className="w-8 h-8 rounded-lg bg-warning/[0.12] flex items-center justify-center shrink-0">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--warning)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
              </svg>
            </span>
            <div>
              <p className="text-[12.5px] font-bold text-text-primary">Up to 50 GB</p>
              <p className="text-[11.5px] text-text-secondary leading-snug mt-0.5">Streams straight to disk — bigger than your RAM.</p>
            </div>
          </div>
        </section>

        {/* How it works — mirrors the HowTo structured data */}
        <section aria-labelledby="how-heading" className="mt-12">
          <h2 id="how-heading" className="heading-md text-text-primary mb-4">How to send files online — 3 steps</h2>
          <ol className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { t: "Add your files", d: "Click or drag & drop up to 50 GB. Files stay on your device — nothing uploads." },
              { t: "Share the code", d: "A 6-digit code, QR code and link appear. Send them to the other device however you like." },
              { t: "Receive anywhere", d: "Enter the code on the other device and files stream directly to it — phone, tablet or PC." },
            ].map((step, i) => (
              <li key={i} className="p-4 bg-bg-surface border border-border-base rounded-xl">
                <span className="flex items-center justify-center w-7 h-7 rounded-full bg-accent-subtle text-accent text-[12px] font-extrabold mb-2.5">{i + 1}</span>
                <p className="text-[13px] font-bold text-text-primary">{step.t}</p>
                <p className="text-[12px] text-text-secondary leading-snug mt-1">{step.d}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* SEO content — keyword-rich prose for organic discovery */}
        <section aria-labelledby="about-heading" className="mt-10">
          <h2 id="about-heading" className="heading-md text-text-primary mb-4">Free file transfer without upload, apps or sign-up</h2>
          <div className="space-y-3 body-md text-text-secondary leading-relaxed">
            <p>
              FilesWow Transfer is a free online file transfer tool that sends files directly from one device to another. Unlike
              cloud services, your files are <strong className="text-text-primary">never uploaded</strong> — they travel over a
              direct peer-to-peer connection, end-to-end encrypted, so even we can&apos;t see them. That makes it a fast, private
              way to send large files up to 50 GB without an account, without installing an app, and without waiting for an
              upload to finish.
            </p>
            <p>
              It works across platforms: transfer files from <strong className="text-text-primary">Android to iPhone</strong>,
              from <strong className="text-text-primary">phone to PC</strong>, or between any two devices with a modern browser.
              Photos and videos arrive in original quality — no compression, no size-based fees, no expiry links. Pair the
              devices with a 6-digit code or QR, keep both tabs open, and the transfer completes in minutes.
            </p>
          </div>
        </section>

        {/* FAQ */}
        <section className="mt-12">
          <h2 className="heading-md text-text-primary mb-4">FAQ</h2>
          <div className="space-y-2.5">
            {[
              { q: "Are my files uploaded to a server?", a: "No. Files travel directly between the two devices over an encrypted peer-to-peer connection. Only the one-time handshake is brokered — file bytes never touch any server and nothing is ever stored." },
              { q: "How large can the files be?", a: "Up to 50 GB per transfer in browsers that support streaming to disk (Chrome, Edge, Opera). Firefox and Safari buffer in memory, which limits practical size to available RAM." },
              { q: "How long is the code valid?", a: "10 minutes, or until the transfer completes — whichever comes first. You can generate a fresh code in one click." },
              { q: "Do both devices need to be online?", a: "Yes. This is a direct device-to-device transfer, not a cloud upload. Both tabs must stay open until the transfer finishes." },
              { q: "Can I transfer files from my phone to my PC?", a: "Yes — that's one of the most common uses. Open this page in a browser on both devices, add files on the phone, and enter the 6-digit code on the PC. No cables, no apps, no accounts." },
            ].map((item, i) => (
              <details
                key={i}
                className="group bg-bg-surface border border-border-base rounded-xl px-4 sm:px-5 [&_summary::-webkit-details-marker]:hidden"
                open={i === 0}
              >
                <summary className="flex items-center justify-between gap-3 py-3.5 cursor-pointer list-none select-none">
                  <h3 className="text-[13.5px] font-semibold text-text-primary">{item.q}</h3>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-text-tertiary shrink-0 transition-transform duration-200 group-open:rotate-180">
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </summary>
                <p className="body-md text-text-secondary leading-relaxed pb-4 -mt-1">{item.a}</p>
              </details>
            ))}
          </div>
        </section>
          </>
        )}
      </div>
    );
  }

  // ── Shared status bar pieces ──
  const pct = overallPct;

  // ── SENDER VIEW ──
  if (role === "sending") {
    const waiting = phase === "creating" || phase === "waiting";
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="heading-lg text-text-primary">{waiting ? "Send files" : phase === "done" ? "Transfer complete" : "Sending…"}</h1>
            <p className="body-sm text-text-secondary mt-1">
              {files.length} file{files.length === 1 ? "" : "s"} · {formatBytes(totalSize)} · {deviceName}
            </p>
          </div>
          <button onClick={backToHome} className="btn-ghost text-xs shrink-0">
            ← Cancel
          </button>
        </div>

        {error && (
          <div className="mb-5 px-4 py-3 rounded-xl bg-danger/[0.05] border border-danger/25 flex items-start gap-3" role="alert">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-danger mt-0.5 shrink-0" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <line x1="15" y1="9" x2="9" y2="15" />
              <line x1="9" y1="9" x2="15" y2="15" />
            </svg>
            <p className="text-[13px] font-semibold text-danger flex-1">{error}</p>
          </div>
        )}

        {/* Waiting / code sharing */}
        {waiting && (
          <div className="panel p-4 sm:p-6 mb-6 space-y-5">
            <div className="flex items-center justify-center gap-2 px-3 py-2 bg-bg-elevated border border-border-strong rounded-lg">
              <span className="w-2.5 h-2.5 rounded-full bg-warning border border-border-strong animate-pulse shrink-0" />
              <p className="text-xs font-semibold text-text-secondary">
                {phase === "creating" ? "Creating a secure room…" : "Waiting for the other device — keep this tab open."}
              </p>
            </div>

            <div className="text-center">
              <p className="text-xs font-bold uppercase tracking-wider text-text-tertiary mb-3">
                Step 1 — enter this code on the other device
              </p>
              <div className="flex items-center justify-center gap-2">
                {code.split("").map((ch, i) => (
                  <span
                    key={i}
                    className="flex items-center justify-center w-10 h-14 sm:w-12 sm:h-16 bg-bg-surface border border-border-strong shadow-sm text-2xl sm:text-3xl font-extrabold font-mono text-text-primary rounded-lg"
                  >
                    {ch}
                  </span>
                ))}
              </div>
              {codeExpiry && (
                <p className="text-[11px] text-text-tertiary mt-2.5">
                  Expires in <span className="font-mono font-semibold text-text-secondary">{formatCountdown(codeExpiry - nowTs)}</span>
                </p>
              )}
              <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
                <button onClick={() => copyToClipboard(code, "code")} className="btn-primary px-4 py-2 text-xs">
                  {copied === "code" ? <><UiIcon name="check" size={13} className="inline align-[-3px] mr-1" />Code copied</> : "Copy code"}
                </button>
                <button onClick={() => setShowQr(v => !v)} className="btn-secondary px-4 py-2 text-xs">
                  {showQr ? "Hide QR" : "Show QR"}
                </button>
                <button onClick={generateNewCode} className="btn-ghost text-xs">
                  New code
                </button>
              </div>
            </div>

            {showQr && (
              <div className="flex flex-col items-center gap-2 pt-2">
                {qrDataUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element -- data URL from the qrcode lib; next/image adds nothing here
                  <img src={qrDataUrl} alt="QR code linking to this transfer" width={240} height={240} className="rounded-xl border border-border-strong bg-white p-2" />
                ) : (
                  <div className="w-[240px] h-[240px] rounded-xl border border-border-strong bg-bg-elevated flex items-center justify-center">
                    <Spinner />
                  </div>
                )}
                <p className="text-[11px] text-text-tertiary">Scan to open the receive page with the code filled in.</p>
              </div>
            )}

            <div className="text-center">
              <p className="text-xs font-bold uppercase tracking-wider text-text-tertiary mb-2">Step 2 — or share the invite link</p>
              <div className="flex items-center gap-2">
                <input readOnly value={inviteLink} className="input flex-1 text-xs font-mono truncate" aria-label="Invite link" onFocus={(e) => e.currentTarget.select()} />
                <button onClick={() => copyToClipboard(inviteLink, "link")} className="btn-secondary px-4 py-2 text-xs shrink-0">
                  {copied === "link" ? <><UiIcon name="check" size={13} className="inline align-[-3px] mr-1" />Copied</> : "Copy"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Connected / transferring / done */}
        {(phase === "connected" || phase === "transferring" || phase === "done" || phase === "failed") && (
          <div className="panel p-4 sm:p-6 mb-6 space-y-4">
            {phase === "connected" && (
              <div className="flex items-center gap-2.5 px-3 py-2.5 bg-bg-elevated border border-border-strong rounded-lg">
                <span className="w-2.5 h-2.5 rounded-full bg-success shrink-0" />
                <p className="text-xs font-semibold text-text-secondary flex-1">
                  {peerDevice ?? "Other device"} connected — starting transfer…
                </p>
                <Spinner />
              </div>
            )}

            {(phase === "connected" || phase === "transferring") && (
              <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-danger/25 bg-danger/[0.06] text-danger text-xs font-semibold">
                <span aria-hidden="true">⚠</span>
                <span>Transfer in progress — Do not reload or close this page, or the transfer will stop.</span>
              </div>
            )}

            {(phase === "transferring" || phase === "done" || phase === "failed") && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-text-primary truncate">{activeName ?? (phase === "done" ? "All files sent" : "Transfer")}</span>
                  <span className="text-text-secondary shrink-0 ml-2">
                    {formatBytes(role === "sending" ? sentBytes : 0)} / {formatBytes(totalSize)} · {pct}%
                  </span>
                </div>
                <div className="h-2.5 bg-bg-elevated border border-border-base rounded-full overflow-hidden" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                  <div
                    className={`h-full rounded-full transition-[width] duration-200 ${phase === "failed" ? "bg-danger" : "bg-accent"}`}
                    style={{ width: `${phase === "failed" ? 100 : pct}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-text-tertiary">
                  <span>{speedLabel ? `${speedLabel} · ` : ""}{elapsedLabel ?? ""}</span>
                  {phase === "done" && sendFinishedAt && sendStartedAt && (
                    <span className="text-success font-semibold">Done in {elapsedLabel}</span>
                  )}
                </div>
              </div>
            )}

            {phase === "done" && (
              <div className="flex items-start gap-2.5 px-3 py-2.5 bg-success/[0.07] border border-success/25 rounded-lg">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--success)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 shrink-0">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <p className="text-xs font-semibold text-text-primary">
                  Sent {files.length} file{files.length === 1 ? "" : "s"} ({formatBytes(totalSize)}) — the other device now has everything.
                </p>
              </div>
            )}
          </div>
        )}

        {/* File list + activity log */}
        <div className="panel p-4 sm:p-6">
          <p className="text-xs font-bold uppercase tracking-wider text-text-tertiary mb-3">Queue</p>
          <ul className="divide-y divide-border-base">
            {files.map((f, i) => {
              const before = files.slice(0, i).reduce((s, x) => s + x.size, 0);
              const fileDone = phase === "done" || sentBytes >= before + f.size;
              const fileActive = phase === "transferring" && activeName === f.name;
              return (
                <li key={`${f.name}:${f.size}:${i}`} className="flex items-center gap-3 py-2.5">
                  <UiIcon name={fileIcon(f.name, f.type)} size={20} className="shrink-0" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] font-medium text-text-primary truncate">{f.name}</span>
                    <span className="block text-[11px] text-text-tertiary">{formatBytes(f.size)}</span>
                  </span>
                  <span className={`text-[11px] font-semibold shrink-0 ${fileDone ? "text-success" : fileActive ? "text-accent" : "text-text-tertiary"}`}>
                    {fileDone ? <><UiIcon name="check" size={13} className="inline align-[-3px] mr-1" />Sent</> : fileActive ? `${Math.round(activeProgress * 100)}%` : "Queued"}
                  </span>
                </li>
              );
            })}
          </ul>

          {log.length > 0 && (
            <div className="mt-4 pt-4 border-t border-border-base">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-bold uppercase tracking-wider text-text-tertiary">History &amp; Activity</p>
                <button
                  type="button"
                  onClick={() => setLog([])}
                  className="text-[11px] font-mono font-bold uppercase text-text-tertiary hover:text-danger cursor-pointer"
                >
                  Clear
                </button>
              </div>
              <ul className="space-y-1">
                {log.slice(-8).reverse().map((entry) => (
                  <li key={entry.id} className="flex items-center justify-between gap-2 text-[11.5px]">
                    <span className="flex items-center gap-2 min-w-0">
                      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${entry.tone === "error" ? "bg-danger" : entry.tone === "success" ? "bg-success" : "bg-text-tertiary"}`} />
                      <span className="text-text-secondary truncate">{entry.text}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setLog((prev) => prev.filter((x) => x.id !== entry.id))}
                      aria-label="Remove history entry"
                      className="text-text-tertiary hover:text-danger font-bold shrink-0 cursor-pointer px-1"
                    >
                      ✕
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ── RECEIVER VIEW ──
  const joining = joinPhase === "connecting" || joinPhase === "connected";
  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="heading-lg text-text-primary">
            {joinPhase === "done" ? "Transfer complete" : joinPhase === "failed" ? "Transfer failed" : joining ? "Receiving…" : "Receiving files"}
          </h1>
          <p className="body-sm text-text-secondary mt-1">
            {manifestCount > 0
              ? `${manifestCount} file${manifestCount === 1 ? "" : "s"} · ${formatBytes(manifestSize)} · ${deviceName}`
              : `Code ${codeInput} · ${deviceName}`}
          </p>
        </div>
        <button onClick={backToHome} className="btn-ghost text-xs shrink-0">
          ← Cancel
        </button>
      </div>

      {(joinPhase === "connecting" || joinPhase === "connected" || joinPhase === "transferring") && (
        <div className="mb-4 flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-danger/25 bg-danger/[0.06] text-danger text-xs font-semibold">
          <span aria-hidden="true">⚠</span>
          <span>Receiving in progress — Do not reload or close this page, or the transfer will be cancelled.</span>
        </div>
      )}

      {error && (
        <div className="mb-5 px-4 py-3 rounded-xl bg-danger/[0.05] border border-danger/25 flex items-start gap-3" role="alert">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-danger mt-0.5 shrink-0" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <line x1="15" y1="9" x2="9" y2="15" />
            <line x1="9" y1="9" x2="15" y2="15" />
          </svg>
          <p className="text-[13px] font-semibold text-danger flex-1">{error}</p>
        </div>
      )}

      {/* Connecting */}
      {joining && (
        <div className="panel p-4 sm:p-6 mb-6">
          <div className="flex items-center gap-2.5 px-3 py-2.5 bg-bg-elevated border border-border-strong rounded-lg">
            <Spinner />
            <p className="text-xs font-semibold text-text-secondary flex-1">
              {joinPhase === "connecting" ? "Connecting to the sender…" : "Connected — waiting for file info…"}
            </p>
          </div>
          {peerDevice && (
            <p className="text-[11px] text-text-tertiary mt-3">Sender: {peerDevice}</p>
          )}
          {saveMode && (
            <p className="text-[11px] text-text-tertiary mt-1">
              Save target: {saveMode === "streaming" ? "the folder you picked (streaming to disk)" : "browser memory (one download per file)"}
            </p>
          )}
        </div>
      )}

      {/* Overall progress */}
      {(joinPhase === "transferring" || joinPhase === "done") && (
        <div className="panel p-4 sm:p-6 mb-6 space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-text-primary">Overall progress</span>
              <span className="text-text-secondary">
                {formatBytes(joinPhase === "done" ? Math.max(receivedBytes, manifestSize) : receivedBytes)} / {formatBytes(manifestSize)} · {pct}%
              </span>
            </div>
            <div className="h-2.5 bg-bg-elevated border border-border-base rounded-full overflow-hidden" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
              <div className="h-full bg-accent rounded-full transition-[width] duration-200" style={{ width: `${pct}%` }} />
            </div>
            <div className="flex items-center justify-between text-[11px] text-text-tertiary">
              <span>{speedLabel ? `${speedLabel}` : ""}{saveMode ? ` · saving ${saveMode === "streaming" ? "to disk" : "to memory"}` : ""}</span>
              {receivedDoneCount > 0 && <span>{receivedDoneCount}/{manifestCount} files ready</span>}
            </div>
          </div>
          {joinPhase === "done" && (
            <div className="flex items-start gap-2.5 px-3 py-2.5 bg-success/[0.07] border border-success/25 rounded-lg">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--success)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 shrink-0">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <p className="text-xs font-semibold text-text-primary">
                {saveMode === "streaming"
                  ? "All files were saved straight into the folder you picked."
                  : "All files received — tap Save on each file below to keep them."}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Incoming file list */}
      {incoming.length > 0 && (
        <div className="panel p-4 sm:p-6 mb-6">
          <p className="text-xs font-bold uppercase tracking-wider text-text-tertiary mb-3">Files</p>
          <ul className="divide-y divide-border-base">
            {incoming.map((f) => {
              const fpct = f.size > 0 ? Math.min(100, Math.round((f.received / f.size) * 100)) : 0;
              return (
                <li key={f.id} className="py-2.5">
                  <div className="flex items-center gap-3">
                    <UiIcon name={fileIcon(f.name, f.mime)} size={20} className="shrink-0" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13px] font-medium text-text-primary truncate">{f.name}</span>
                      <span className="block text-[11px] text-text-tertiary">
                        {formatBytes(f.done ? f.size : f.received)} / {formatBytes(f.size)}
                        {f.savedToDisk && !f.done ? " · streaming to disk" : ""}
                      </span>
                    </span>
                    {f.done && f.url && (
                      <a href={f.url} download={f.name} className="btn-primary px-3.5 py-1.5 text-xs shrink-0">
                        Save file
                      </a>
                    )}
                    {f.done && f.savedToDisk && !f.url && (
                      <span className="text-[11px] font-bold text-success shrink-0">{<UiIcon name="check" size={14} className="inline align-[-3px] mr-1" />}Saved to disk</span>
                    )}
                    {f.failed && <span className="text-[11px] font-bold text-danger shrink-0">Failed</span>}
                    {!f.done && !f.failed && (
                      <span className="text-[11px] font-semibold text-accent shrink-0 w-10 text-right">{fpct}%</span>
                    )}
                  </div>
                  {!f.done && !f.failed && (
                    <div className="mt-1.5 h-1.5 bg-bg-elevated border border-border-base rounded-full overflow-hidden">
                      <div className="h-full bg-accent rounded-full transition-[width] duration-200" style={{ width: `${fpct}%` }} />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Activity / History log */}
      {log.length > 0 && (
        <div className="panel p-4 sm:p-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-bold uppercase tracking-wider text-text-tertiary">History &amp; Activity</p>
            <button
              type="button"
              onClick={() => setLog([])}
              className="text-[11px] font-mono font-bold uppercase text-text-tertiary hover:text-danger cursor-pointer"
            >
              Clear
            </button>
          </div>
          <ul className="space-y-1">
            {log.slice(-8).reverse().map((entry) => (
              <li key={entry.id} className="flex items-center justify-between gap-2 text-[11.5px]">
                <span className="flex items-center gap-2 min-w-0">
                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${entry.tone === "error" ? "bg-danger" : entry.tone === "success" ? "bg-success" : "bg-text-tertiary"}`} />
                  <span className="text-text-secondary truncate">{entry.text}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setLog((prev) => prev.filter((x) => x.id !== entry.id))}
                  aria-label="Remove history entry"
                  className="text-text-tertiary hover:text-danger font-bold shrink-0 cursor-pointer px-1"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Finished — clear way back */}
      {joinPhase === "done" && (
        <div className="mt-6 flex items-center justify-center">
          <button onClick={backToHome} className="btn-primary px-5 py-2 text-xs">
            Receive more files
          </button>
        </div>
      )}

      {/* Retry after failure */}
      {joinPhase === "failed" && (
        <div className="mt-6 flex items-center justify-center gap-2.5">
          <button onClick={() => { void connectAsReceiver(codeInput); }} className="btn-primary px-5 py-2 text-xs">
            Try again
          </button>
          <button onClick={backToHome} className="btn-secondary px-5 py-2 text-xs">
            Enter a different code
          </button>
        </div>
      )}
    </div>
  );
}
