#!/usr/bin/env node
// pii-export: run read-only SQL through the project's DBHub MCP server, or redact a CSV,
// without personal data passing through Claude's context.
//
// Source of truth: https://github.com/chaitanya-kw/claude-files
//   claude/skills/project-setup/tools/pii-export/pii-export.mjs
// project-setup copies it into a workspace as scripts/pii-export.mjs. Edit it in the repo,
// not in a workspace: local edits are overwritten on the next project-setup run.
//
// Needs Node 20+, no packages. Works on Windows, macOS and Linux.

import { spawn } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import readline from "node:readline";
import { fileURLToPath } from "node:url";

const VERSION = "1.0.0";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const USAGE = `pii-export ${VERSION}

  node scripts/pii-export.mjs run   --source <id> <query.sql> [more.sql ...] [options]
  node scripts/pii-export.mjs run   --source <id> -e "SELECT ..." --name <job> [options]
  node scripts/pii-export.mjs redact <file.csv> [--out-dir <dir>]
  node scripts/pii-export.mjs check
  node scripts/pii-export.mjs --help

run      Runs each query (read-only, through the project's DBHub launcher) and writes, per result:
           <job>.csv      redacted: personal data replaced by fingerprints. Claude reads this.
           <job>.pii.csv  full values, only when the result held personal data. The user opens
                          this; Claude never does. Same row order as <job>.csv.
         Prints a summary and a preview of redacted rows only.
redact   For a CSV someone sent (e.g. a client's customer list). Renames it to <name>.pii.csv
         if it isn't already, and writes a redacted <name>.csv next to it (or in --out-dir).
         Strict: any column not recognised by name whose values aren't all numbers, dates or
         flags is redacted too. Use --keep for columns that are safe (e.g. order status).
check    Starts DBHub, lists its query tools and runs SELECT 1 on each.

Options:
  --source <id>      DBHub source id; uses tool execute_sql_<id> (or execute_sql with one source)
  --out-dir <dir>    default: exports/<YYYY-MM-DD>-<job>
  --name <job>       job name for -e (default "query")
  --preview <n>      redacted rows to print (default 20, 0 = none)
  --keep <a,b>       columns that are not personal data and must stay readable
  --config <file>    default: scripts/pii-export.config.json (optional file)

Personal data:
  - columns aliased pii_<type>[_label], type one of: ${"email phone name address postcode ssn dob ip text"}
    (e.g. "c.email AS pii_email_billing") are always redacted, as fp_<type>[_label];
  - columns whose names look personal (email, phone, first_name, address, ssn, birth...) are
    redacted as fp_<column>, unless every value is a flag or small number;
  - emails and +<country> phone numbers inside any other value are replaced inline, plus any
    patterns in the config (e.g. national ID formats);
  - columns aliased keep_<name> are never redacted (for things like product names). Only for
    values known not to be personal.
  Free text (names inside notes) can't be detected inline: alias it pii_text or don't select it.
`;

const DEFAULTS = {
  launcher: "scripts/dbhub.mjs",   // started with this Node; must honour the DBHUB_CONFIG env var
  dbhubConfig: "db/dbhub.toml",    // copied with max_rows raised to maxRows for the run
  maxRows: 200000,
  timeoutSeconds: 300,
  exportsDir: "exports",
  columnRules: [],                 // extra [{ "type": "ssn", "pattern": "regex on lowercased column name" }]
  inlinePatterns: [],              // extra [{ "type": "ssn", "regex": "..." }] scrubbed inside any value
  notPii: [],                      // column names (lowercase) never treated as personal data
};

// ---------- small helpers ----------

function die(msg, code = 1) {
  process.stderr.write(`pii-export: ${msg}\n`);
  process.exit(code);
}

function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "-h" || a === "--help") out.help = true;
    else if (a === "-e") out.e = argv[++i];
    else if (a.startsWith("--")) {
      const v = argv[++i];
      if (v === undefined) die(`missing value for ${a}`);
      out[a.slice(2)] = v;
    } else out._.push(a);
  }
  return out;
}

