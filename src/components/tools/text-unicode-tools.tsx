"use client";

import { useMemo, useState } from "react";
import type { ToolUIProps } from "../tool-registry";
import { DropZone } from "../drop-zone";

export type TextUnicodeKind =
  | "fancy-text-generator"
  | "bold-text-generator"
  | "italic-text-generator"
  | "cursive-text-generator"
  | "strikethrough-text"
  | "upside-down-text"
  | "small-caps-text"
  | "bubble-text"
  | "fancy-to-plain-text"
  | "lorem-ipsum"
  | "image-to-ascii"
  | "encrypt-text"
  | "decrypt-text";

// ─── Unicode character mapping helpers ──────────────────────────────

function mapAlphaRange(
  text: string,
  upperStart: number,
  lowerStart: number,
  digitStart?: number
): string {
  return Array.from(text)
    .map((ch) => {
      const code = ch.charCodeAt(0);
      if (code >= 65 && code <= 90) return String.fromCodePoint(upperStart + (code - 65));
      if (code >= 97 && code <= 122) return String.fromCodePoint(lowerStart + (code - 97));
      if (digitStart && code >= 48 && code <= 57) return String.fromCodePoint(digitStart + (code - 48));
      return ch;
    })
    .join("");
}

const SMALL_CAPS_MAP: Record<string, string> = {
  a: "ᴀ", b: "ʙ", c: "ᴄ", d: "ᴅ", e: "ᴇ", f: "ғ", g: "ɢ", h: "ʜ", i: "ɪ",
  j: "ᴊ", k: "ᴋ", l: "ʟ", m: "ᴍ", n: "ɴ", o: "ᴏ", p: "ᴘ", q: "ǫ", r: "ʀ",
  s: "s", t: "ᴛ", u: "ᴜ", v: "ᴠ", w: "ᴡ", x: "x", y: "ʏ", z: "ᴢ",
};

const UPSIDE_DOWN_MAP: Record<string, string> = {
  a: "ɐ", b: "q", c: "ɔ", d: "p", e: "ǝ", f: "ɟ", g: "ƃ", h: "ɥ", i: "ᴉ",
  j: "ɾ", k: "ʞ", l: "l", m: "ɯ", n: "u", o: "o", p: "d", q: "b", r: "ɹ",
  s: "s", t: "ʇ", u: "n", v: "ʌ", w: "ʍ", x: "x", y: "ʎ", z: "z",
  A: "∀", B: "𐐒", C: "Ɔ", D: "ᗡ", E: "Ǝ", F: "Ⅎ", G: "פ", H: "H", I: "I",
  J: "ſ", K: "ʞ", L: "˥", M: "W", N: "N", O: "O", P: "Ԁ", Q: "Ό", R: "ᴚ",
  S: "S", T: "┴", U: "∩", V: "Λ", W: "M", X: "X", Y: "⅄", Z: "Z",
  "1": "Ɩ", "2": "ᄅ", "3": "Ɛ", "4": "ㄣ", "5": "ϛ", "6": "9", "7": "ㄥ", "8": "8", "9": "6", "0": "0",
  ".": "˙", ",": "'", "?": "¿", "!": "¡", "'": ",", "\"": "„", "(": ")", ")": "(", "[": "]", "]": "[",
};

function toSmallCaps(t: string): string {
  return Array.from(t)
    .map((c) => SMALL_CAPS_MAP[c.toLowerCase()] ?? c)
    .join("");
}

function toUpsideDown(t: string): string {
  return Array.from(t)
    .reverse()
    .map((c) => UPSIDE_DOWN_MAP[c] ?? c)
    .join("");
}

function withCombining(t: string, mark: string): string {
  return Array.from(t)
    .map((c) => (/\s/.test(c) ? c : c + mark))
    .join("");
}

function toFullwidth(t: string): string {
  return Array.from(t)
    .map((c) => {
      const code = c.charCodeAt(0);
      if (code === 32) return "\u3000";
      if (code >= 33 && code <= 126) return String.fromCodePoint(code + 0xfee0);
      return c;
    })
    .join("");
}

