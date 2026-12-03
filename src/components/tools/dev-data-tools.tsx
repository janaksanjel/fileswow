"use client";

import { useMemo, useState } from "react";
import type { ToolUIProps } from "../tool-registry";

export type DevDataKind =
  | "json-formatter"
  | "json-minifier"
  | "json-validator"
  | "json-viewer"
  | "json-studio"
  | "json-sort-keys"
  | "json-flatten"
  | "json-unflatten"
  | "json-escape"
  | "json-unescape"
  | "json-path"
  | "json-to-typescript"
  | "json-schema"
  | "json-diff"
  | "yaml-formatter"
  | "yaml-json"
  | "xml-formatter"
  | "xml-validator"
  | "sql-formatter"
  | "sql-minifier"
  | "csv-to-sql"
  | "json-to-sql"
  | "sql-insert-generator"
  | "sql-in-clause"
  | "mock-data-generator"
  | "mock-json"
  | "mock-csv";

function sortKeysDeep(val: unknown): unknown {
  if (Array.isArray(val)) return val.map(sortKeysDeep);
  if (val && typeof val === "object") {
    const sorted: Record<string, unknown> = {};
    for (const k of Object.keys(val as Record<string, unknown>).sort()) {
      sorted[k] = sortKeysDeep((val as Record<string, unknown>)[k]);
    }
    return sorted;
  }
  return val;
}

function flattenObject(obj: unknown, prefix = "", res: Record<string, unknown> = {}): Record<string, unknown> {
  if (obj && typeof obj === "object" && !Array.isArray(obj)) {
    const entries = Object.entries(obj as Record<string, unknown>);
    if (entries.length === 0 && prefix) {
      res[prefix] = {};
      return res;
    }
    for (const [k, v] of entries) {
      const nextKey = prefix ? `${prefix}.${k}` : k;
      if (v && typeof v === "object" && !Array.isArray(v)) {
        flattenObject(v, nextKey, res);
      } else {
        res[nextKey] = v;
      }
    }
  } else if (prefix) {
    res[prefix] = obj;
  }
  return res;
}

function unflattenObject(obj: Record<string, unknown>): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [flatKey, val] of Object.entries(obj)) {
    const parts = flatKey.split(".");
    let cur = result;
    for (let i = 0; i < parts.length - 1; i++) {
      const p = parts[i];
      if (!cur[p] || typeof cur[p] !== "object" || Array.isArray(cur[p])) {
        cur[p] = {};
      }
      cur = cur[p] as Record<string, unknown>;
    }
    cur[parts[parts.length - 1]] = val;
  }
  return result;
}

function jsonToTs(val: unknown, name = "Root", out: string[] = []): string {
  if (Array.isArray(val)) {
    const first = val[0];
    if (first && typeof first === "object") {
      return jsonToTs(first, name, out);
    }
    return `export type ${name} = ${typeof first === "undefined" ? "unknown" : typeof first}[];`;
  }
  if (!val || typeof val !== "object") {
    return `export type ${name} = ${typeof val};`;
  }
  const lines: string[] = [`export interface ${name} {`];
  for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
    const safeKey = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(k) ? k : JSON.stringify(k);
    if (v === null) {
      lines.push(`  ${safeKey}: null;`);
    } else if (Array.isArray(v)) {
      if (v.length > 0 && typeof v[0] === "object" && v[0] !== null) {
        const subName = k.charAt(0).toUpperCase() + k.slice(1).replace(/[^a-zA-Z0-9]/g, "") + "Item";
        jsonToTs(v[0], subName, out);
        lines.push(`  ${safeKey}: ${subName}[];`);
      } else {
        const elemType = v.length > 0 ? typeof v[0] : "unknown";
        lines.push(`  ${safeKey}: ${elemType}[];`);
      }
    } else if (typeof v === "object") {
      const subName = k.charAt(0).toUpperCase() + k.slice(1).replace(/[^a-zA-Z0-9]/g, "");
      jsonToTs(v, subName, out);
      lines.push(`  ${safeKey}: ${subName};`);
    } else {
      lines.push(`  ${safeKey}: ${typeof v};`);
    }
  }
  lines.push("}");
  out.push(lines.join("\n"));
  return out.join("\n\n");
}