function loadConfig(file) {
  const p = path.resolve(ROOT, file || "scripts/pii-export.config.json");
  let cfg = {};
  if (fs.existsSync(p)) {
    try { cfg = JSON.parse(fs.readFileSync(p, "utf8")); }
    catch (e) { die(`can't parse ${p}: ${e.message}`); }
  } else if (file) die(`config not found: ${p}`);
  const merged = { ...DEFAULTS, ...cfg };
  // "~/.config/dbhub/x.toml" in the config means the user's home folder, on every platform.
  for (const k of ["launcher", "dbhubConfig", "exportsDir"])
    if (typeof merged[k] === "string" && /^~[\/]/.test(merged[k])) merged[k] = path.join(os.homedir(), merged[k].slice(2));
  return merged;
}

const splitList = (s) => (s ? String(s).split(",").map((x) => x.trim()).filter(Boolean) : []);
const today = () => new Date().toISOString().slice(0, 10);
const safeName = (s) => String(s).replace(/[^A-Za-z0-9._-]+/g, "-").replace(/^-+|-+$/g, "") || "query";

// ---------- normalising and fingerprints ----------

const FOLD = { "æ": "ae", "Æ": "ae", "ø": "o", "Ø": "o", "ß": "ss", "ð": "d", "þ": "th", "đ": "d", "ł": "l", "Ł": "l" };
const fold = (v) => v.replace(/[æÆøØßðþđłŁ]/g, (c) => FOLD[c]).normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase();
const words = (v) => fold(v).replace(/[^\p{L}\p{N} ]/gu, " ").split(/\s+/).filter(Boolean).join(" ");

const NORMALISERS = {
  email: (v) => v.trim().toLowerCase(),
  phone: (v) => v.replace(/\D/g, "").replace(/^00/, ""),
  name: words,
  address: words,
  postcode: (v) => v.replace(/[^0-9A-Za-z]/g, "").toUpperCase(),
  ssn: (v) => v.replace(/[^0-9A-Za-z]/g, "").toUpperCase(),
  dob: (v) => v.trim(),
  ip: (v) => v.trim(),
  text: (v) => v.trim(),
};
const TYPES = Object.keys(NORMALISERS);

function fingerprint(type, value) {
  const n = (NORMALISERS[type] || NORMALISERS.text)(String(value));
  return n ? crypto.createHash("sha256").update(n).digest("hex").slice(0, 12) : "";
}

// ---------- deciding what's personal ----------

// Checked before the "looks like an id/flag/date" exclusions: these names are personal even
// when they end in _id or _date.
// Rules run on the column name folded to ascii, lowercased, with other characters as "_"
// ("Fødselsnummer" -> "fodselsnummer", "E-post" -> "e_post"). Includes common Nordic and
// German headers, since client files arrive with them.
const STRONG_RULES = [
  ["email", /e_?mail|e_?post/],
  ["ssn", /ssn|social_?security|national_?id|personal_?(id|number|no)|person_?nr|personnummer|f(o|oe)dselsnummer|tax_?id|passport|(^|_)(nin|bsn|cpr|dni|nif|nie|pesel|hetu|fnr)($|_)/],
  ["dob", /birth|(^|_)dob($|_)|born|fodselsdato|fodelsedatum|geburtsdatum/],
];
const WEAK_RULES = [
  ["ip", /(^|_)ip(_?address)?$/],
  ["phone", /phone|mobil|(^|_)(tel|tlf|telefon|telephone|cell)($|_)/],
  ["name", /(^|_)(first|last|full|given|family|middle|display|sur|nick|nice|maiden)_?name$|^(billing_|shipping_|account_|customer_|user_|contact_|recipient_|client_|member_)?name$|(^|_)(user_login|username)$|(navn|namn)$|^(vorname|nachname)$/],
  ["postcode", /post_?code|postal_?code|(^|_)zip(_?code)?($|_)|postnr|postnummer|(^|_)plz($|_)/],
  ["address", /address|adresse|adress|street|strasse|(^|_)(gate|gata)($|_)|(^|_)(city|town|by|ort|poststed|postort|stadt)$|postal_?place/],
  ["text", /(^|_)(customer_)?notes?$|comments?$|(^|_)message$/],
];
const NOT_PII_SUFFIX = /(_type|_id|_ids|_status|_count|_key|_at|_gmt|_date|_match|_hash|_flag|_verified|_enabled|_sent|_opt_?in)$/;
const NOT_PII_PREFIX = /^(fp_|is_|has_|n_|num_|count_|total_)/;
const FLAG_VALUE = /^(-?\d{1,6}|true|false|null|yes|no|)$/i;
// Strict mode (redact): a column not recognised by name is kept only if every value is one of these.
const SAFE_VALUE = /^(|[-+]?\d{1,8}([.,]\d+)?|\d{4}-\d{2}-\d{2}([ T][\d:.]+(Z|[+-]\d{2}:?\d{2})?)?|\d{1,2}[./]\d{1,2}[./]\d{2,4}|true|false|yes|no|ja|nei|nej)$/i;
const colKey = (col) => fold(col).replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");

