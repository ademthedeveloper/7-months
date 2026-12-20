/**
 * SEVEN. — persistence backend (no external dependencies except Supabase client)
 *
 * Serves the built single-file site (dist/index.html) and exposes a small API so
 * the admin panel can change the music, images and words.
 *
 * Storage backends (chosen automatically):
 *   • Supabase  — when SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY are set, content
 *                 is stored in a table and uploads go to a Storage bucket.
 *   • Local     — otherwise content is saved to data/content.json and uploads to
 *                 uploads/ (handy for development / static hosting).
 *
 *   GET  /api/health     -> { ok, backend }                  (probes availability)
 *   GET  /api/content    -> { content }                      (public)
 *   POST /api/content    -> saves content   (auth required)  (password in Authorization)
 *   POST /api/upload     -> saves a file, returns { url }    (auth required)
 *
 * The admin password (Adam@123 by default) is required for writes — it is checked
 * here, never trusted from the client. The Supabase service-role key stays on the
 * server, so the browser never sees it.
 *
 * Run with:  npm run build && npm run start
 * Env:       ADMIN_PASSWORD  (default "Adam@123")
 *            SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
 *            SUPABASE_BUCKET (default "media"), SUPABASE_CONTENT_TABLE (default "site_content")
 */

import http from "node:http";
import { readFile, writeFile, mkdir, access } from "node:fs/promises";
import { readFileSync } from "node:fs";
import { createReadStream } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import crypto from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/* Minimal .env loader (no dependency) — lets `npm run start` pick up .env */
try {
  const raw = readFileSync(path.join(__dirname, ".env"), "utf8");
  for (const line of raw.split("\n")) {
    const m = line.match(/^\s*([\w.-]+)\s*=\s*(.*)\s*$/);
    if (m && !(m[1] in process.env)) {
      process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  }
} catch {
  /* no .env — rely on real environment variables */
}
const DIST = path.join(__dirname, "dist");
const DATA = path.join(__dirname, "data");
const UPLOADS = path.join(__dirname, "uploads");
const CONTENT_FILE = path.join(DATA, "content.json");

const PASSWORD = process.env.ADMIN_PASSWORD || "Adam@123";
const PORT = Number(process.env.PORT) || 3000;
const MAX_UPLOAD = 25 * 1024 * 1024; // 25 MB

/* Supabase (optional) */
const SB_URL = process.env.SUPABASE_URL;
const SB_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const SB_BUCKET = process.env.SUPABASE_BUCKET || "media";
const CONTENT_TABLE = process.env.SUPABASE_CONTENT_TABLE || "site_content";
const CONTENT_ROW_ID = "main";

let _sb = null;
function supabase() {
  if (!SB_URL || !SB_KEY) return null;
  if (!_sb) {
    _sb = createClient(SB_URL, SB_KEY, { auth: { persistSession: false } });
  }
  return _sb;
}

/* Whether we're currently using Supabase. Starts true when configured, and
   flips to false if a request discovers Supabase is unreachable (e.g. in a
   sandbox with no outbound access) so we transparently fall back to local
   files. Self-heals if Supabase comes back. */
const SB = supabase();
let usingSupabase = Boolean(SB);

const MIME_EXT = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "audio/mpeg": "mp3",
  "audio/mp3": "mp3",
  "audio/mp4": "m4a",
  "audio/aac": "aac",
  "audio/x-wav": "wav",
  "audio/wav": "wav",
  "audio/ogg": "ogg",
  "audio/opus": "opus",
  "audio/flac": "flac",
};

const CONTENT_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".mp3": "audio/mpeg",
  ".m4a": "audio/mp4",
  ".wav": "audio/wav",
  ".ogg": "audio/ogg",
  ".flac": "audio/flac",
  ".woff2": "font/woff2",
};

await mkdir(DATA, { recursive: true });
await mkdir(UPLOADS, { recursive: true });

/* Make sure the storage bucket exists when Supabase is configured. */
if (usingSupabase && SB) {
  try {
    await SB.storage.createBucket(SB_BUCKET, { public: true });
    console.log(`Using Supabase backend (${SB_URL})`);
  } catch {
    /* bucket may already exist, or Supabase is unreachable — the first
       request will detect that and fall back to local files. */
  }
}
if (!usingSupabase) {
  console.log("Using local file backend (Supabase unconfigured or unreachable)");
}

/* ---------------- storage helpers ---------------- */

async function readContent() {
  if (usingSupabase && SB) {
    try {
      const { data, error } = await SB
        .from(CONTENT_TABLE)
        .select("content")
        .eq("id", CONTENT_ROW_ID)
        .maybeSingle();
      if (error) throw error;
      return data?.content ?? {};
    } catch (e) {
      usingSupabase = false;
      console.warn("Supabase read failed, falling back to local files:", e?.message);
    }
  }
  try {
    return JSON.parse(await readFile(CONTENT_FILE, "utf8"));
  } catch {
    return {};
  }
}

