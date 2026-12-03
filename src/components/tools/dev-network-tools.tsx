"use client";

import { useMemo, useState } from "react";
import type { ToolUIProps } from "../tool-registry";

export type DevNetworkKind =
  | "http-client"
  | "curl-converter"
  | "curl-generator"
  | "fetch-generator"
  | "axios-generator"
  | "httpie-generator"
  | "http-status"
  | "http-headers-reference"
  | "url-parser"
  | "url-cleaner"
  | "utm-cleaner"
  | "query-string-builder"
  | "query-string-parser"
  | "subnet-calculator"
  | "cidr-splitter"
  | "ip-range-to-cidr"
  | "ipv6-calculator"
  | "ip-converter";

const HTTP_STATUSES: Array<[number, string, string]> = [
  [200, "OK", "Standard response for successful HTTP requests."],
  [201, "Created", "Request succeeded and a new resource was created."],
  [204, "No Content", "Succeeded, no response body returned (common for DELETE)."],
  [301, "Moved Permanently", "Resource permanently moved to a new URL."],
  [302, "Found", "Temporary redirect to another URL."],
  [304, "Not Modified", "Cached version is still valid."],
  [400, "Bad Request", "Malformed syntax or invalid parameters."],
  [401, "Unauthorized", "Authentication is required or failed."],
  [403, "Forbidden", "Authenticated, but lacking permission."],
  [404, "Not Found", "Requested resource could not be found."],
  [409, "Conflict", "Request conflicts with current resource state."],
  [422, "Unprocessable Entity", "Semantic validation errors in request body."],
  [429, "Too Many Requests", "Rate limit exceeded."],
  [500, "Internal Server Error", "Unexpected server error."],
  [502, "Bad Gateway", "Invalid response from upstream server."],
  [503, "Service Unavailable", "Server is overloaded or under maintenance."],
  [504, "Gateway Timeout", "Upstream server timed out."],
];

const HTTP_HEADERS: Array<[string, string, string]> = [
  ["Accept", "Request", "Media types acceptable for the response (e.g. application/json)."],
  ["Authorization", "Request", "Credentials such as Bearer <token> or Basic <base64>."],
  ["Cache-Control", "Both", "Directives for caching mechanisms in browsers and CDNs."],
  ["Content-Type", "Both", "Media type of the body (e.g. application/json; charset=utf-8)."],
  ["Cookie", "Request", "Stored HTTP cookies previously sent by the server."],
  ["Set-Cookie", "Response", "Send a cookie from the server to the user agent."],
  ["CORS: Access-Control-Allow-Origin", "Response", "Specifies which origins may access the resource."],
  ["ETag", "Response", "Identifier for a specific version of a resource for caching."],
  ["User-Agent", "Request", "Client application, OS, and browser identifier string."],
  ["X-Forwarded-For", "Request", "Originating IP address of a client connecting through a proxy."],
];

function ipToInt(ip: string): number | null {
  const parts = ip.trim().split(".");
  if (parts.length !== 4) return null;
  let num = 0;
  for (const p of parts) {
    if (!/^\d+$/.test(p)) return null;
    const n = Number(p);
    if (n < 0 || n > 255) return null;
    num = (num << 8) | n;
  }
  return num >>> 0;
}

function intToIp(num: number): string {
  return [(num >>> 24) & 255, (num >>> 16) & 255, (num >>> 8) & 255, num & 255].join(".");
}

function expandIpv6(ip: string): string {
  const [left, right] = ip.split("::");
  const lParts = left ? left.split(":").filter(Boolean) : [];
  const rParts = right !== undefined ? right.split(":").filter(Boolean) : [];
  const missing = 8 - (lParts.length + rParts.length);
  const full = [...lParts, ...Array(Math.max(0, missing)).fill("0"), ...rParts];
  return full.slice(0, 8).map((g) => g.padStart(4, "0")).join(":");
}