function classifyColumns(columns, rows, cfg, { strict = false, keep = [] } = {}) {
  // -> Map column -> { type, out } for personal-data columns
  const extra = cfg.columnRules.map((r) => [r.type, new RegExp(r.pattern)]);
  const notPii = new Set([...cfg.notPii, ...keep].map((c) => c.toLowerCase()));
  const found = new Map();
  for (const col of columns) {
    const low = colKey(col);
    if (low.startsWith("keep_") || notPii.has(col.toLowerCase()) || notPii.has(low)) continue;
    if (low.startsWith("pii_")) {
      const type = low.slice(4).split("_")[0];
      found.set(col, { type: TYPES.includes(type) ? type : "text", out: "fp_" + col.slice(4) });
      continue;
    }
    const match = (rules) => rules.find(([, re]) => re.test(low));
    let hit = match(extra) || match(STRONG_RULES);
    if (!hit && !NOT_PII_PREFIX.test(low) && !NOT_PII_SUFFIX.test(low)) hit = match(WEAK_RULES);
    if (!hit) {
      // Unknown headers (client files): anything that isn't clearly a number, date or flag is
      // treated as free text. --keep lists the columns that are safe.
      if (strict && !rows.every((r) => SAFE_VALUE.test(String(r[col] ?? "").trim())))
        found.set(col, { type: "text", out: "fp_" + colKey(col) });
      continue;
    }
    const values = rows.map((r) => r[col]);
    if (values.length && values.every((v) => FLAG_VALUE.test(v))) continue; // a flag or count about PII
    found.set(col, { type: hit[0], out: "fp_" + colKey(col) });
  }
  return found;
}

const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const PHONE_RE = /\+\d{1,3}[\d \-]{6,14}\d/g;

function makeScrubber(cfg) {
  const patterns = [
    ["email", EMAIL_RE],
    ["phone", PHONE_RE],
    ...cfg.inlinePatterns.map((p) => [p.type || "text", new RegExp(p.regex, "g")]),
  ];
  return (value, counts) => {
    let v = value;
    for (const [type, re] of patterns) {
      v = v.replace(re, (m) => {
        counts[type] = (counts[type] || 0) + 1;
        return `[redacted:${type}#${fingerprint(type, m)}]`;
      });
    }
    return v;
  };
}

function cell(v) {
  if (v === null || v === undefined) return "";
  if (typeof v === "boolean") return v ? "1" : "0";
  if (typeof v === "object") return JSON.stringify(v);
  return String(v);
}

// ---------- CSV ----------