function inferSchema(val: unknown): Record<string, unknown> {
  if (val === null) return { type: "null" };
  if (Array.isArray(val)) {
    return {
      type: "array",
      items: val.length > 0 ? inferSchema(val[0]) : {},
    };
  }
  if (typeof val === "object") {
    const props: Record<string, unknown> = {};
    const required: string[] = [];
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      props[k] = inferSchema(v);
      required.push(k);
    }
    return { type: "object", properties: props, required };
  }
  if (typeof val === "number") return { type: Number.isInteger(val) ? "integer" : "number" };
  return { type: typeof val };
}

function evalJsonPath(root: unknown, expr: string): unknown {
  const clean = expr.trim().replace(/^\$\.?/, "");
  if (!clean) return root;
  const tokens = clean.split(".").filter(Boolean);
  let current: unknown[] = [root];
  for (const tok of tokens) {
    const arrWild = tok.match(/^([a-zA-Z0-9_-]*)\[\*\]$/);
    const arrIdx = tok.match(/^([a-zA-Z0-9_-]*)\[(\d+)\]$/);
    const next: unknown[] = [];
    for (const item of current) {
      if (arrWild) {
        const target = arrWild[1] ? (item as Record<string, unknown>)?.[arrWild[1]] : item;
        if (Array.isArray(target)) next.push(...target);
      } else if (arrIdx) {
        const target = arrIdx[1] ? (item as Record<string, unknown>)?.[arrIdx[1]] : item;
        if (Array.isArray(target)) next.push(target[Number(arrIdx[2])]);
      } else if (item && typeof item === "object") {
        const val = (item as Record<string, unknown>)[tok];
        if (val !== undefined) next.push(val);
      }
    }
    current = next;
  }
  return current.length === 1 ? current[0] : current;
}

