// Pure, testable P2P WebRTC binary framing, 4GB+ offset encoding, and out-of-order reassembly.

export const MIN_CHUNK = 16 * 1024;
export const MAX_CHUNK = 240 * 1024; // safe below 256 KB SCTP maxMessageSize
export const CHUNK_SAFETY_MARGIN = 4 * 1024;
export const DEFAULT_CHUNK = 60 * 1024;

export const TURBO_FLAG = 0x80000000;
export const FRAME_HDR = 12; // [u32 fileId|TURBO_FLAG][f64 offset]
export const TURBO_CHANNELS = 4;
export const TURBO_CHUNK = 60 * 1024; // cross-browser safe fallback
export const TURBO_HIGH_WATER = 12 * 1024 * 1024; // 12 MB per channel (48 MB pipeline across 4 reliable channels)
export const BUFFER_HIGH_WATER = 16 * 1024 * 1024; // 16 MB single-channel ceiling
export const DISK_BATCH_BYTES = 2 * 1024 * 1024; // 2 MB write batching (fast non-blocking main-thread merge)
export const READ_BLOCK_BYTES = 8 * 1024 * 1024; // 8 MB disk read-ahead super-block

export function buildTurboFrame(
  fileId: number,
  offset: number,
  chunk: ArrayBuffer | Uint8Array
): ArrayBuffer {
  const view = chunk instanceof Uint8Array ? chunk : new Uint8Array(chunk);
  const frame = new ArrayBuffer(FRAME_HDR + view.byteLength);
  const dv = new DataView(frame);
  dv.setUint32(0, (TURBO_FLAG | fileId) >>> 0);
  dv.setFloat64(4, offset); // IEEE-754 float64 handles exact integers up to 2^53 (9 PB), safe for 4GB+
  new Uint8Array(frame, FRAME_HDR).set(view);
  return frame;
}

export function writeTurboFrameInto(
  scratch: ArrayBuffer,
  fileId: number,
  offset: number,
  view: Uint8Array
): ArrayBuffer | Uint8Array {
  const total = FRAME_HDR + view.byteLength;
  const dv = new DataView(scratch);
  dv.setUint32(0, (TURBO_FLAG | fileId) >>> 0);
  dv.setFloat64(4, offset);
  new Uint8Array(scratch, FRAME_HDR, view.byteLength).set(view);
  return total === scratch.byteLength ? scratch : new Uint8Array(scratch, 0, total);
}

export function buildLegacyFrame(fileId: number, chunk: ArrayBuffer | Uint8Array): ArrayBuffer {
  const view = chunk instanceof Uint8Array ? chunk : new Uint8Array(chunk);
  const frame = new ArrayBuffer(4 + view.byteLength);
  new DataView(frame).setUint32(0, fileId >>> 0);
  new Uint8Array(frame, 4).set(view);
  return frame;
}

export interface ParsedFrame {
  wireId: number;
  isTurbo: boolean;
  offset: number | null; // null for legacy sequential frames
  chunk: Uint8Array;
}

export function parseBinaryFrame(raw: ArrayBuffer | ArrayBufferView): ParsedFrame | null {
  let buf: ArrayBuffer;
  let byteOffset = 0;
  let byteLength = 0;

  if (raw instanceof ArrayBuffer) {
    buf = raw;
    byteLength = raw.byteLength;
  } else if (ArrayBuffer.isView(raw)) {
    buf = raw.buffer as ArrayBuffer;
    byteOffset = raw.byteOffset;
    byteLength = raw.byteLength;
  } else {
    return null;
  }

  if (byteLength <= 4) return null;
  const dv = new DataView(buf, byteOffset, byteLength);
  const rawId = dv.getUint32(0);
  const isTurbo = (rawId & TURBO_FLAG) !== 0;
  const wireId = (rawId & ~TURBO_FLAG) >>> 0;

  if (isTurbo) {
    if (byteLength <= FRAME_HDR) return null;
    const offset = dv.getFloat64(4);
    // Zero-copy Uint8Array view directly over the received WebRTC buffer
    const chunk = new Uint8Array(buf, byteOffset + FRAME_HDR, byteLength - FRAME_HDR);
    return { wireId, isTurbo: true, offset, chunk };
  }

  const chunk = new Uint8Array(buf, byteOffset + 4, byteLength - 4);
  return { wireId, isTurbo: false, offset: null, chunk };
}

export function sanitizeTransferFilename(name: string): string {
  const cleaned = name.replace(/[<>:"/\\|?*\x00-\x1F]/g, "_").trim();
  return cleaned || "received-file";
}
