const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { DatabaseSync } = require("node:sqlite");

const PORT = Number(process.env.PORT) || 8123;
const HOST = process.env.HOST || "127.0.0.1";
const ROOT_DIR = __dirname;
const DATA_DIR = path.join(ROOT_DIR, "data");
const DB_PATH = path.join(DATA_DIR, "inquiries.db");
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || crypto.randomBytes(24).toString("hex");

fs.mkdirSync(DATA_DIR, { recursive: true });
const db = new DatabaseSync(DB_PATH);

db.exec(`
  CREATE TABLE IF NOT EXISTS inquiries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT DEFAULT '',
    plan TEXT DEFAULT 'General Inquiry',
    inquiry_type TEXT NOT NULL,
    message TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

const insertInquiryStmt = db.prepare(`
  INSERT INTO inquiries (name, email, phone, plan, inquiry_type, message)
  VALUES (?, ?, ?, ?, ?, ?)
`);

const listInquiriesStmt = db.prepare(`
  SELECT id, name, email, phone, plan, inquiry_type, message, created_at
  FROM inquiries
  ORDER BY id DESC
  LIMIT 100
`);

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
};

const ALLOWED_TYPES = new Set([
  "General Inquiry",
  "Get Started",
  "Book A Consultation",
  "Pricing Plan",
]);

/* Simple in-memory rate limit: max 10 POST /api/inquiries per IP per 10 min */
const rateMap = new Map();
const RATE_LIMIT = 10;
const RATE_WINDOW_MS = 10 * 60 * 1000;

function isRateLimited(ip) {
  const now = Date.now();
  const hits = (rateMap.get(ip) || []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (hits.length >= RATE_LIMIT) {
    rateMap.set(ip, hits);
    return true;
  }
  hits.push(now);
  rateMap.set(ip, hits);
  return false;
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = 64 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error("Payload too large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      try {
        const raw = Buffer.concat(chunks).toString("utf8");
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error("Invalid JSON body"));
      }
    });
    req.on("error", reject);
  });
}

function validateInquiry(data) {
  const errors = {};
  const name = String(data.name || "").trim();
  const email = String(data.email || "").trim();
  const phone = String(data.phone || "").trim();
  const plan = String(data.plan || "General Inquiry").trim().slice(0, 80);
  const inquiryType = String(data.inquiryType || "General Inquiry").trim();
  const message = String(data.message || "").trim();

  if (name.length < 2 || name.length > 100) {
    errors.name = "Please enter your full name (2–100 characters).";
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailRegex.test(email) || email.length > 150) {
    errors.email = "Please enter a valid email address.";
  }
  if (phone && (phone.length < 7 || phone.length > 25)) {
    errors.phone = "Please enter a valid phone number or leave it blank.";
  }
  if (!ALLOWED_TYPES.has(inquiryType)) {
    errors.inquiryType = "Please select a valid inquiry type.";
  }
  if (message.length < 10 || message.length > 2000) {
    errors.message = "Please enter a brief message (10–2000 characters).";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    clean: { name, email, phone, plan, inquiryType, message },
  };
}

function serveStatic(req, res, pathname) {
  let decodedPath;
  try {
    decodedPath = decodeURIComponent(pathname);
  } catch {
    sendJson(res, 400, { error: "Bad request path" });
    return;
  }

  if (decodedPath === "/") decodedPath = "/index.html";

  /* Block direct access to backend files, DB, and hidden files */
  const normalized = path.normalize(decodedPath).replace(/^(\.\.(\/|\\|$))+/, "");
  const filePath = path.join(ROOT_DIR, normalized);
  const rel = path.relative(ROOT_DIR, filePath);

  if (
    rel.startsWith("..") ||
    path.isAbsolute(rel) ||
    rel.startsWith("data" + path.sep) ||
    rel === "server.js" ||
    path.basename(rel).startsWith(".")
  ) {
    sendJson(res, 403, { error: "Forbidden" });
    return;
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      sendJson(res, 404, { error: "Not found" });
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || "application/octet-stream";
    res.writeHead(200, {
      "Content-Type": contentType,
      "Content-Length": stats.size,
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
      "Referrer-Policy": "strict-origin-when-cross-origin",
    });
    fs.createReadStream(filePath).pipe(res);
  });
}

function isAuthorizedAdmin(req) {
  const auth = req.headers.authorization || "";
  const match = auth.match(/^Bearer\s+(.+)$/i);
  if (!match) return false;
  const given = Buffer.from(match[1]);
  const expected = Buffer.from(ADMIN_TOKEN);
  if (given.length !== expected.length) return false;
  return crypto.timingSafeEqual(given, expected);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || HOST}`);
  const pathname = url.pathname;

  if (pathname === "/api/health" && req.method === "GET") {
    sendJson(res, 200, { status: "ok", database: "sqlite" });
    return;
  }

  if (pathname === "/api/inquiries" && req.method === "POST") {
    const ip = req.socket.remoteAddress || "unknown";
    if (isRateLimited(ip)) {
      sendJson(res, 429, { error: "Too many submissions. Please try again later." });
      return;
    }

    let body;
    try {
      body = await readJsonBody(req);
    } catch (err) {
      sendJson(res, 400, { error: err.message });
      return;
    }

    const { isValid, errors, clean } = validateInquiry(body);
    if (!isValid) {
      sendJson(res, 422, { error: "Validation failed", fields: errors });
      return;
    }

    try {
      const result = insertInquiryStmt.run(
        clean.name,
        clean.email,
        clean.phone,
        clean.plan,
        clean.inquiryType,
        clean.message
      );
      sendJson(res, 201, {
        id: Number(result.lastInsertRowid),
        message: "Thank you! Our compliance team will reach out shortly.",
      });
    } catch {
      sendJson(res, 500, { error: "Unable to save inquiry right now." });
    }
    return;
  }

  if (pathname === "/api/inquiries" && req.method === "GET") {
    if (!isAuthorizedAdmin(req)) {
      sendJson(res, 401, { error: "Unauthorized" });
      return;
    }
    const rows = listInquiriesStmt.all();
    sendJson(res, 200, { count: rows.length, inquiries: rows });
    return;
  }

  if (pathname.startsWith("/api/")) {
    sendJson(res, 404, { error: "API route not found" });
    return;
  }

  if (req.method === "GET" || req.method === "HEAD") {
    serveStatic(req, res, pathname);
    return;
  }

  sendJson(res, 405, { error: "Method not allowed" });
});

server.listen(PORT, HOST, () => {
  console.log(`Server running at http://${HOST}:${PORT}/`);
  console.log(`SQLite database: ${DB_PATH}`);
  if (!process.env.ADMIN_TOKEN) {
    console.log(`Admin token (for GET /api/inquiries): ${ADMIN_TOKEN}`);
  }
});