function buildFancyStyles(text: string): Array<{ name: string; value: string }> {
  return [
    { name: "Bold Serif", value: mapAlphaRange(text, 0x1d400, 0x1d41a, 0x1d7ce) },
    { name: "Bold Sans", value: mapAlphaRange(text, 0x1d5d4, 0x1d5ee, 0x1d7ec) },
    { name: "Italic Serif", value: mapAlphaRange(text, 0x1d434, 0x1d44e) },
    { name: "Italic Sans", value: mapAlphaRange(text, 0x1d608, 0x1d622) },
    { name: "Bold Italic", value: mapAlphaRange(text, 0x1d468, 0x1d482) },
    { name: "Sans Bold Italic", value: mapAlphaRange(text, 0x1d63c, 0x1d656) },
    { name: "Script / Cursive", value: mapAlphaRange(text, 0x1d49c, 0x1d4b6) },
    { name: "Bold Script", value: mapAlphaRange(text, 0x1d4d0, 0x1d4ea) },
    { name: "Fraktur / Gothic", value: mapAlphaRange(text, 0x1d504, 0x1d51e) },
    { name: "Bold Fraktur", value: mapAlphaRange(text, 0x1d56c, 0x1d586) },
    { name: "Double-Struck", value: mapAlphaRange(text, 0x1d538, 0x1d552, 0x1d7d8) },
    { name: "Monospace", value: mapAlphaRange(text, 0x1d670, 0x1d68a, 0x1d7f6) },
    { name: "Small Caps", value: toSmallCaps(text) },
    { name: "Circled (Bubble)", value: mapAlphaRange(text, 0x24b6, 0x24d0) },
    { name: "Negative Circled", value: mapAlphaRange(text.toUpperCase(), 0x1f150, 0x1f150) },
    { name: "Squared", value: mapAlphaRange(text.toUpperCase(), 0x1f130, 0x1f130) },
    { name: "Negative Squared", value: mapAlphaRange(text.toUpperCase(), 0x1f170, 0x1f170) },
    { name: "Fullwidth Vaporwave", value: toFullwidth(text) },
    { name: "Strikethrough", value: withCombining(text, "\u0336") },
    { name: "Short Strike", value: withCombining(text, "\u0335") },
    { name: "Slash Through", value: withCombining(text, "\u0338") },
    { name: "Underline", value: withCombining(text, "\u0332") },
    { name: "Double Underline", value: withCombining(text, "\u0333") },
    { name: "Overline", value: withCombining(text, "\u0305") },
    { name: "Upside Down", value: toUpsideDown(text) },
    { name: "Spaced Out", value: Array.from(text).join(" ") },
    { name: "Brackets [x]", value: Array.from(text).map((c) => (/\s/.test(c) ? " " : `[${c}]`)).join("") },
    { name: "Sparkles ✨", value: `✨ ${text} ✨` },
    { name: "Arrows ➤", value: `➤ ${text} ◄` },
    { name: "Boxed", value: `【 ${text} 】` },
  ];
}

function fancyToPlain(text: string): string {
  const normalized = text.normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
  return Array.from(normalized)
    .map((ch) => {
      const cp = ch.codePointAt(0) ?? 0;
      if (cp >= 0x24b6 && cp <= 0x24cf) return String.fromCharCode(65 + (cp - 0x24b6));
      if (cp >= 0x24d0 && cp <= 0x24e9) return String.fromCharCode(97 + (cp - 0x24d0));
      if (cp >= 0x1f130 && cp <= 0x1f149) return String.fromCharCode(65 + (cp - 0x1f130));
      if (cp >= 0x1f150 && cp <= 0x1f169) return String.fromCharCode(65 + (cp - 0x1f150));
      if (cp >= 0x1f170 && cp <= 0x1f189) return String.fromCharCode(65 + (cp - 0x1f170));
      return ch;
    })
    .join("");
}

// ─── Web Crypto AES-GCM helpers ─────────────────────────────────────

async function deriveKey(password: string, salt: Uint8Array<ArrayBuffer>): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    "PBKDF2",
    false,
    ["deriveKey"]
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