function csvLine(values) {
  return values.map((v) => (/[",\r\n]/.test(v) || /^\s|\s$/.test(v) ? `"${v.replace(/"/g, '""')}"` : v)).join(",");
}

function writeCsv(file, columns, rows, { bom = false, privateFile = false } = {}) {
  const body = [csvLine(columns), ...rows.map((r) => csvLine(columns.map((c) => r[c] ?? "")))].join("\r\n") + "\r\n";
  fs.writeFileSync(file, (bom ? "﻿" : "") + body, { encoding: "utf8", mode: privateFile ? 0o600 : 0o644 });
  if (privateFile && process.platform !== "win32") fs.chmodSync(file, 0o600);
}

function parseCsv(text) {
  text = text.replace(/^﻿/, "");
  const nl = text.search(/\r?\n/);
  const head = nl === -1 ? text : text.slice(0, nl);
  const count = (ch) => head.split(ch).length - 1;
  const delimiter = count(";") > count(",") ? ";" : count("\t") > count(",") ? "\t" : ",";
  const rows = [];
  let row = [], field = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === delimiter) { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field); rows.push(row); row = []; field = "";
    } else field += c;
  }
  if (field !== "" || row.length) { row.push(field); rows.push(row); }
  const [header = [], ...data] = rows.filter((r) => r.length > 1 || r[0] !== "");
  const columns = header.map((h, i) => h.trim() || `column_${i + 1}`);
  return { columns, rows: data.map((r) => Object.fromEntries(columns.map((c, i) => [c, r[i] ?? ""]))) };
}

// ---------- redaction and output ----------

function writeResult(base, columns, raw, cfg, preview, { existingPiiFile = null, strict = false, keep = [] } = {}) {
  const pii = classifyColumns(columns, raw, cfg, { strict, keep });
  const scrub = makeScrubber(cfg);
  const outCols = columns.map((c) => (pii.has(c) ? pii.get(c).out : c));
  const inline = {};
  const redacted = raw.map((r) => {
    const o = {};
    for (const c of columns) {
      const v = r[c];
      if (pii.has(c)) o[pii.get(c).out] = v ? fingerprint(pii.get(c).type, v) : "";
      else {
        const counts = {};
        o[c] = v ? scrub(v, counts) : v;
        for (const [t, n] of Object.entries(counts)) {
          inline[c] ??= {};
          inline[c][t] = (inline[c][t] || 0) + n;
        }
      }
    }
    return o;
  });

  const safePath = `${base}.csv`;
  writeCsv(safePath, outCols, redacted);
  let piiPath = existingPiiFile;
  if (!piiPath && (pii.size || Object.keys(inline).length)) {
    piiPath = `${base}.pii.csv`;
    writeCsv(piiPath, columns, raw, { bom: true, privateFile: true });
  }

  const rel = (p) => path.relative(process.cwd(), p) || p;
  console.log(`  rows: ${raw.length}`);
  console.log(`  redacted file (safe to read): ${rel(safePath)}`);
  console.log(piiPath ? `  full file (for the user only, never open it): ${rel(piiPath)}` : "  no personal data found: no .pii.csv written");
  for (const [c, { type, out }] of pii) console.log(`  redacted column: ${c} -> ${out} (${type})`);
  for (const [c, counts] of Object.entries(inline))
    console.log(`  inline values redacted in ${c}: ${Object.entries(counts).map(([t, n]) => `${n} ${t}`).join(", ")}`);
  const kept = columns.filter((c) => !pii.has(c));
  if (kept.length) console.log(`  kept as is: ${kept.join(", ")}`);
  if (preview > 0 && redacted.length) {
    console.log(`  preview (first ${Math.min(preview, redacted.length)} redacted rows):`);
    console.log([csvLine(outCols), ...redacted.slice(0, preview).map((r) => csvLine(outCols.map((c) => r[c] ?? "")))]
      .map((l) => "    " + l).join("\n"));
  }
  return { piiColumns: pii.size, inlineColumns: Object.keys(inline).length };
}

// ---------- DBHub over stdio (MCP JSON-RPC) ----------

class DBHub {
  constructor(cfg) {
    this.cfg = cfg;
    this.timeoutMs = cfg.timeoutSeconds * 1000;
    const launcher = path.resolve(ROOT, cfg.launcher);
    const tomlPath = path.resolve(ROOT, cfg.dbhubConfig);
    if (!fs.existsSync(launcher)) die(`launcher not found: ${launcher} (set "launcher" in the config)`);
    if (!fs.existsSync(tomlPath)) die(`DBHub config not found: ${tomlPath} (set "dbhubConfig" in the config)`);
    // Copy the config next to the original (relative paths keep working) with the row cap raised.
    const text = fs.readFileSync(tomlPath, "utf8");
    this.hasCap = /^\s*max_rows\s*=/m.test(text);
    this.configCopy = path.join(path.dirname(tomlPath), `.pii-export-${process.pid}.toml`);
    fs.writeFileSync(this.configCopy, text.replace(/^(\s*max_rows\s*=\s*)\d+/gm, `$1${cfg.maxRows}`), { mode: 0o600 });
    this.stderr = [];
    this.proc = spawn(process.execPath, [launcher], {
      env: { ...process.env, DBHUB_CONFIG: this.configCopy },
      stdio: ["pipe", "pipe", "pipe"],
    });
    this.proc.stderr.on("data", (d) => {
      this.stderr.push(...String(d).split(/\r?\n/).filter((l) => l && !l.includes("npm notice")));
      this.stderr = this.stderr.slice(-30);
    });
    this.pending = new Map();
    this.nextId = 0;
    this.exited = false;
    readline.createInterface({ input: this.proc.stdout }).on("line", (line) => {
      let msg;
      try { msg = JSON.parse(line); } catch { return; }
      const p = this.pending.get(msg.id);
      if (!p) return;
      this.pending.delete(msg.id);
      clearTimeout(p.timer);
      msg.error ? p.reject(new Error(JSON.stringify(msg.error))) : p.resolve(msg.result);
    });
    this.proc.on("exit", () => {
      this.exited = true;
      for (const p of this.pending.values()) { clearTimeout(p.timer); p.reject(new Error("DBHub exited")); }
      this.pending.clear();
    });
  }

  logTail() { return this.stderr.slice(-15).join("\n"); }

  call(method, params, timeoutMs = this.timeoutMs) {
    if (this.exited) return Promise.reject(new Error("DBHub exited"));
    const id = ++this.nextId;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error(`no response from DBHub within ${Math.round(timeoutMs / 1000)}s`));
      }, timeoutMs);
      this.pending.set(id, { resolve, reject, timer });
      this.proc.stdin.write(JSON.stringify({ jsonrpc: "2.0", id, method, params }) + "\n");
    });
  }

  async start() {
    await this.call("initialize", {
      protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "pii-export", version: VERSION },
    }, 180000);
    this.proc.stdin.write(JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }) + "\n");
    this.tools = (await this.call("tools/list", {})).tools.map((t) => t.name);
  }

  toolFor(source) {
    const named = `execute_sql_${source}`;
    if (this.tools.includes(named)) return named;
    const sqlTools = this.tools.filter((t) => t.startsWith("execute_sql"));
    if (sqlTools.length === 1 && (!source || sqlTools[0] === "execute_sql")) return sqlTools[0];
    throw new Error(`no query tool for source "${source}". Available: ${sqlTools.join(", ") || "none"}`);
  }

  async sql(tool, sql) {
    const result = await this.call("tools/call", { name: tool, arguments: { sql } });
    const text = result?.content?.[0]?.text ?? "{}";
    let payload;
    try { payload = JSON.parse(text); } catch { throw new Error(`unexpected DBHub reply: ${text.slice(0, 300)}`); }
    if (result.isError || payload.success === false) {
      throw new Error(`query failed: ${JSON.stringify(payload.error ?? payload).slice(0, 1000)}`);
    }
    const data = payload.data ?? {};
    if (Array.isArray(data.statements)) return data.statements.filter((s) => Array.isArray(s.rows)).map((s) => s.rows);
    if (Array.isArray(data.rows)) return [data.rows];
    return [];
  }

  close() {
    try { this.proc.stdin.end(); } catch {}
    setTimeout(() => { if (!this.exited) this.proc.kill(); }, 5000).unref();
    fs.rmSync(this.configCopy, { force: true });
  }
}

// ---------- commands ----------

async function withHub(cfg, fn) {
  const hub = new DBHub(cfg);
  const cleanup = () => { hub.close(); process.exit(130); };
  process.once("SIGINT", cleanup);
  let error = null;
  try {
    await hub.start();
    await fn(hub);
  } catch (e) {
    error = e;
  }
  process.removeListener("SIGINT", cleanup);
  hub.close();
  if (error) die(`${error.message}\n--- DBHub log (last lines) ---\n${hub.logTail()}`);
}

async function cmdRun(args, cfg) {
  const jobs = [];
  if (args.e) jobs.push([safeName(args.name || "query"), args.e]);
  for (const f of args._) {
    if (!fs.existsSync(f)) die(`SQL file not found: ${f}`);
    jobs.push([safeName(path.basename(f).replace(/\.sql$/i, "")), fs.readFileSync(f, "utf8")]);
  }
  if (!jobs.length) die("give one or more .sql files, or -e \"SELECT ...\" --name <job>");
  const outDir = path.resolve(args["out-dir"] || path.join(ROOT, cfg.exportsDir, `${today()}-${jobs[0][0]}`));
  fs.mkdirSync(outDir, { recursive: true });
  const preview = args.preview === undefined ? 20 : Number(args.preview);

  await withHub(cfg, async (hub) => {
    if (!hub.hasCap) console.log("note: no max_rows in the DBHub config; DBHub's own default limit applies");
    const tool = hub.toolFor(args.source);
    for (const [name, sql] of jobs) {
      console.log(`[${name}] ${tool}`);
      const sets = await hub.sql(tool, sql);
      if (!sets.length) console.log("  no result set (the statement returned no rows)");
      sets.forEach((rows, i) => {
        const columns = rows.length ? Object.keys(rows[0]) : [];
        const raw = rows.map((r) => Object.fromEntries(columns.map((c) => [c, cell(r[c])])));
        if (hub.hasCap && rows.length >= cfg.maxRows) console.log(`  WARNING: ${rows.length} rows, probably cut off at the limit (${cfg.maxRows})`);
        writeResult(path.join(outDir, sets.length === 1 ? name : `${name}.${i + 1}`), columns, raw, cfg, preview, { keep: splitList(args.keep) });
      });
    }
  });
}

function cmdRedact(args, cfg) {
  const input = args._[0];
  if (!input || !fs.existsSync(input)) die("give the CSV file to redact");
  if (!/\.csv$/i.test(input)) die("only CSV is supported: ask the user to save the file as CSV (UTF-8) first");
  let piiFile = path.resolve(input);
  if (!/\.pii\.csv$/i.test(piiFile)) {
    const renamed = piiFile.replace(/\.csv$/i, ".pii.csv");
    if (fs.existsSync(renamed)) die(`${path.basename(renamed)} already exists; not overwriting it`);
    fs.renameSync(piiFile, renamed);
    piiFile = renamed;
    console.log(`renamed the original to ${path.basename(renamed)} so Claude can't open it`);
  }
  const { columns, rows } = parseCsv(fs.readFileSync(piiFile, "utf8"));
  const outDir = path.resolve(args["out-dir"] || path.dirname(piiFile));
  fs.mkdirSync(outDir, { recursive: true });
  const base = path.join(outDir, path.basename(piiFile).replace(/\.pii\.csv$/i, ""));
  const preview = args.preview === undefined ? 0 : Number(args.preview);
  const found = writeResult(base, columns, rows, cfg, preview, { existingPiiFile: piiFile, strict: true, keep: splitList(args.keep) });
  if (!found.piiColumns && !found.inlineColumns)
    console.log("  WARNING: no personal-data columns recognised. Check the column names before trusting the redacted file.");
}

async function cmdCheck(cfg) {
  await withHub(cfg, async (hub) => {
    const sqlTools = hub.tools.filter((t) => t.startsWith("execute_sql"));
    console.log(`DBHub started. Query tools: ${sqlTools.join(", ") || "none"}`);
    for (const t of sqlTools) {
      try { await hub.sql(t, "SELECT 1 AS ok"); console.log(`  ${t}: ok`); }
      catch (e) { console.log(`  ${t}: FAILED ${e.message}`); }
    }
  });
}

const args = parseArgs(process.argv.slice(2));
const command = args._.shift();
if (args.help || !command) { console.log(USAGE); process.exit(command ? 0 : 1); }
const cfg = loadConfig(args.config);
if (command === "run") await cmdRun(args, cfg);
else if (command === "redact") cmdRedact(args, cfg);
else if (command === "check") await cmdCheck(cfg);
else die(`unknown command "${command}"\n\n${USAGE}`);