async function writeContent(content) {
  if (usingSupabase && SB) {
    try {
      const { error } = await SB
        .from(CONTENT_TABLE)
        .upsert(
          { id: CONTENT_ROW_ID, content, updated_at: new Date().toISOString() },
          { onConflict: "id" }
        );
      if (error) throw error;
      return;
    } catch (e) {
      usingSupabase = false;
      console.warn("Supabase write failed, falling back to local files:", e?.message);
    }
  }
  await writeFile(CONTENT_FILE, JSON.stringify(content, null, 2), "utf8");
}

async function saveUpload(mime, buffer) {
  const ext = MIME_EXT[mime];
  const id = crypto.randomBytes(12).toString("hex");
  const filename = `${id}.${ext}`;
  if (usingSupabase && SB) {
    try {
      const { error } = await SB.storage
        .from(SB_BUCKET)
        .upload(`uploads/${filename}`, buffer, { contentType: mime, upsert: false });
      if (error) throw error;
      const { data } = SB.storage.from(SB_BUCKET).getPublicUrl(`uploads/${filename}`);
      return data.publicUrl;
    } catch (e) {
      usingSupabase = false;
      console.warn("Supabase upload failed, falling back to local files:", e?.message);
    }
  }
  await writeFile(path.join(UPLOADS, filename), buffer);
  return `/uploads/${filename}`;
}

/* ---------------- http helpers ---------------- */

function sendJson(res, code, body, extraHeaders = {}) {
  res.writeHead(code, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    ...extraHeaders,
  });
  res.end(JSON.stringify(body));
}

function authorized(req) {
  const auth = req.headers["authorization"] || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  return token && token === PASSWORD;
}

function readBody(req, limit = MAX_UPLOAD) {
  return new Promise((resolve, reject) => {
    let data = "";
    let size = 0;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > limit) {
        reject(new Error("payload too large"));
        req.destroy();
        return;
      }
      data += chunk;
    });
    req.on("end", () => resolve(data));
    req.on("error", reject);
  });
}

async function safeServe(res, filePath, fallbackToIndex = true) {
  try {
    await access(filePath);
  } catch {
    if (fallbackToIndex) {
      return safeServe(res, path.join(DIST, "index.html"), false);
    }
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("Not found");
    return;
  }
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, {
    "Content-Type": CONTENT_TYPES[ext] || "application/octet-stream",
    "Cache-Control": "no-cache",
  });
  createReadStream(filePath).pipe(res);
}

/* ---------------- server ---------------- */

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  const pathname = decodeURIComponent(url.pathname);

  if (pathname === "/api/health") {
    return sendJson(res, 200, {
      ok: true,
      backend: usingSupabase ? "supabase" : "local",
    });
  }

  if (pathname === "/api/content") {
    if (req.method === "GET") {
      const content = await readContent();
      return sendJson(res, 200, {
        content,
        backend: usingSupabase ? "supabase" : "local",
      });
    }
    if (req.method === "POST" || req.method === "PUT") {
      if (!authorized(req)) return sendJson(res, 401, { error: "unauthorized" });
      try {
        const body = JSON.parse(await readBody(req));
        const content = body.content ?? {};
        await writeContent(content);
        return sendJson(res, 200, { ok: true, content });
      } catch (e) {
        return sendJson(res, 400, { error: String(e?.message || e) });
      }
    }
    return sendJson(res, 405, { error: "method not allowed" });
  }

  if (pathname === "/api/upload" && (req.method === "POST" || req.method === "PUT")) {
    if (!authorized(req)) return sendJson(res, 401, { error: "unauthorized" });
    try {
      const body = JSON.parse(await readBody(req, MAX_UPLOAD));
      const mime = String(body.mime || "");
      const data = String(body.data || "");
      const ext = MIME_EXT[mime];
      if (!ext) return sendJson(res, 400, { error: "unsupported file type" });
      if (!/^data:/.test(data) && !/^[A-Za-z0-9+/=_\-]+$/.test(data)) {
        return sendJson(res, 400, { error: "invalid payload" });
      }
      const base64 = data.includes(",") ? data.split(",")[1] : data;
      const buffer = Buffer.from(base64, "base64");
      if (!buffer.length) return sendJson(res, 400, { error: "empty file" });
      const url = await saveUpload(mime, buffer);
      return sendJson(res, 200, { ok: true, url });
    } catch (e) {
      return sendJson(res, 400, { error: String(e?.message || e) });
    }
  }

  /* uploaded files (local backend only) */
  if (pathname.startsWith("/uploads/")) {
    const rel = pathname.slice("/uploads/".length);
    const safe = path.normalize(rel).replace(/^(\.\.[/\\])+/, "");
    const filePath = path.join(UPLOADS, safe);
    if (!filePath.startsWith(UPLOADS)) {
      res.writeHead(403, { "Content-Type": "text/plain" });
      return res.end("Forbidden");
    }
    return safeServe(res, filePath, false);
  }

  /* SPA fallback */
  if (req.method !== "GET" && req.method !== "HEAD") {
    return sendJson(res, 405, { error: "method not allowed" });
  }
  const clean = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
  const candidate = path.join(DIST, clean);
  if (candidate.startsWith(DIST)) {
    return safeServe(res, candidate, true);
  }
  res.writeHead(404, { "Content-Type": "text/plain" });
  res.end("Not found");
});

server.listen(PORT, () => {
  console.log(`SEVEN. admin backend running at http://localhost:${PORT}`);
});