export function DevNetworkTool({
  kind,
}: ToolUIProps & { kind: DevNetworkKind }) {
  const [method, setMethod] = useState("GET");
  const [urlInput, setUrlInput] = useState(
    "https://jsonplaceholder.typicode.com/todos/1?utm_source=demo&fbclid=123&page=2"
  );
  const [reqHeaders, setReqHeaders] = useState("Content-Type: application/json");
  const [reqBody, setReqBody] = useState('{\n  "title": "FilesWow"\n}');
  const [httpRes, setHttpRes] = useState<{ status: string; body: string } | null>(null);
  const [httpBusy, setHttpBusy] = useState(false);

  const [curlInput, setCurlInput] = useState(
    `curl -X POST "https://api.example.com/v1/items" -H "Content-Type: application/json" -H "Authorization: Bearer token123" -d '{"name":"FilesWow"}'`
  );
  const [curlTarget, setCurlTarget] = useState<"fetch" | "axios" | "python" | "go" | "php">("fetch");
  const [filterQ, setFilterQ] = useState("");
  const [qsRows, setQsRows] = useState<Array<{ k: string; v: string }>>([
    { k: "q", v: "fileswow" },
    { k: "page", v: "1" },
  ]);

  // IP / Subnet
  const [cidrInput, setCidrInput] = useState("192.168.1.0/24");
  const [splitPrefix, setSplitPrefix] = useState(26);
  const [ipStart, setIpStart] = useState("192.168.1.0");
  const [ipEnd, setIpEnd] = useState("192.168.1.255");
  const [ipv6Input, setIpv6Input] = useState("2001:db8::1");
  const [copied, setCopied] = useState(false);

  const copyVal = async (val: string) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Ignore
    }
  };

  // HTTP Client
  if (kind === "http-client") {
    const sendReq = async () => {
      setHttpBusy(true);
      setHttpRes(null);
      try {
        const hdrs: Record<string, string> = {};
        for (const line of reqHeaders.split(/\r?\n/)) {
          const idx = line.indexOf(":");
          if (idx > 0) hdrs[line.slice(0, idx).trim()] = line.slice(idx + 1).trim();
        }
        const res = await fetch(urlInput, {
          method,
          headers: hdrs,
          body: method !== "GET" && method !== "HEAD" ? reqBody : undefined,
        });
        const text = await res.text();
        setHttpRes({ status: `${res.status} ${res.statusText}`, body: text });
      } catch (e) {
        setHttpRes({
          status: "NETWORK / CORS ERROR",
          body: e instanceof Error ? e.message : "Request blocked by CORS or network error.",
        });
      } finally {
        setHttpBusy(false);
      }
    };

    return (
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-2.5">
          <select value={method} onChange={(e) => setMethod(e.target.value)} className="input sm:w-32 font-mono font-bold">
            {["GET", "POST", "PUT", "PATCH", "DELETE"].map((m) => <option key={m}>{m}</option>)}
          </select>
          <input type="url" value={urlInput} onChange={(e) => setUrlInput(e.target.value)} className="input flex-1 font-mono text-[13px]" />
          <button type="button" disabled={httpBusy} onClick={sendReq} className="btn-primary shrink-0">
            {httpBusy ? "Sending..." : "Send"}
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1">Headers (Key: Value)</label>
            <textarea rows={3} value={reqHeaders} onChange={(e) => setReqHeaders(e.target.value)} className="input font-mono text-[12.5px]" />
          </div>
          {method !== "GET" && (
            <div>
              <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1">Body</label>
              <textarea rows={3} value={reqBody} onChange={(e) => setReqBody(e.target.value)} className="input font-mono text-[12.5px]" />
            </div>
          )}
        </div>
        {httpRes && (
          <div className="p-4 rounded-xs bg-bg-warm border-2 border-border-strong space-y-2">
            <span className="font-mono text-[12px] font-bold text-accent">{httpRes.status}</span>
            <pre className="p-3 rounded-xs bg-bg-surface border border-border-strong font-mono text-[12px] overflow-x-auto max-h-72">
              {httpRes.body}
            </pre>
          </div>
        )}
      </div>
    );
  }

  // cURL / fetch / Axios / HTTPie
  if (kind === "curl-converter" || kind === "curl-generator" || kind === "fetch-generator" || kind === "axios-generator" || kind === "httpie-generator") {
    const generated = useMemo(() => {
      if (kind === "curl-converter") {
        const uMatch = curlInput.match(/https?:\/\/[^\s"']+/);
        const url = uMatch ? uMatch[0] : "https://api.example.com";
        const mMatch = curlInput.match(/-X\s+(\w+)/i);
        const m = mMatch ? mMatch[1].toUpperCase() : curlInput.includes(" -d ") ? "POST" : "GET";
        if (curlTarget === "fetch") return `const res = await fetch("${url}", {\n  method: "${m}"\n});\nconst data = await res.json();`;
        if (curlTarget === "axios") return `import axios from "axios";\nconst { data } = await axios({ method: "${m}", url: "${url}" });`;
        if (curlTarget === "python") return `import requests\nres = requests.request("${m}", "${url}")\nprint(res.json())`;
        if (curlTarget === "go") return `req, _ := http.NewRequest("${m}", "${url}", nil)\nresp, _ := http.DefaultClient.Do(req)`;
        return `<?php\n$ch = curl_init("${url}");\ncurl_setopt($ch, CURLOPT_CUSTOMREQUEST, "${m}");\n$res = curl_exec($ch);`;
      }
      if (kind === "curl-generator") {
        return `curl -X ${method} "${urlInput}"${method !== "GET" ? ` \\\n  -H "Content-Type: application/json" \\\n  -d '${reqBody.replace(/\n/g, "")}'` : ""}`;
      }
      if (kind === "fetch-generator") {
        return `const res = await fetch("${urlInput}", {\n  method: "${method}"${method !== "GET" ? `,\n  headers: { "Content-Type": "application/json" },\n  body: JSON.stringify(${reqBody})` : ""}\n});\nconst data = await res.json();`;
      }
      if (kind === "axios-generator") {
        return `const { data } = await axios({\n  method: "${method}",\n  url: "${urlInput}"${method !== "GET" ? `,\n  data: ${reqBody}` : ""}\n});`;
      }
      return `http ${method} "${urlInput}"`;
    }, [kind, curlInput, curlTarget, method, urlInput, reqBody]);

    return (
      <div className="space-y-4">
        {kind === "curl-converter" ? (
          <>
            <div className="inline-flex flex-wrap p-1 rounded-xs bg-bg-warm border-2 border-border-strong">
              {(["fetch", "axios", "python", "go", "php"] as const).map((t) => (
                <button key={t} type="button" onClick={() => setCurlTarget(t)} className={`px-3 py-1 rounded-xs font-mono text-[11.5px] font-bold uppercase cursor-pointer ${curlTarget === t ? "bg-text-primary text-bg-surface" : "text-text-secondary"}`}>
                  {t}
                </button>
              ))}
            </div>
            <textarea rows={4} value={curlInput} onChange={(e) => setCurlInput(e.target.value)} className="input font-mono text-[12.5px]" />
          </>
        ) : (
          <div className="flex flex-col sm:flex-row gap-2.5">
            <select value={method} onChange={(e) => setMethod(e.target.value)} className="input sm:w-32 font-mono font-bold">
              {["GET", "POST", "PUT", "PATCH", "DELETE"].map((m) => <option key={m}>{m}</option>)}
            </select>
            <input type="url" value={urlInput} onChange={(e) => setUrlInput(e.target.value)} className="input flex-1 font-mono text-[13px]" />
          </div>
        )}
        <div className="p-4 rounded-xs bg-bg-warm border-2 border-border-strong space-y-2">
          <div className="flex justify-between items-center">
            <span className="font-mono text-[11px] font-bold uppercase text-text-secondary">Generated Code</span>
            <button type="button" onClick={() => copyVal(generated)} className="btn-primary !min-h-7 px-3 py-0.5 text-[11.5px]">
              {copied ? "Copied ✓" : "Copy"}
            </button>
          </div>
          <pre className="p-3 rounded-xs bg-bg-surface border border-border-strong font-mono text-[12.5px] overflow-x-auto">{generated}</pre>
        </div>
      </div>
    );
  }

  // Reference tables
  if (kind === "http-status" || kind === "http-headers-reference") {
    const q = filterQ.trim().toLowerCase();
    const rows =
      kind === "http-status"
        ? HTTP_STATUSES.filter(([c, t, d]) => !q || String(c).includes(q) || t.toLowerCase().includes(q) || d.toLowerCase().includes(q))
        : HTTP_HEADERS.filter(([n, d1, d2]) => !q || n.toLowerCase().includes(q) || d1.toLowerCase().includes(q) || d2.toLowerCase().includes(q));
    return (
      <div className="space-y-4">
        <input type="search" value={filterQ} onChange={(e) => setFilterQ(e.target.value)} placeholder="Filter by code, name or description..." className="input" />
        <div className="rounded-xs border-2 border-border-strong divide-y divide-border-strong bg-bg-surface">
          {rows.map((r) => (
            <div key={String(r[0])} className="p-3.5 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
              <span className="font-mono text-[13px] font-bold text-accent shrink-0 sm:w-44">{r[0]}</span>
              <span className="font-bold text-[13.5px] text-text-primary shrink-0 sm:w-44">{r[1]}</span>
              <span className="text-[13px] text-text-secondary">{r[2]}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // URL Tools
  if (kind === "url-parser" || kind === "url-cleaner" || kind === "utm-cleaner" || kind === "query-string-parser") {
    let parsedInfo: { clean: string; parts: Array<[string, string]> } = { clean: "", parts: [] };
    try {
      const u = new URL(urlInput);
      const cleaned = new URL(urlInput);
      for (const k of Array.from(cleaned.searchParams.keys())) {
        if (kind === "utm-cleaner" && k.toLowerCase().startsWith("utm_")) cleaned.searchParams.delete(k);
        if (kind === "url-cleaner" && /^(utm_|fbclid|gclid|mc_cid|mc_eid|ref)/i.test(k)) cleaned.searchParams.delete(k);
      }
      const parts: Array<[string, string]> =
        kind === "query-string-parser"
          ? Array.from(u.searchParams.entries())
          : [
              ["Protocol", u.protocol],
              ["Host", u.hostname],
              ["Port", u.port || "(default)"],
              ["Path", u.pathname],
              ["Query", u.search || "(none)"],
              ["Hash", u.hash || "(none)"],
            ];
      parsedInfo = { clean: cleaned.toString(), parts };
    } catch {
      parsedInfo = { clean: "Invalid URL", parts: [] };
    }

    return (
      <div className="space-y-4">
        <input type="url" value={urlInput} onChange={(e) => setUrlInput(e.target.value)} className="input font-mono text-[13px]" />
        {(kind === "url-cleaner" || kind === "utm-cleaner") ? (
          <div className="p-4 rounded-xs bg-bg-warm border-2 border-border-strong flex items-center justify-between gap-3">
            <span className="font-mono text-[13px] break-all text-text-primary">{parsedInfo.clean}</span>
            <button type="button" onClick={() => copyVal(parsedInfo.clean)} className="btn-primary !min-h-8 px-3 py-1 text-[12px] shrink-0">
              {copied ? "Copied ✓" : "Copy"}
            </button>
          </div>
        ) : (
          <div className="rounded-xs border-2 border-border-strong divide-y divide-border-strong bg-bg-surface">
            {parsedInfo.parts.map(([k, v], i) => (
              <div key={i} className="p-3 flex justify-between gap-4 font-mono text-[12.5px]">
                <span className="font-bold text-text-secondary">{k}</span>
                <span className="text-text-primary break-all">{v}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (kind === "query-string-builder") {
    const qs = new URLSearchParams(qsRows.filter((r) => r.k.trim()).map((r) => [r.k.trim(), r.v])).toString();
    const out = qs ? `?${qs}` : "";
    return (
      <div className="space-y-4">
        <div className="space-y-2">
          {qsRows.map((r, i) => (
            <div key={i} className="grid grid-cols-11 gap-2">
              <input type="text" value={r.k} onChange={(e) => setQsRows((p) => p.map((x, idx) => (idx === i ? { ...x, k: e.target.value } : x)))} placeholder="key" className="input col-span-5 font-mono text-[13px]" />
              <input type="text" value={r.v} onChange={(e) => setQsRows((p) => p.map((x, idx) => (idx === i ? { ...x, v: e.target.value } : x)))} placeholder="value" className="input col-span-5 font-mono text-[13px]" />
              <button type="button" onClick={() => setQsRows((p) => p.filter((_, idx) => idx !== i))} className="btn-secondary col-span-1">×</button>
            </div>
          ))}
          <button type="button" onClick={() => setQsRows((p) => [...p, { k: "", v: "" }])} className="btn-secondary !min-h-8 px-3 py-1 text-[12px]">
            + Add Parameter
          </button>
        </div>
        <div className="p-4 rounded-xs bg-bg-warm border-2 border-border-strong flex items-center justify-between gap-3">
          <code className="font-mono text-[13px] break-all">{out || "(empty)"}</code>
          <button type="button" onClick={() => copyVal(out)} className="btn-primary !min-h-8 px-3 py-1 text-[12px]">{copied ? "Copied ✓" : "Copy"}</button>
        </div>
      </div>
    );
  }

  // IP & Subnet Tools
  if (kind === "ipv6-calculator") {
    const expanded = expandIpv6(ipv6Input);
    return (
      <div className="space-y-4">
        <input type="text" value={ipv6Input} onChange={(e) => setIpv6Input(e.target.value)} className="input font-mono" />
        <div className="p-4 rounded-xs bg-bg-warm border-2 border-border-strong space-y-1">
          <p className="font-mono text-[11px] font-bold uppercase text-text-secondary">Expanded 128-bit Address</p>
          <p className="font-mono text-[16px] font-bold text-accent break-all">{expanded}</p>
        </div>
      </div>
    );
  }

  if (kind === "ip-converter") {
    const num = ipToInt(ipStart);
    return (
      <div className="space-y-4">
        <input type="text" value={ipStart} onChange={(e) => setIpStart(e.target.value)} className="input font-mono" />
        {num === null ? (
          <p className="font-mono text-danger text-sm">Invalid IPv4 address</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              ["Decimal Integer", String(num)],
              ["Hexadecimal", `0x${num.toString(16).toUpperCase().padStart(8, "0")}`],
              ["Binary", num.toString(2).padStart(32, "0")],
              ["IPv4-Mapped IPv6", `::ffff:${ipStart.trim()}`],
            ].map(([l, v]) => (
              <div key={l} className="p-3.5 rounded-xs bg-bg-warm border-2 border-border-strong">
                <p className="font-mono text-[10.5px] font-bold uppercase text-text-secondary">{l}</p>
                <p className="font-mono text-[14px] font-bold text-text-primary mt-0.5 break-all">{v}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (kind === "ip-range-to-cidr") {
    const s = ipToInt(ipStart);
    const e = ipToInt(ipEnd);
    const cidrs: string[] = [];
    if (s !== null && e !== null && s <= e) {
      let cur = s;
      while (cur <= e) {
        let maxSize = 32;
        while (maxSize > 0) {
          const mask = maxSize === 0 ? 0 : (~0 << (32 - (maxSize - 1))) >>> 0;
          if ((cur & mask) !== cur) break;
          maxSize--;
        }
        const rem = e - cur + 1;
        while (Math.pow(2, 32 - maxSize) > rem) maxSize++;
        cidrs.push(`${intToIp(cur)}/${maxSize}`);
        cur += Math.pow(2, 32 - maxSize);
      }
    }
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input type="text" value={ipStart} onChange={(e) => setIpStart(e.target.value)} className="input font-mono" />
          <input type="text" value={ipEnd} onChange={(e) => setIpEnd(e.target.value)} className="input font-mono" />
        </div>
        <pre className="p-4 rounded-xs bg-bg-warm border-2 border-border-strong font-mono text-[13px]">
          {cidrs.length > 0 ? cidrs.join("\n") : "Enter a valid IPv4 start and end range."}
        </pre>
      </div>
    );
  }

  // Subnet / CIDR Calculator & Splitter
  const [cidrIp, prefixStr] = cidrInput.split("/");
  const prefix = Math.min(32, Math.max(0, Number(prefixStr ?? 24)));
  const ipNum = ipToInt(cidrIp ?? "");
  const mask = prefix === 0 ? 0 : (~0 << (32 - prefix)) >>> 0;
  const net = ipNum !== null ? (ipNum & mask) >>> 0 : 0;
  const bcast = ipNum !== null ? (net | ~mask) >>> 0 : 0;
  const totalHosts = Math.pow(2, 32 - prefix);
  const usableHosts = prefix >= 31 ? totalHosts : Math.max(0, totalHosts - 2);

  const splitSubnets: string[] = [];
  if (kind === "cidr-splitter" && ipNum !== null && splitPrefix > prefix && splitPrefix <= 32) {
    const count = Math.min(64, Math.pow(2, splitPrefix - prefix));
    const step = Math.pow(2, 32 - splitPrefix);
    for (let i = 0; i < count; i++) {
      splitSubnets.push(`${intToIp((net + i * step) >>> 0)}/${splitPrefix}`);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <input type="text" value={cidrInput} onChange={(e) => setCidrInput(e.target.value)} className="input flex-1 font-mono" />
        {kind === "cidr-splitter" && (
          <input type="number" min={prefix + 1} max={32} value={splitPrefix} onChange={(e) => setSplitPrefix(Number(e.target.value))} className="input w-28 font-mono" />
        )}
      </div>
      {ipNum === null ? (
        <p className="font-mono text-danger text-sm">Invalid CIDR notation (e.g. 192.168.1.0/24)</p>
      ) : kind === "cidr-splitter" ? (
        <pre className="p-4 rounded-xs bg-bg-warm border-2 border-border-strong font-mono text-[13px] max-h-72 overflow-y-auto">
          {splitSubnets.length > 0 ? splitSubnets.join("\n") : `Choose a target prefix > /${prefix}`}
        </pre>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[
            ["Network Address", `${intToIp(net)}/${prefix}`],
            ["Broadcast", intToIp(bcast)],
            ["Subnet Mask", intToIp(mask)],
            ["First Usable", prefix >= 31 ? intToIp(net) : intToIp((net + 1) >>> 0)],
            ["Last Usable", prefix >= 31 ? intToIp(bcast) : intToIp((bcast - 1) >>> 0)],
            ["Usable Hosts", usableHosts.toLocaleString()],
          ].map(([l, v]) => (
            <div key={l} className="p-3.5 rounded-xs bg-bg-warm border-2 border-border-strong">
              <p className="font-mono text-[10.5px] font-bold uppercase text-text-secondary">{l}</p>
              <p className="font-mono text-[14px] font-bold text-text-primary mt-0.5">{v}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