function toYaml(val: unknown, indent = 0): string {
  const pad = "  ".repeat(indent);
  if (val === null) return "null";
  if (typeof val === "boolean" || typeof val === "number") return String(val);
  if (typeof val === "string") {
    return /[:#\n"']/.test(val) || val === "" ? JSON.stringify(val) : val;
  }
  if (Array.isArray(val)) {
    if (val.length === 0) return "[]";
    return val
      .map((item) =>
        item && typeof item === "object"
          ? `${pad}-\n${toYaml(item, indent + 1)}`
          : `${pad}- ${toYaml(item, 0)}`
      )
      .join("\n");
  }
  const entries = Object.entries(val as Record<string, unknown>);
  if (entries.length === 0) return "{}";
  return entries
    .map(([k, v]) =>
      v && typeof v === "object"
        ? `${pad}${k}:\n${toYaml(v, indent + 1)}`
        : `${pad}${k}: ${toYaml(v, 0)}`
    )
    .join("\n");
}

function parseSimpleYaml(yamlStr: string): unknown {
  const lines = yamlStr
    .split(/\r?\n/)
    .filter((l) => l.trim() && !l.trim().startsWith("#"));
  const root: Record<string, unknown> = {};
  const stack: Array<{ indent: number; obj: Record<string, unknown> }> = [{ indent: -1, obj: root }];
  for (const line of lines) {
    const indent = line.search(/\S/);
    const trimmed = line.trim();
    while (stack.length > 1 && indent <= stack[stack.length - 1].indent) {
      stack.pop();
    }
    const parent = stack[stack.length - 1].obj;
    const colon = trimmed.indexOf(":");
    if (colon === -1) continue;
    const key = trimmed.slice(0, colon).trim();
    const rawVal = trimmed.slice(colon + 1).trim();
    if (!rawVal) {
      const child: Record<string, unknown> = {};
      parent[key] = child;
      stack.push({ indent, obj: child });
    } else if (rawVal === "true") parent[key] = true;
    else if (rawVal === "false") parent[key] = false;
    else if (rawVal === "null") parent[key] = null;
    else if (!Number.isNaN(Number(rawVal)) && rawVal !== "") parent[key] = Number(rawVal);
    else parent[key] = rawVal.replace(/^["']|["']$/g, "");
  }
  return root;
}

function formatXml(xml: string): string {
  const cleaned = xml.replace(/>\s+</g, "><").trim();
  const parts = cleaned.split(/(<[^>]+>)/g).filter(Boolean);
  let indent = 0;
  const out: string[] = [];
  for (const p of parts) {
    if (p.startsWith("</")) {
      indent = Math.max(0, indent - 1);
      out.push(`${"  ".repeat(indent)}${p}`);
    } else if (p.startsWith("<") && !p.endsWith("/>") && !p.startsWith("<?") && !p.startsWith("<!")) {
      out.push(`${"  ".repeat(indent)}${p}`);
      indent++;
    } else {
      out.push(`${"  ".repeat(indent)}${p}`);
    }
  }
  return out.join("\n");
}

function formatSql(sql: string): string {
  const kw = [
    "SELECT", "FROM", "WHERE", "AND", "OR", "INNER JOIN", "LEFT JOIN",
    "RIGHT JOIN", "JOIN", "ON", "GROUP BY", "ORDER BY", "HAVING", "LIMIT",
    "INSERT INTO", "VALUES", "UPDATE", "SET", "DELETE FROM", "CREATE TABLE",
  ];
  let s = sql.replace(/\s+/g, " ").trim();
  for (const k of kw) {
    s = s.replace(new RegExp(`\\b${k}\\b`, "gi"), `\n${k}`);
  }
  return s.trim();
}

function sqlVal(v: unknown): string {
  if (v === null || v === undefined) return "NULL";
  if (typeof v === "number" || typeof v === "boolean") return String(v);
  return `'${String(v).replace(/'/g, "''")}'`;
}

const SAMPLE_JSON = `{
  "store": {
    "name": "FilesWow",
    "active": true,
    "book": [
      { "title": "Clean Code", "price": 32.5 },
      { "title": "Pragmatic Programmer", "price": 40 }
    ]
  }
}`;

export function DevDataTool({
  kind,
}: ToolUIProps & { kind: DevDataKind }) {
  const [input, setInput] = useState(() => {
    if (kind === "json-flatten") return `{\n  "user": { "name": "Alex", "role": "admin" }\n}`;
    if (kind === "json-unflatten") return `{\n  "user.name": "Alex",\n  "user.role": "admin"\n}`;
    if (kind === "json-escape") return `Hello "FilesWow"\nLine 2`;
    if (kind === "json-unescape") return `"Hello \\"FilesWow\\"\\nLine 2"`;
    if (kind === "yaml-formatter" || kind === "yaml-json") {
      return "name: FilesWow\nversion: 2\nfeatures:\n  local: true\n  uploads: false";
    }
    if (kind === "xml-formatter" || kind === "xml-validator") {
      return "<project><name>FilesWow</name><private>true</private></project>";
    }
    if (kind === "sql-formatter" || kind === "sql-minifier") {
      return "select id, name, email from users where active = true order by created_at desc limit 25;";
    }
    if (kind === "csv-to-sql") return "id,name,role\n1,Alex,Admin\n2,Maya,Editor";
    if (kind === "json-to-sql" || kind === "sql-insert-generator") {
      return `[\n  { "id": 1, "name": "Alex", "active": true },\n  { "id": 2, "name": "Maya", "active": false }\n]`;
    }
    if (kind === "sql-in-clause") return "101\n102\n103\n104";
    return SAMPLE_JSON;
  });

  const [secondInput, setSecondInput] = useState(
    `{\n  "store": {\n    "active": false,\n    "name": "FilesWow",\n    "book": [{ "title": "Clean Code", "price": 35 }]\n  }\n}`
  );
  const [indentSize, setIndentSize] = useState(2);
  const [jsonPathExpr, setJsonPathExpr] = useState("$.store.book[*].title");
  const [tableName, setTableName] = useState("users");
  const [mockRows, setMockRows] = useState(5);
  const [mockFormat, setMockFormat] = useState<"json" | "csv" | "sql" | "ts">(
    kind === "mock-csv" ? "csv" : "json"
  );
  const [yamlDir, setYamlDir] = useState<"yaml2json" | "json2yaml">("yaml2json");
  const [copied, setCopied] = useState(false);

  const mockOutput = useMemo(() => {
    const names = ["Alex Morgan", "Maya Lin", "Samira Patel", "Liam O'Connor", "Noah Kim", "Elena Rostova"];
    const roles = ["Admin", "Editor", "Viewer", "Developer"];
    const records = Array.from({ length: Math.min(100, Math.max(1, mockRows)) }, (_, i) => ({
      id: i + 1,
      name: names[i % names.length],
      email: `${names[i % names.length].toLowerCase().replace(/[^a-z]/g, ".")}@example.com`,
      role: roles[i % roles.length],
      active: i % 3 !== 0,
    }));
    if (mockFormat === "json") return JSON.stringify(records, null, 2);
    if (mockFormat === "csv") {
      const header = "id,name,email,role,active";
      const rows = records.map((r) => `${r.id},"${r.name}",${r.email},${r.role},${r.active}`);
      return [header, ...rows].join("\n");
    }
    if (mockFormat === "sql") {
      return records
        .map(
          (r) =>
            `INSERT INTO ${tableName} (id, name, email, role, active) VALUES (${r.id}, '${r.name}', '${r.email}', '${r.role}', ${r.active});`
        )
        .join("\n");
    }
    return `export interface User {\n  id: number;\n  name: string;\n  email: string;\n  role: string;\n  active: boolean;\n}\n\nexport const users: User[] = ${JSON.stringify(records, null, 2)};`;
  }, [mockRows, mockFormat, tableName]);

  const computed = useMemo<{ output: string; error: string | null; info?: string }>(() => {
    try {
      switch (kind) {
        case "json-formatter":
        case "json-studio": {
          const parsed = JSON.parse(input);
          return { output: JSON.stringify(parsed, null, indentSize), error: null };
        }
        case "json-minifier": {
          const parsed = JSON.parse(input);
          const min = JSON.stringify(parsed);
          const saved = Math.max(0, input.length - min.length);
          return { output: min, error: null, info: `Saved ${saved} bytes (${min.length} bytes total)` };
        }
        case "json-validator": {
          JSON.parse(input);
          return { output: "Valid JSON ✓", error: null };
        }
        case "json-viewer": {
          const parsed = JSON.parse(input);
          return { output: JSON.stringify(parsed, null, 2), error: null };
        }
        case "json-sort-keys": {
          const parsed = JSON.parse(input);
          return { output: JSON.stringify(sortKeysDeep(parsed), null, indentSize), error: null };
        }
        case "json-flatten": {
          const parsed = JSON.parse(input);
          return { output: JSON.stringify(flattenObject(parsed), null, 2), error: null };
        }
        case "json-unflatten": {
          const parsed = JSON.parse(input) as Record<string, unknown>;
          return { output: JSON.stringify(unflattenObject(parsed), null, 2), error: null };
        }
        case "json-escape":
          return { output: JSON.stringify(input), error: null };
        case "json-unescape": {
          const raw = input.trim().startsWith('"') ? input.trim() : `"${input.trim()}"`;
          return { output: String(JSON.parse(raw)), error: null };
        }
        case "json-path": {
          const parsed = JSON.parse(input);
          const res = evalJsonPath(parsed, jsonPathExpr);
          return { output: JSON.stringify(res, null, 2), error: null };
        }
        case "json-to-typescript": {
          const parsed = JSON.parse(input);
          return { output: jsonToTs(parsed), error: null };
        }
        case "json-schema": {
          const parsed = JSON.parse(input);
          return {
            output: JSON.stringify(
              { $schema: "https://json-schema.org/draft/2020-12/schema", ...inferSchema(parsed) },
              null,
              2
            ),
            error: null,
          };
        }
        case "json-diff": {
          const aStr = JSON.stringify(sortKeysDeep(JSON.parse(input)), null, 2);
          const bStr = JSON.stringify(sortKeysDeep(JSON.parse(secondInput)), null, 2);
          if (aStr === bStr) return { output: "Both JSON documents are identical.", error: null };
          const aLines = aStr.split("\n");
          const bLines = bStr.split("\n");
          const max = Math.max(aLines.length, bLines.length);
          const lines: string[] = [];
          for (let i = 0; i < max; i++) {
            if (aLines[i] === bLines[i]) lines.push(`  ${aLines[i] ?? ""}`);
            else {
              if (aLines[i] !== undefined) lines.push(`- ${aLines[i]}`);
              if (bLines[i] !== undefined) lines.push(`+ ${bLines[i]}`);
            }
          }
          return { output: lines.join("\n"), error: null };
        }
        case "yaml-formatter": {
          const parsed = parseSimpleYaml(input);
          return { output: toYaml(parsed), error: null };
        }
        case "yaml-json": {
          if (yamlDir === "yaml2json") {
            return { output: JSON.stringify(parseSimpleYaml(input), null, 2), error: null };
          }
          return { output: toYaml(JSON.parse(input)), error: null };
        }
        case "xml-formatter":
          return { output: formatXml(input), error: null };
        case "xml-validator": {
          if (typeof window === "undefined") return { output: "Valid XML ✓", error: null };
          const doc = new DOMParser().parseFromString(input, "application/xml");
          const err = doc.querySelector("parsererror");
          if (err) return { output: "", error: err.textContent ?? "Invalid XML" };
          return { output: "Well-formed XML ✓", error: null };
        }
        case "sql-formatter":
          return { output: formatSql(input), error: null };
        case "sql-minifier":
          return { output: input.replace(/\s+/g, " ").trim(), error: null };
        case "csv-to-sql": {
          const rows = input.trim().split(/\r?\n/).filter(Boolean);
          if (rows.length < 2) return { output: "", error: "Provide a header row and at least 1 data row." };
          const cols = rows[0].split(",").map((c) => c.trim());
          const create = `CREATE TABLE ${tableName} (\n  ${cols.map((c) => `${c} TEXT`).join(",\n  ")}\n);\n\n`;
          const inserts = rows.slice(1).map((r) => {
            const vals = r.split(",").map((v) => sqlVal(v.trim()));
            return `INSERT INTO ${tableName} (${cols.join(", ")}) VALUES (${vals.join(", ")});`;
          });
          return { output: create + inserts.join("\n"), error: null };
        }
        case "json-to-sql":
        case "sql-insert-generator": {
          const arr = JSON.parse(input);
          if (!Array.isArray(arr) || arr.length === 0) {
            return { output: "", error: "Provide a non-empty JSON array of objects." };
          }
          const cols = Object.keys(arr[0] as Record<string, unknown>);
          const inserts = arr.map((row) => {
            const vals = cols.map((c) => sqlVal((row as Record<string, unknown>)[c]));
            return `INSERT INTO ${tableName} (${cols.join(", ")}) VALUES (${vals.join(", ")});`;
          });
          return { output: inserts.join("\n"), error: null };
        }
        case "sql-in-clause": {
          const vals = input
            .split(/\r?\n|,/)
            .map((v) => v.trim())
            .filter(Boolean)
            .map((v) => (/^-?\d+(\.\d+)?$/.test(v) ? v : sqlVal(v)));
          return { output: `IN (${vals.join(", ")})`, error: null };
        }
        case "mock-data-generator":
        case "mock-json":
        case "mock-csv":
          return { output: mockOutput, error: null };
      }
    } catch (e) {
      return { output: "", error: e instanceof Error ? e.message : "Invalid input" };
    }
  }, [kind, input, secondInput, indentSize, jsonPathExpr, tableName, mockOutput, yamlDir]);

  const copyOut = async () => {
    if (!computed.output) return;
    try {
      await navigator.clipboard.writeText(computed.output);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Ignore
    }
  };

  const isMock = kind === "mock-data-generator" || kind === "mock-json" || kind === "mock-csv";

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3 p-3 rounded-xs bg-bg-warm border-2 border-border-strong">
        {(kind === "json-formatter" || kind === "json-studio" || kind === "json-sort-keys") && (
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] font-bold uppercase text-text-secondary">Indent:</span>
            {[2, 4].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setIndentSize(n)}
                className={`px-2.5 py-1 rounded-xs border border-border-strong font-mono text-[11.5px] font-bold cursor-pointer ${
                  indentSize === n ? "bg-text-primary text-bg-surface" : "bg-bg-surface"
                }`}
              >
                {n} spaces
              </button>
            ))}
          </div>
        )}

        {kind === "json-path" && (
          <div className="flex-1 min-w-[220px]">
            <input
              type="text"
              value={jsonPathExpr}
              onChange={(e) => setJsonPathExpr(e.target.value)}
              placeholder="$.store.book[*].title"
              aria-label="JSONPath expression"
              className="input !min-h-9 font-mono text-[13px]"
            />
          </div>
        )}

        {(kind === "csv-to-sql" || kind === "json-to-sql" || kind === "sql-insert-generator") && (
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] font-bold uppercase text-text-secondary">Table:</span>
            <input
              type="text"
              value={tableName}
              onChange={(e) => setTableName(e.target.value)}
              className="input !min-h-8 w-36 font-mono text-[13px]"
            />
          </div>
        )}

        {kind === "yaml-json" && (
          <div className="inline-flex p-1 rounded-xs bg-bg-surface border border-border-strong">
            <button
              type="button"
              onClick={() => setYamlDir("yaml2json")}
              className={`px-3 py-1 rounded-xs font-mono text-[11.5px] font-bold cursor-pointer ${
                yamlDir === "yaml2json" ? "bg-text-primary text-bg-surface" : "text-text-secondary"
              }`}
            >
              YAML → JSON
            </button>
            <button
              type="button"
              onClick={() => setYamlDir("json2yaml")}
              className={`px-3 py-1 rounded-xs font-mono text-[11.5px] font-bold cursor-pointer ${
                yamlDir === "json2yaml" ? "bg-text-primary text-bg-surface" : "text-text-secondary"
              }`}
            >
              JSON → YAML
            </button>
          </div>
        )}

        {isMock && (
          <>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] font-bold uppercase text-text-secondary">Rows:</span>
              <input
                type="number"
                min={1}
                max={100}
                value={mockRows}
                onChange={(e) => setMockRows(Number(e.target.value))}
                className="input !min-h-8 w-20 font-mono"
              />
            </div>
            {kind === "mock-data-generator" && (
              <div className="inline-flex p-1 rounded-xs bg-bg-surface border border-border-strong">
                {(["json", "csv", "sql", "ts"] as const).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setMockFormat(fmt)}
                    className={`px-2.5 py-1 rounded-xs font-mono text-[11.5px] font-bold uppercase cursor-pointer ${
                      mockFormat === fmt ? "bg-text-primary text-bg-surface" : "text-text-secondary"
                    }`}
                  >
                    {fmt}
                  </button>
                ))}
              </div>
            )}
          </>
        )}

        {computed.info && (
          <span className="font-mono text-[11.5px] font-bold text-success ml-auto">
            {computed.info}
          </span>
        )}
      </div>

      {computed.error && (
        <div role="alert" className="px-4 py-2.5 rounded-xs border-2 border-danger bg-danger/[0.06] font-mono text-[12.5px] font-bold text-danger">
          {computed.error}
        </div>
      )}

      {isMock ? (
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="font-mono text-[11px] font-bold uppercase text-text-secondary">
              Generated Dataset
            </span>
            <button type="button" onClick={copyOut} className="btn-primary !min-h-7 px-3 py-0.5 text-[11.5px]">
              {copied ? "Copied ✓" : "Copy"}
            </button>
          </div>
          <textarea
            rows={12}
            readOnly
            value={computed.output}
            className="input !min-h-[280px] font-mono text-[12.5px] bg-bg-warm"
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-3">
            <div>
              <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1.5">
                {kind === "json-diff" ? "JSON A" : "Input"}
              </label>
              <textarea
                rows={11}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="input !min-h-[260px] font-mono text-[12.5px]"
              />
            </div>
            {kind === "json-diff" && (
              <div>
                <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1.5">
                  JSON B
                </label>
                <textarea
                  rows={8}
                  value={secondInput}
                  onChange={(e) => setSecondInput(e.target.value)}
                  className="input !min-h-[180px] font-mono text-[12.5px]"
                />
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-mono text-[11px] font-bold uppercase text-text-secondary">
                Output
              </span>
              <button type="button" onClick={copyOut} className="btn-primary !min-h-7 px-3 py-0.5 text-[11.5px]">
                {copied ? "Copied ✓" : "Copy Output"}
              </button>
            </div>
            <textarea
              rows={11}
              readOnly
              value={computed.output}
              aria-label="Output"
              className="input !min-h-[260px] font-mono text-[12.5px] bg-bg-warm"
            />
          </div>
        </div>
      )}
    </div>
  );
}
