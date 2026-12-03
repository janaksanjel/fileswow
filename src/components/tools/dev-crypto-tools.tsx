"use client";

import { useEffect, useMemo, useState } from "react";
import type { ToolUIProps } from "../tool-registry";
import { DropZone } from "../drop-zone";

export type DevCryptoKind =
  | "base64"
  | "base64-decode"
  | "base32-encoder"
  | "url-encoder"
  | "url-decoder"
  | "html-entities"
  | "html-decode"
  | "hex-encoder"
  | "hex-decoder"
  | "binary-converter"
  | "ascii-converter"
  | "octal-converter"
  | "unicode-converter"
  | "code-point-converter"
  | "rot13"
  | "morse-code"
  | "number-base-converter"
  | "hash-generator"
  | "file-hash"
  | "jwt-decoder"
  | "jwt-generator"
  | "totp-generator"
  | "uuid-generator"
  | "nanoid-generator"
  | "random-string"
  | "secret-generator"
  | "key-pair-generator"
  | "ssh-key-generator"
  | "rsa-key-generator"
  | "hex-viewer";

const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

function toBase32(bytes: Uint8Array): string {
  let bits = 0;
  let value = 0;
  let output = "";
  for (let i = 0; i < bytes.length; i++) {
    value = (value << 8) | bytes[i];
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  return output;
}

function fromBase32(str: string): Uint8Array {
  const clean = str.toUpperCase().replace(/=+$/, "").replace(/\s+/g, "");
  let bits = 0;
  let value = 0;
  const out: number[] = [];
  for (const ch of clean) {
    const idx = BASE32_ALPHABET.indexOf(ch);
    if (idx === -1) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return new Uint8Array(out);
}

const MORSE_MAP: Record<string, string> = {
  A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....", I: "..",
  J: ".---", K: "-.-", L: ".-..", M: "--", N: "-.", O: "---", P: ".--.", Q: "--.-", R: ".-.",
  S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-", Y: "-.--", Z: "--..",
  "0": "-----", "1": ".----", "2": "..---", "3": "...--", "4": "....-", "5": ".....",
  "6": "-....", "7": "--...", "8": "---..", "9": "----.",
};
const MORSE_REV = Object.fromEntries(Object.entries(MORSE_MAP).map(([k, v]) => [v, k]));

function b64UrlEncode(buf: ArrayBuffer | Uint8Array): string {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function b64UrlDecode(str: string): string {
  const pad = str.length % 4 === 0 ? "" : "=".repeat(4 - (str.length % 4));
  const b64 = str.replace(/-/g, "+").replace(/_/g, "/") + pad;
  return new TextDecoder().decode(Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)));
}

function bufToHex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function arrayBufToPem(buf: ArrayBuffer, label: string): string {
  const bytes = new Uint8Array(buf);
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  const b64 = btoa(bin).match(/.{1,64}/g)?.join("\n") ?? "";
  return `-----BEGIN ${label}-----\n${b64}\n-----END ${label}-----`;
}

function generateUuidV7(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  const ts = Date.now();
  bytes[0] = Math.floor(ts / 0x10000000000) & 0xff;
  bytes[1] = Math.floor(ts / 0x100000000) & 0xff;
  bytes[2] = (ts >>> 24) & 0xff;
  bytes[3] = (ts >>> 16) & 0xff;
  bytes[4] = (ts >>> 8) & 0xff;
  bytes[5] = ts & 0xff;
  bytes[6] = (bytes[6] & 0x0f) | 0x70;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function DevCryptoTool({
  kind,
}: ToolUIProps & { kind: DevCryptoKind }) {
  const [input, setInput] = useState(() => {
    if (kind === "base64-decode") return "RmlsZXNXb3cgVG9vbHM=";
    if (kind === "hex-decoder") return "46696c6573576f77";
    if (kind === "url-decoder") return "https%3A%2F%2Ffileswow.com%2F%3Fq%3Dhello%20world";
    if (kind === "html-decode") return "&lt;strong&gt;FilesWow&lt;/strong&gt; &amp; &#x27;Tools&#x27;";
    if (kind === "jwt-decoder") {
      return "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkFsZXggTW9yZ2FuIiwiaWF0IjoxNzAwMDAwMDAwfQ.signature";
    }
    if (kind === "totp-generator") return "JBSWY3DPEHPK3PXP";
    if (kind === "number-base-converter") return "255";
    return "FilesWow Tools";
  });

  const [dir, setDir] = useState<"encode" | "decode">("encode");
  const [fromBase, setFromBase] = useState(10);
  const [copied, setCopied] = useState(false);

  // Hashes
  const [hashes, setHashes] = useState<Record<string, string>>({});
  const [hmacSecret, setHmacSecret] = useState("");
  const [hmacResult, setHmacResult] = useState("");

  // JWT Generator
  const [jwtPayload, setJwtPayload] = useState('{\n  "sub": "123456",\n  "name": "FilesWow",\n  "role": "admin"\n}');
  const [jwtSecret, setJwtSecret] = useState("super-secret-key");
  const [jwtOut, setJwtOut] = useState("");

  // TOTP
  const [totpCode, setTotpCode] = useState("------");
  const [totpRemaining, setTotpRemaining] = useState(30);

  // ID / Key Generators
  const [genCount, setGenCount] = useState(5);
  const [strLen, setStrLen] = useState(24);
  const [genOutput, setGenOutput] = useState("");
  const [keyBusy, setKeyBusy] = useState(false);
  const [hexDump, setHexDump] = useState("");

  const copyVal = async (val: string) => {
    if (!val) return;
    try {
      await navigator.clipboard.writeText(val);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Ignore
    }
  };

  // Compute text hashes
  useEffect(() => {
    if (kind !== "hash-generator") return;
    let cancelled = false;
    const data = new TextEncoder().encode(input);
    Promise.all([
      crypto.subtle.digest("SHA-1", data),
      crypto.subtle.digest("SHA-256", data),
      crypto.subtle.digest("SHA-384", data),
      crypto.subtle.digest("SHA-512", data),
    ]).then(([s1, s256, s384, s512]) => {
      if (cancelled) return;
      setHashes({
        "SHA-1": bufToHex(s1),
        "SHA-256": bufToHex(s256),
        "SHA-384": bufToHex(s384),
        "SHA-512": bufToHex(s512),
      });
    });
    if (hmacSecret) {
      crypto.subtle
        .importKey(
          "raw",
          new TextEncoder().encode(hmacSecret),
          { name: "HMAC", hash: "SHA-256" },
          false,
          ["sign"]
        )
        .then((key) => crypto.subtle.sign("HMAC", key, data))
        .then((sig) => {
          if (!cancelled) setHmacResult(bufToHex(sig));
        })
        .catch(() => {});
    } else {
      queueMicrotask(() => {
        if (!cancelled) setHmacResult("");
      });
    }
    return () => {
      cancelled = true;
    };
  }, [kind, input, hmacSecret]);

  // Live TOTP
  useEffect(() => {
    if (kind !== "totp-generator") return;
    let cancelled = false;
    const updateTotp = async () => {
      const epoch = Math.floor(Date.now() / 1000);
      setTotpRemaining(30 - (epoch % 30));
      const counter = Math.floor(epoch / 30);
      const secretBytes = fromBase32(input);
      if (secretBytes.length === 0) {
        setTotpCode("INVALID");
        return;
      }
      const counterBuf = new ArrayBuffer(8);
      const dv = new DataView(counterBuf);
      dv.setUint32(4, counter);
      try {
        const rawKey = new Uint8Array(secretBytes.length);
        rawKey.set(secretBytes);
        const key = await crypto.subtle.importKey(
          "raw",
          rawKey,
          { name: "HMAC", hash: "SHA-1" },
          false,
          ["sign"]
        );
        const hmac = new Uint8Array(await crypto.subtle.sign("HMAC", key, counterBuf));
        const offset = hmac[hmac.length - 1] & 0x0f;
        const bin =
          ((hmac[offset] & 0x7f) << 24) |
          ((hmac[offset + 1] & 0xff) << 16) |
          ((hmac[offset + 2] & 0xff) << 8) |
          (hmac[offset + 3] & 0xff);
        if (!cancelled) setTotpCode(String(bin % 1000000).padStart(6, "0"));
      } catch {
        if (!cancelled) setTotpCode("ERROR");
      }
    };
    updateTotp();
    const id = setInterval(updateTotp, 1000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [kind, input]);

  // Initial IDs / Secrets
  useEffect(() => {
    if (kind === "uuid-generator") {
      setGenOutput(Array.from({ length: 5 }, () => crypto.randomUUID()).join("\n"));
    } else if (kind === "nanoid-generator") {
      const alpha = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz_-";
      setGenOutput(
        Array.from({ length: 5 }, () => {
          const b = crypto.getRandomValues(new Uint8Array(21));
          return Array.from(b, (v) => alpha[v % alpha.length]).join("");
        }).join("\n")
      );
    } else if (kind === "random-string") {
      const alpha = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*";
      const b = crypto.getRandomValues(new Uint8Array(24));
      setGenOutput(Array.from(b, (v) => alpha[v % alpha.length]).join(""));
    } else if (kind === "secret-generator") {
      const b = crypto.getRandomValues(new Uint8Array(32));
      setGenOutput(
        `Hex:\n${bufToHex(b.buffer)}\n\nBase64URL:\n${b64UrlEncode(b)}`
      );
    }
  }, [kind]);

  const textOutput = useMemo(() => {
    try {
      const enc = new TextEncoder();
      const dec = new TextDecoder();
      switch (kind) {
        case "base64":
          return btoa(String.fromCharCode(...enc.encode(input)));
        case "base64-decode":
          return dec.decode(Uint8Array.from(atob(input.trim()), (c) => c.charCodeAt(0)));
        case "base32-encoder":
          return dir === "encode" ? toBase32(enc.encode(input)) : dec.decode(fromBase32(input));
        case "url-encoder":
          return encodeURIComponent(input);
        case "url-decoder":
          return decodeURIComponent(input);
        case "html-entities":
          return input
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#x27;");
        case "html-decode": {
          if (typeof window === "undefined") return input;
          const doc = new DOMParser().parseFromString(input, "text/html");
          return doc.documentElement.textContent ?? "";
        }
        case "hex-encoder":
          return Array.from(enc.encode(input), (b) => b.toString(16).padStart(2, "0")).join(" ");
        case "hex-decoder": {
          const hex = input.replace(/[^0-9a-fA-F]/g, "");
          const bytes = new Uint8Array(hex.length / 2);
          for (let i = 0; i < bytes.length; i++) bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
          return dec.decode(bytes);
        }
        case "binary-converter":
          return dir === "encode"
            ? Array.from(enc.encode(input), (b) => b.toString(2).padStart(8, "0")).join(" ")
            : dec.decode(
                new Uint8Array(
                  input
                    .trim()
                    .split(/\s+/)
                    .filter(Boolean)
                    .map((b) => parseInt(b, 2))
                )
              );
        case "ascii-converter":
          return dir === "encode"
            ? Array.from(input, (c) => c.charCodeAt(0)).join(" ")
            : input
                .trim()
                .split(/\s+/)
                .filter(Boolean)
                .map((n) => String.fromCharCode(Number(n)))
                .join("");
        case "octal-converter":
          return dir === "encode"
            ? Array.from(enc.encode(input), (b) => b.toString(8).padStart(3, "0")).join(" ")
            : dec.decode(
                new Uint8Array(
                  input
                    .trim()
                    .split(/\s+/)
                    .filter(Boolean)
                    .map((o) => parseInt(o, 8))
                )
              );
        case "unicode-converter":
          return dir === "encode"
            ? Array.from(input, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, "0")}`).join("")
            : input.replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
        case "code-point-converter":
          return dir === "encode"
            ? Array.from(input, (c) => `U+${(c.codePointAt(0) ?? 0).toString(16).toUpperCase().padStart(4, "0")}`).join(" ")
            : input
                .trim()
                .split(/\s+/)
                .filter(Boolean)
                .map((u) => String.fromCodePoint(parseInt(u.replace(/^U\+/i, ""), 16)))
                .join("");
        case "rot13":
          return input.replace(/[a-zA-Z]/g, (c) => {
            const base = c <= "Z" ? 65 : 97;
            return String.fromCharCode(((c.charCodeAt(0) - base + 13) % 26) + base);
          });
        case "morse-code":
          return dir === "encode"
            ? input
                .toUpperCase()
                .split("")
                .map((c) => (c === " " ? "/" : MORSE_MAP[c] ?? c))
                .join(" ")
            : input
                .trim()
                .split(" ")
                .map((m) => (m === "/" ? " " : MORSE_REV[m] ?? m))
                .join("");
        case "number-base-converter": {
          const val = parseInt(input.trim(), fromBase);
          if (Number.isNaN(val)) return "Invalid number for selected base";
          return `Binary (2):  ${val.toString(2)}\nOctal (8):   ${val.toString(8)}\nDecimal (10): ${val.toString(10)}\nHex (16):    ${val.toString(16).toUpperCase()}\nBase36:      ${val.toString(36).toUpperCase()}`;
        }
        case "jwt-decoder": {
          const parts = input.trim().split(".");
          if (parts.length < 2) return "Invalid JWT format (expected header.payload.signature)";
          const header = JSON.stringify(JSON.parse(b64UrlDecode(parts[0])), null, 2);
          const payload = JSON.stringify(JSON.parse(b64UrlDecode(parts[1])), null, 2);
          return `HEADER:\n${header}\n\nPAYLOAD:\n${payload}`;
        }
        default:
          return "";
      }
    } catch {
      return "Invalid input for conversion.";
    }
  }, [kind, input, dir, fromBase]);

  // File Hash / Hex Viewer
  if (kind === "file-hash" || kind === "hex-viewer") {
    const onFile = async (files: File[]) => {
      const f = files[0];
      if (!f) return;
      const buf = await f.arrayBuffer();
      if (kind === "file-hash") {
        const [s1, s256, s384, s512] = await Promise.all([
          crypto.subtle.digest("SHA-1", buf),
          crypto.subtle.digest("SHA-256", buf),
          crypto.subtle.digest("SHA-384", buf),
          crypto.subtle.digest("SHA-512", buf),
        ]);
        setHashes({
          File: `${f.name} (${f.size.toLocaleString()} bytes)`,
          "SHA-1": bufToHex(s1),
          "SHA-256": bufToHex(s256),
          "SHA-384": bufToHex(s384),
          "SHA-512": bufToHex(s512),
        });
      } else {
        const bytes = new Uint8Array(buf.slice(0, 4096));
        const lines: string[] = [];
        for (let i = 0; i < bytes.length; i += 16) {
          const slice = bytes.slice(i, i + 16);
          const hex = Array.from(slice, (b) => b.toString(16).padStart(2, "0")).join(" ").padEnd(47, " ");
          const ascii = Array.from(slice, (b) => (b >= 32 && b <= 126 ? String.fromCharCode(b) : ".")).join("");
          lines.push(`${i.toString(16).padStart(8, "0")}  ${hex}  |${ascii}|`);
        }
        setHexDump(lines.join("\n"));
      }
    };

    return (
      <div className="space-y-4">
        <DropZone accept="*" multiple={false} onFilesSelected={onFile} label="Drop any file to inspect locally" />
        {kind === "file-hash" && Object.keys(hashes).length > 0 && (
          <div className="space-y-2.5">
            {Object.entries(hashes).map(([alg, val]) => (
              <div key={alg} className="p-3 rounded-xs bg-bg-warm border-2 border-border-strong flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <span className="font-mono text-[10.5px] font-bold uppercase text-text-secondary">{alg}</span>
                  <p className="font-mono text-[12.5px] break-all text-text-primary mt-0.5">{val}</p>
                </div>
                <button type="button" onClick={() => copyVal(val)} className="btn-secondary !min-h-7 px-2.5 py-0.5 text-[11px] shrink-0">
                  Copy
                </button>
              </div>
            ))}
          </div>
        )}
        {kind === "hex-viewer" && hexDump && (
          <pre className="p-3 rounded-xs bg-bg-warm border-2 border-border-strong font-mono text-[11.5px] overflow-x-auto max-h-96 text-text-primary">
            {hexDump}
          </pre>
        )}
      </div>
    );
  }

  if (kind === "hash-generator") {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1">Input Text</label>
            <textarea rows={3} value={input} onChange={(e) => setInput(e.target.value)} className="input font-mono text-[13px]" />
          </div>
          <div>
            <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1">Optional HMAC-SHA256 Secret</label>
            <input type="text" value={hmacSecret} onChange={(e) => setHmacSecret(e.target.value)} placeholder="Leave blank for standard digests" className="input font-mono text-[13px]" />
          </div>
        </div>
        <div className="space-y-2">
          {Object.entries(hashes).map(([alg, val]) => (
            <div key={alg} className="p-3 rounded-xs bg-bg-warm border-2 border-border-strong flex items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <span className="font-mono text-[10.5px] font-bold uppercase text-text-secondary">{alg}</span>
                <p className="font-mono text-[12.5px] break-all text-text-primary mt-0.5">{val}</p>
              </div>
              <button type="button" onClick={() => copyVal(val)} className="btn-secondary !min-h-7 px-2.5 py-0.5 text-[11px]">
                Copy
              </button>
            </div>
          ))}
          {hmacResult && (
            <div className="p-3 rounded-xs bg-bg-warm border-2 border-accent flex items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <span className="font-mono text-[10.5px] font-bold uppercase text-accent">HMAC-SHA256</span>
                <p className="font-mono text-[12.5px] break-all text-text-primary mt-0.5">{hmacResult}</p>
              </div>
              <button type="button" onClick={() => copyVal(hmacResult)} className="btn-secondary !min-h-7 px-2.5 py-0.5 text-[11px]">
                Copy
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (kind === "jwt-generator") {
    const signJwt = async () => {
      const hdr = b64UrlEncode(new TextEncoder().encode(JSON.stringify({ alg: "HS256", typ: "JWT" })));
      const pld = b64UrlEncode(new TextEncoder().encode(jwtPayload));
      const key = await crypto.subtle.importKey(
        "raw",
        new TextEncoder().encode(jwtSecret),
        { name: "HMAC", hash: "SHA-256" },
        false,
        ["sign"]
      );
      const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${hdr}.${pld}`));
      setJwtOut(`${hdr}.${pld}.${b64UrlEncode(sig)}`);
    };

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1">Payload JSON</label>
            <textarea rows={6} value={jwtPayload} onChange={(e) => setJwtPayload(e.target.value)} className="input font-mono text-[12.5px]" />
          </div>
          <div className="space-y-3">
            <div>
              <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1">HS256 Secret</label>
              <input type="text" value={jwtSecret} onChange={(e) => setJwtSecret(e.target.value)} className="input font-mono text-[13px]" />
            </div>
            <button type="button" onClick={signJwt} className="btn-primary w-full">
              Sign HS256 JWT
            </button>
          </div>
        </div>
        {jwtOut && (
          <div className="p-3.5 rounded-xs bg-bg-warm border-2 border-border-strong space-y-2">
            <div className="flex justify-between items-center">
              <span className="font-mono text-[11px] font-bold uppercase text-text-secondary">Signed JWT</span>
              <button type="button" onClick={() => copyVal(jwtOut)} className="btn-secondary !min-h-7 px-3 py-0.5 text-[11px]">
                {copied ? "Copied ✓" : "Copy"}
              </button>
            </div>
            <p className="font-mono text-[12px] break-all text-text-primary">{jwtOut}</p>
          </div>
        )}
      </div>
    );
  }

  if (kind === "totp-generator") {
    return (
      <div className="space-y-5">
        <div>
          <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1.5">
            Base32 Secret Key
          </label>
          <input type="text" value={input} onChange={(e) => setInput(e.target.value)} className="input font-mono text-[15px]" />
        </div>
        <div className="p-6 rounded-xs bg-bg-warm border-2 border-border-strong shadow-[3px_3px_0px_var(--shadow-color)] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase text-text-secondary">Current 6-Digit Code</p>
            <p className="font-mono text-[38px] font-bold tracking-[0.2em] text-accent">{totpCode}</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-[13px] font-bold px-3 py-1.5 bg-bg-surface border-2 border-border-strong">
              {totpRemaining}s
            </span>
            <button type="button" onClick={() => copyVal(totpCode)} className="btn-primary">
              {copied ? "Copied ✓" : "Copy Code"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (
    kind === "uuid-generator" ||
    kind === "nanoid-generator" ||
    kind === "random-string" ||
    kind === "secret-generator" ||
    kind === "key-pair-generator" ||
    kind === "ssh-key-generator" ||
    kind === "rsa-key-generator"
  ) {
    const regenerate = async () => {
      if (kind === "uuid-generator") {
        setGenOutput(
          Array.from({ length: Math.min(50, Math.max(1, genCount)) }, () =>
            dir === "decode" ? generateUuidV7() : crypto.randomUUID()
          ).join("\n")
        );
      } else if (kind === "nanoid-generator") {
        const alpha = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz_-";
        setGenOutput(
          Array.from({ length: Math.min(50, Math.max(1, genCount)) }, () => {
            const b = crypto.getRandomValues(new Uint8Array(Math.min(64, Math.max(6, strLen))));
            return Array.from(b, (v) => alpha[v % alpha.length]).join("");
          }).join("\n")
        );
      } else if (kind === "random-string") {
        const alpha = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*";
        const b = crypto.getRandomValues(new Uint8Array(Math.min(256, Math.max(4, strLen))));
        setGenOutput(Array.from(b, (v) => alpha[v % alpha.length]).join(""));
      } else if (kind === "secret-generator") {
        const b = crypto.getRandomValues(new Uint8Array(32));
        setGenOutput(`Hex:\n${bufToHex(b.buffer)}\n\nBase64URL:\n${b64UrlEncode(b)}`);
      } else {
        setKeyBusy(true);
        try {
          const isRsa = kind === "rsa-key-generator" || kind === "ssh-key-generator";
          const kp = isRsa
            ? await crypto.subtle.generateKey(
                { name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" },
                true,
                ["sign", "verify"]
              )
            : await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
          const pub = await crypto.subtle.exportKey("spki", kp.publicKey);
          const priv = await crypto.subtle.exportKey("pkcs8", kp.privateKey);
          setGenOutput(`${arrayBufToPem(pub, "PUBLIC KEY")}\n\n${arrayBufToPem(priv, "PRIVATE KEY")}`);
        } finally {
          setKeyBusy(false);
        }
      }
    };

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3 p-3 rounded-xs bg-bg-warm border-2 border-border-strong">
          {kind === "uuid-generator" && (
            <div className="inline-flex p-1 rounded-xs bg-bg-surface border border-border-strong">
              <button type="button" onClick={() => setDir("encode")} className={`px-3 py-1 rounded-xs font-mono text-[11.5px] font-bold cursor-pointer ${dir === "encode" ? "bg-text-primary text-bg-surface" : "text-text-secondary"}`}>
                UUID v4
              </button>
              <button type="button" onClick={() => setDir("decode")} className={`px-3 py-1 rounded-xs font-mono text-[11.5px] font-bold cursor-pointer ${dir === "decode" ? "bg-text-primary text-bg-surface" : "text-text-secondary"}`}>
                UUID v7
              </button>
            </div>
          )}
          {(kind === "uuid-generator" || kind === "nanoid-generator") && (
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] font-bold uppercase text-text-secondary">Count:</span>
              <input type="number" min={1} max={50} value={genCount} onChange={(e) => setGenCount(Number(e.target.value))} className="input !min-h-8 w-20 font-mono" />
            </div>
          )}
          {(kind === "nanoid-generator" || kind === "random-string") && (
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] font-bold uppercase text-text-secondary">Length:</span>
              <input type="number" min={6} max={128} value={strLen} onChange={(e) => setStrLen(Number(e.target.value))} className="input !min-h-8 w-20 font-mono" />
            </div>
          )}
          <button type="button" disabled={keyBusy} onClick={regenerate} className="btn-primary !min-h-9 px-4 py-1.5 text-[12.5px]">
            {keyBusy ? "Generating..." : "Generate"}
          </button>
          <button type="button" onClick={() => copyVal(genOutput)} className="btn-secondary !min-h-9 px-4 py-1.5 text-[12.5px] ml-auto">
            {copied ? "Copied ✓" : "Copy"}
          </button>
        </div>
        <textarea
          rows={10}
          readOnly
          value={genOutput || "Click Generate to create keys locally using Web Crypto API."}
          className="input !min-h-[240px] font-mono text-[12.5px] bg-bg-warm"
        />
      </div>
    );
  }

  const hasDirToggle =
    kind === "base32-encoder" ||
    kind === "binary-converter" ||
    kind === "ascii-converter" ||
    kind === "octal-converter" ||
    kind === "unicode-converter" ||
    kind === "code-point-converter" ||
    kind === "morse-code";

  return (
    <div className="space-y-4">
      {hasDirToggle && (
        <div className="inline-flex p-1 rounded-xs bg-bg-warm border-2 border-border-strong">
          <button type="button" onClick={() => setDir("encode")} className={`px-3 py-1 rounded-xs font-mono text-[11.5px] font-bold uppercase cursor-pointer ${dir === "encode" ? "bg-text-primary text-bg-surface" : "text-text-secondary"}`}>
            Encode
          </button>
          <button type="button" onClick={() => setDir("decode")} className={`px-3 py-1 rounded-xs font-mono text-[11.5px] font-bold uppercase cursor-pointer ${dir === "decode" ? "bg-text-primary text-bg-surface" : "text-text-secondary"}`}>
            Decode
          </button>
        </div>
      )}

      {kind === "number-base-converter" && (
        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] font-bold uppercase text-text-secondary">Input Base:</span>
          <select value={fromBase} onChange={(e) => setFromBase(Number(e.target.value))} className="input w-40">
            <option value={2}>Binary (2)</option>
            <option value={8}>Octal (8)</option>
            <option value={10}>Decimal (10)</option>
            <option value={16}>Hex (16)</option>
            <option value={36}>Base36 (36)</option>
          </select>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1.5">Input</label>
          <textarea rows={8} value={input} onChange={(e) => setInput(e.target.value)} className="input !min-h-[200px] font-mono text-[13px]" />
        </div>
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="font-mono text-[11px] font-bold uppercase text-text-secondary">Output</span>
            <button type="button" onClick={() => copyVal(textOutput)} className="btn-primary !min-h-7 px-3 py-0.5 text-[11.5px]">
              {copied ? "Copied ✓" : "Copy"}
            </button>
          </div>
          <textarea rows={8} readOnly value={textOutput} className="input !min-h-[200px] font-mono text-[13px] bg-bg-warm" />
        </div>
      </div>
    </div>
  );
}