async function encryptMessage(plain: string, password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(new ArrayBuffer(16)));
  const iv = crypto.getRandomValues(new Uint8Array(new ArrayBuffer(12)));
  const key = await deriveKey(password, salt);
  const cipher = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    new TextEncoder().encode(plain)
  );
  const combined = new Uint8Array(salt.length + iv.length + cipher.byteLength);
  combined.set(salt, 0);
  combined.set(iv, salt.length);
  combined.set(new Uint8Array(cipher), salt.length + iv.length);
  let bin = "";
  for (let i = 0; i < combined.length; i++) bin += String.fromCharCode(combined[i]);
  return btoa(bin);
}

async function decryptMessage(b64: string, password: string): Promise<string> {
  const bin = atob(b64.trim());
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const salt = new Uint8Array(bytes.slice(0, 16).buffer);
  const iv = new Uint8Array(bytes.slice(16, 28).buffer);
  const cipher = bytes.slice(28);
  const key = await deriveKey(password, salt);
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, cipher);
  return new TextDecoder().decode(plain);
}

// ─── Lorem Ipsum ────────────────────────────────────────────────────

const LOREM_WORDS = (
  "lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt in culpa qui officia deserunt mollit anim id est laborum"
).split(" ");

function generateLorem(unit: "paragraphs" | "sentences" | "words", count: number): string {
  const n = Math.max(1, Math.min(100, count));
  const sentence = (len = 14) => {
    const words = Array.from({ length: len }, (_, i) => LOREM_WORDS[(i * 7 + len) % LOREM_WORDS.length]);
    words[0] = words[0].charAt(0).toUpperCase() + words[0].slice(1);
    return `${words.join(" ")}.`;
  };
  if (unit === "words") {
    return Array.from({ length: n }, (_, i) => LOREM_WORDS[i % LOREM_WORDS.length]).join(" ");
  }
  if (unit === "sentences") {
    return Array.from({ length: n }, (_, i) => sentence(10 + (i % 8))).join(" ");
  }
  return Array.from({ length: n }, (_, p) =>
    Array.from({ length: 4 }, (_, s) => sentence(11 + ((p + s) % 7))).join(" ")
  ).join("\n\n");
}

export function TextUnicodeTool({
  kind,
}: ToolUIProps & { kind: TextUnicodeKind }) {
  const [text, setText] = useState("FilesWow Tools");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Lorem
  const [loremUnit, setLoremUnit] = useState<"paragraphs" | "sentences" | "words">("paragraphs");
  const [loremCount, setLoremCount] = useState(3);

  // Crypto
  const [password, setPassword] = useState("");
  const [cryptoOutput, setCryptoOutput] = useState("");
  const [cryptoBusy, setCryptoBusy] = useState(false);
  const [cryptoError, setCryptoError] = useState<string | null>(null);

  // ASCII
  const [asciiArt, setAsciiArt] = useState("");
  const [asciiWidth, setAsciiWidth] = useState(80);
  const [asciiInvert, setAsciiInvert] = useState(false);

  const copyStr = async (val: string, key: string) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1500);
    } catch {
      // Ignore clipboard errors
    }
  };

  // ── Lorem Ipsum ──
  const loremText = useMemo(
    () => (kind === "lorem-ipsum" ? generateLorem(loremUnit, loremCount) : ""),
    [kind, loremUnit, loremCount]
  );

  if (kind === "lorem-ipsum") {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3 p-3 rounded-xs bg-bg-warm border-2 border-border-strong">
          <div className="inline-flex p-1 rounded-xs bg-bg-surface border border-border-strong">
            {(["paragraphs", "sentences", "words"] as const).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setLoremUnit(u)}
                className={`px-3 py-1 rounded-xs font-mono text-[11.5px] font-bold uppercase cursor-pointer ${
                  loremUnit === u ? "bg-text-primary text-bg-surface" : "text-text-secondary"
                }`}
              >
                {u}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="lorem-count" className="font-mono text-[11px] font-bold uppercase text-text-secondary">
              Count:
            </label>
            <input
              id="lorem-count"
              type="number"
              min={1}
              max={100}
              value={loremCount}
              onChange={(e) => setLoremCount(Number(e.target.value))}
              className="input !min-h-8 w-20 font-mono"
            />
          </div>
          <button
            type="button"
            onClick={() => copyStr(loremText, "lorem")}
            className="btn-primary !min-h-8 px-4 py-1 text-[12px] ml-auto"
          >
            {copiedKey === "lorem" ? "Copied ✓" : "Copy Text"}
          </button>
        </div>
        <textarea
          rows={10}
          readOnly
          value={loremText}
          aria-label="Generated Lorem Ipsum"
          className="input !min-h-[240px] leading-relaxed bg-bg-warm"
        />
      </div>
    );
  }

  // ── Image to ASCII ──
  if (kind === "image-to-ascii") {
    const handleImage = (files: File[]) => {
      const file = files[0];
      if (!file) return;
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        const ramp = asciiInvert ? " .:-=+*#%@" : "@%#*+=-:. ";
        const w = asciiWidth;
        const h = Math.max(1, Math.round((img.height / img.width) * w * 0.5));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, w, h);
        const data = ctx.getImageData(0, 0, w, h).data;
        const lines: string[] = [];
        for (let y = 0; y < h; y++) {
          let row = "";
          for (let x = 0; x < w; x++) {
            const i = (y * w + x) * 4;
            const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
            const idx = Math.min(ramp.length - 1, Math.floor((lum / 255) * (ramp.length - 1)));
            row += ramp[idx];
          }
          lines.push(row);
        }
        setAsciiArt(lines.join("\n"));
        URL.revokeObjectURL(url);
      };
      img.src = url;
    };

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-4 p-3 rounded-xs bg-bg-warm border-2 border-border-strong">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] font-bold uppercase text-text-secondary">
              Width: {asciiWidth} chars
            </span>
            <input
              type="range"
              min={30}
              max={140}
              value={asciiWidth}
              onChange={(e) => setAsciiWidth(Number(e.target.value))}
            />
          </div>
          <label className="inline-flex items-center gap-2 text-[13px] font-medium cursor-pointer">
            <input
              type="checkbox"
              checked={asciiInvert}
              onChange={(e) => setAsciiInvert(e.target.checked)}
            />
            <span>Invert Brightness</span>
          </label>
        </div>

        <DropZone
          accept="image/*"
          multiple={false}
          onFilesSelected={handleImage}
          label="Drop an image to convert to ASCII art"
        />

        {asciiArt && (
          <div className="space-y-2">
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => copyStr(asciiArt, "ascii")}
                className="btn-primary !min-h-8 px-4 py-1 text-[12px]"
              >
                {copiedKey === "ascii" ? "Copied ✓" : "Copy ASCII"}
              </button>
            </div>
            <pre className="p-3 rounded-xs border-2 border-border-strong bg-bg-warm font-mono text-[9px] leading-[1.05] overflow-x-auto text-text-primary">
              {asciiArt}
            </pre>
          </div>
        )}
      </div>
    );
  }

  // ── Encrypt / Decrypt Text ──
  if (kind === "encrypt-text" || kind === "decrypt-text") {
    const isEncrypt = kind === "encrypt-text";
    const runCrypto = async () => {
      if (!text.trim() || !password) {
        setCryptoError("Enter both text and a password.");
        return;
      }
      setCryptoError(null);
      setCryptoBusy(true);
      try {
        const res = isEncrypt
          ? await encryptMessage(text, password)
          : await decryptMessage(text, password);
        setCryptoOutput(res);
      } catch {
        setCryptoError(
          isEncrypt
            ? "Encryption failed."
            : "Decryption failed — check your password and Base64 ciphertext."
        );
      } finally {
        setCryptoBusy(false);
      }
    };

    return (
      <div className="space-y-4">
        {cryptoError && (
          <div
            role="alert"
            className="px-4 py-3 rounded-xs border-2 border-danger bg-danger/[0.06] flex items-center justify-between gap-3"
          >
            <p className="text-[13px] font-semibold text-danger">{cryptoError}</p>
            <button
              type="button"
              onClick={() => setCryptoError(null)}
              className="font-mono text-[11px] font-bold uppercase text-danger hover:underline cursor-pointer shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}
        <div>
          <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1.5">
            {isEncrypt ? "Plaintext Message" : "Encrypted Base64 Payload"}
          </label>
          <textarea
            rows={5}
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="input !min-h-[130px] font-mono text-[13px]"
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-3 items-end">
          <div className="flex-1 w-full">
            <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1.5">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter secret password"
              className="input"
            />
          </div>
          <button
            type="button"
            disabled={cryptoBusy}
            onClick={runCrypto}
            className="btn-primary shrink-0 w-full sm:w-auto"
          >
            {cryptoBusy ? "Working..." : isEncrypt ? "Encrypt (AES-256)" : "Decrypt"}
          </button>
        </div>

        {cryptoOutput && (
          <div className="p-4 rounded-xs bg-bg-warm border-2 border-border-strong space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-bold uppercase text-text-secondary">
                {isEncrypt ? "Encrypted Base64 Output" : "Decrypted Message"}
              </span>
              <button
                type="button"
                onClick={() => copyStr(cryptoOutput, "crypto")}
                className="btn-secondary !min-h-7 px-3 py-0.5 text-[11.5px]"
              >
                {copiedKey === "crypto" ? "Copied ✓" : "Copy"}
              </button>
            </div>
            <pre className="p-3 rounded-xs bg-bg-surface border border-border-strong font-mono text-[12.5px] whitespace-pre-wrap break-all text-text-primary">
              {cryptoOutput}
            </pre>
          </div>
        )}
      </div>
    );
  }

  // ── Unicode Style Generators & Fancy-to-Plain ──
  const singleStyles = useMemo(() => {
    if (kind === "bold-text-generator") {
      return [
        { name: "Bold Serif", value: mapAlphaRange(text, 0x1d400, 0x1d41a, 0x1d7ce) },
        { name: "Bold Sans", value: mapAlphaRange(text, 0x1d5d4, 0x1d5ee, 0x1d7ec) },
      ];
    }
    if (kind === "italic-text-generator") {
      return [
        { name: "Italic Serif", value: mapAlphaRange(text, 0x1d434, 0x1d44e) },
        { name: "Italic Sans", value: mapAlphaRange(text, 0x1d608, 0x1d622) },
      ];
    }
    if (kind === "cursive-text-generator") {
      return [
        { name: "Script / Cursive", value: mapAlphaRange(text, 0x1d49c, 0x1d4b6) },
        { name: "Bold Script", value: mapAlphaRange(text, 0x1d4d0, 0x1d4ea) },
      ];
    }
    if (kind === "strikethrough-text") {
      return [
        { name: "Strikethrough", value: withCombining(text, "\u0336") },
        { name: "Slash Through", value: withCombining(text, "\u0338") },
      ];
    }
    if (kind === "upside-down-text") {
      return [{ name: "Upside Down", value: toUpsideDown(text) }];
    }
    if (kind === "small-caps-text") {
      return [{ name: "Small Caps", value: toSmallCaps(text) }];
    }
    if (kind === "bubble-text") {
      return [
        { name: "Circled (Bubble)", value: mapAlphaRange(text, 0x24b6, 0x24d0) },
        { name: "Squared", value: mapAlphaRange(text.toUpperCase(), 0x1f130, 0x1f130) },
      ];
    }
    if (kind === "fancy-to-plain-text") {
      return [{ name: "Plain ASCII Text", value: fancyToPlain(text) }];
    }
    return buildFancyStyles(text);
  }, [kind, text]);

  return (
    <div className="space-y-4">
      <div>
        <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1.5">
          {kind === "fancy-to-plain-text" ? "Paste Fancy Unicode Text" : "Your Text"}
        </label>
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type something..."
          className="input text-[16px]"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {singleStyles.map((s) => (
          <div
            key={s.name}
            className="p-3.5 rounded-xs bg-bg-warm border-2 border-border-strong flex items-center justify-between gap-3"
          >
            <div className="min-w-0 flex-1">
              <p className="font-mono text-[10.5px] font-bold uppercase text-text-tertiary">
                {s.name}
              </p>
              <p className="text-[16px] text-text-primary truncate mt-0.5">{s.value || "—"}</p>
            </div>
            <button
              type="button"
              onClick={() => copyStr(s.value, s.name)}
              className="btn-secondary !min-h-8 px-3 py-1 text-[11.5px] shrink-0"
            >
              {copiedKey === s.name ? "Copied ✓" : "Copy"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
