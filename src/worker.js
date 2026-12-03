const MAX_FILE = 15 * 1024 * 1024;
const MAX_SNAPSHOT = 8 * 1024 * 1024;
const MIME_EXT = new Map([
  ["image/jpeg", "jpg"], ["image/png", "png"],
  ["image/webp", "webp"], ["image/gif", "gif"],
]);
const DEMO_ART_KINDS = new Set(["berry", "cat", "flower", "cake", "cloud", "heart"]);
const DEFAULT_SHOP = {
  name: "SAIKO commission", desc: "ร้านรับวาดรูปคอมมิชชั่น เลือกแบบงาน ส่งเรฟ แล้วติดตามคิวได้ในเว็บเดียว",
  bannerText: "ระบบออนไลน์ · ออเดอร์และไฟล์จัดเก็บผ่าน Cloudflare อย่างปลอดภัย",
  fbName: "", fbUrl: "", ig: "", bgmUrl: "", logo: "", hero: "", hero2: "", hero3: "", open: false,
  theme: "berry", custom: "#ef7f9f", colors: {}, qr: "", payNote: "", terms: "", privacy: "", pin: "",
};

const json = (value, status = 200, headers = {}) => Response.json(value, {
  status, headers: { "Cache-Control": "no-store", ...headers },
});
const error = (message, status = 400) => json({ error: message }, status);
const asArray = (value) => Array.isArray(value) ? value : [];
const id = () => crypto.randomUUID();
const encode = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes)))
  .replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
const decode = (value) => {
  if (!/^[A-Za-z0-9_-]+$/.test(value)) throw new Error("Invalid session encoding");
  const base64 = value.replaceAll("-", "+").replaceAll("_", "/");
  return atob(base64 + "=".repeat((4 - base64.length % 4) % 4));
};

function configured(env) {
  return Boolean(env.DB && env.FILES && env.ASSETS
    && typeof env.ADMIN_PASSWORD === "string" && env.ADMIN_PASSWORD.length >= 16
    && typeof env.SESSION_SECRET === "string" && env.SESSION_SECRET.length >= 32);
}

async function seed(env) {
  await env.DB.prepare(`INSERT OR IGNORE INTO site_state (id, shop_json, types_json, works_json)
    VALUES (1, ?, '[]', '[]')`).bind(JSON.stringify(DEFAULT_SHOP)).run();
}

async function siteState(env) {
  await seed(env);
  const row = await env.DB.prepare("SELECT shop_json, types_json, works_json FROM site_state WHERE id = 1").first();
  return {
    shop: JSON.parse(row.shop_json),
    types: JSON.parse(row.types_json),
    works: JSON.parse(row.works_json),
  };
}

function validOrigin(request) {
  const origin = request.headers.get("Origin");
  if (!origin || origin !== new URL(request.url).origin) return false;
  const fetchSite = request.headers.get("Sec-Fetch-Site");
  return fetchSite !== "cross-site";
}

function secureHeaders(extra = {}) {
  return {
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "same-origin",
    "Cross-Origin-Resource-Policy": "same-origin",
    ...extra,
  };
}

async function sessionCookie(env, expiresAt, version = 0) {
  const payload = encode(new TextEncoder().encode(JSON.stringify({ exp: expiresAt, ver: version })));
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(env.SESSION_SECRET),
    { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload));
  return `${payload}.${encode(signature)}`;
}

async function hasSession(request, env) {
  try {
    const raw = request.headers.get("Cookie")?.split(";").map((x) => x.trim())
      .find((x) => x.startsWith("saiko_session="))?.slice("saiko_session=".length);
    if (!raw) return false;
    const [payload, signature] = raw.split(".");
    if (!payload || !signature) return false;
    const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(env.SESSION_SECRET),
      { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
    const sig = Uint8Array.from(decode(signature), (c) => c.charCodeAt(0));
    const valid = await crypto.subtle.verify("HMAC", key, sig, new TextEncoder().encode(payload));
    if (!valid) return false;
    const data = JSON.parse(decode(payload));
    if (!Number.isInteger(data.exp) || data.exp <= Date.now() || !Number.isInteger(data.ver)) return false;
    const credentials = await env.DB.prepare("SELECT session_version FROM admin_credentials WHERE id = 1").first();
    return data.ver === Number(credentials?.session_version || 0);
  } catch { return false; }
}

async function hash(value) {
  return encode(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));
}

async function passwordHash(password, salt) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: 120000, hash: "SHA-256" }, key, 256);
  return encode(bits);
}

function equalText(a, b) {
  const x = new TextEncoder().encode(a), y = new TextEncoder().encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] || 0) ^ (y[i] || 0);
  return diff === 0;
}

async function verifyAdminPassword(env, candidate, credentials = undefined) {
  const row = credentials === undefined
    ? await env.DB.prepare("SELECT password_salt, password_hash, session_version FROM admin_credentials WHERE id = 1").first()
    : credentials;
  if (row) return equalText(await passwordHash(candidate, Uint8Array.from(decode(row.password_salt), (c) => c.charCodeAt(0))), row.password_hash);
  return equalText(await hash(candidate), await hash(env.ADMIN_PASSWORD));
}

async function rateLimit(env, scope, request, limit, windowSeconds = 900) {
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const key = `${scope}:${await hash(ip)}`;
  const now = Math.floor(Date.now() / 1000);
  await env.DB.prepare(`INSERT INTO rate_limits (key, attempts, window_start, blocked_until)
    VALUES (?, 1, ?, 0)
    ON CONFLICT(key) DO UPDATE SET
      attempts = CASE WHEN window_start <= ? THEN 1 ELSE attempts + 1 END,
      window_start = CASE WHEN window_start <= ? THEN excluded.window_start ELSE window_start END,
      blocked_until = CASE
        WHEN blocked_until > ? THEN blocked_until
        WHEN window_start <= ? THEN 0
        WHEN attempts + 1 >= ? THEN ?
        ELSE blocked_until END`).bind(key, now, now - windowSeconds, now - windowSeconds, now, now - windowSeconds, limit, now + windowSeconds).run();
  const row = await env.DB.prepare("SELECT attempts, window_start, blocked_until FROM rate_limits WHERE key = ?").bind(key).first();
  return row.blocked_until > now || row.attempts > limit;
}

async function clearRateLimit(env, scope, request) {
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const key = `${scope}:${await hash(ip)}`;
  await env.DB.prepare("DELETE FROM rate_limits WHERE key = ?").bind(key).run();
}

async function readJson(request, max = 128 * 1024) {
  const length = Number(request.headers.get("Content-Length") || 0);
  if (length > max) throw new Error("ข้อมูลมีขนาดใหญ่เกินกำหนด");
  const text = await request.text();
  if (new TextEncoder().encode(text).byteLength > max) throw new Error("ข้อมูลมีขนาดใหญ่เกินกำหนด");
  return JSON.parse(text);
}

function sniff(bytes, mime) {
  if (mime === "image/jpeg") return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (mime === "image/png") return bytes.slice(0, 8).join(",") === "137,80,78,71,13,10,26,10";
  if (mime === "image/gif") return String.fromCharCode(...bytes.slice(0, 6)).startsWith("GIF8");
  if (mime === "image/webp") return String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
  return false;
}

async function putImage(env, file, prefix) {
  if (!(file instanceof File) || file.size < 16 || file.size > MAX_FILE) throw new Error("ไฟล์รูปต้องมีขนาดไม่เกิน 15 MB");
  const mime = file.type.toLowerCase();
  if (!MIME_EXT.has(mime)) throw new Error("รองรับเฉพาะไฟล์ JPG, PNG, WEBP หรือ GIF");
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!sniff(bytes, mime)) throw new Error("ชนิดไฟล์ไม่ตรงกับเนื้อหาไฟล์");
  const key = `${prefix}-${crypto.randomUUID()}.${MIME_EXT.get(mime)}`;
  await env.FILES.put(key, bytes, { httpMetadata: { contentType: mime, cacheControl: "private, no-store" } });
  return { key, name: file.name.slice(0, 120), type: mime };
}

async function dataUrlToPublic(env, dataUrl) {
  const match = /^data:(image\/(?:jpeg|png|webp|gif));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!match) throw new Error("อัปโหลดได้เฉพาะภาพ JPG, PNG, WEBP หรือ GIF");
  const raw = atob(match[2]);
  if (raw.length > 2 * 1024 * 1024) throw new Error("ภาพหลังย่อมีขนาดเกิน 2 MB");
  const bytes = Uint8Array.from(raw, (c) => c.charCodeAt(0));
  const mime = match[1];
  if (!sniff(bytes, mime)) throw new Error("ชนิดไฟล์ไม่ตรงกับเนื้อหาไฟล์");
  const key = `public-${crypto.randomUUID()}.${MIME_EXT.get(mime)}`;
  await env.FILES.put(key, bytes, { httpMetadata: { contentType: mime, cacheControl: "public, max-age=86400" } });
  return `/media/${key}`;
}

async function convertMedia(env, value, counter = { n: 0 }) {
  if (typeof value === "string") {
    if (!value.startsWith("data:image/")) return value;
    if (++counter.n > 40) throw new Error("มีรูปในข้อมูลมากเกินกำหนด");
    return dataUrlToPublic(env, value);
  }
  if (Array.isArray(value)) return Promise.all(value.map((item) => convertMedia(env, item, counter)));
  if (!value || typeof value !== "object") return value;
  const result = {};
  for (const [key, item] of Object.entries(value)) result[key] = await convertMedia(env, item, counter);
  return result;
}

const safeMediaUrl = (value) => {
  const s = String(value ?? "").trim().slice(0, 500);
  return /^\/media\/public-[\da-f-]{36}\.(?:jpg|png|webp|gif)$/i.test(s) ? s : "";
};

const cleanYouTubeUrl = (value) => {
  const s = String(value ?? "").trim().slice(0, 300);
  if (!s) return "";
  if (/^[\w-]{11}$/.test(s)) return `https://www.youtube.com/watch?v=${s}`;
  try {
    const u = new URL(s);
    const host = u.hostname.replace(/^www\./i, "").toLowerCase();
    let vid = "";
    if (host === "youtu.be") vid = u.pathname.split("/").filter(Boolean)[0] || "";
    else if (["youtube.com", "m.youtube.com", "music.youtube.com", "youtube-nocookie.com"].includes(host)) {
      vid = u.searchParams.get("v") || "";
      if (!vid) {
        const parts = u.pathname.split("/").filter(Boolean);
        if (["embed", "shorts", "live", "v"].includes(parts[0])) vid = parts[1] || "";
      }
    }
    return /^[\w-]{11}$/.test(vid) ? `https://www.youtube.com/watch?v=${vid}` : "";
  } catch { return ""; }
};

function cleanShop(source) {
  const s = source && typeof source === "object" ? source : {};
  const str = (key, max, fallback = "") => String(s[key] ?? fallback).trim().slice(0, max);
  const colors = {};
  if (s.colors && typeof s.colors === "object") {
    for (const [key, value] of Object.entries(s.colors)) {
      if (/^[a-z-]{1,24}$/.test(key) && /^#[\da-f]{6}$/i.test(String(value))) colors[key] = value;
    }
  }
  const fbUrl = str("fbUrl", 400);
  return {
    name: str("name", 40, DEFAULT_SHOP.name) || DEFAULT_SHOP.name,
    desc: str("desc", 500), fbName: str("fbName", 80),
    bannerText: str("bannerText", 160, DEFAULT_SHOP.bannerText) || DEFAULT_SHOP.bannerText,
    fbUrl: /^https:\/\//i.test(fbUrl) ? fbUrl : "", ig: str("ig", 60).replace(/^@/, ""),
    bgmUrl: cleanYouTubeUrl(s.bgmUrl),
    logo: safeMediaUrl(s.logo), hero: safeMediaUrl(s.hero), hero2: safeMediaUrl(s.hero2), hero3: safeMediaUrl(s.hero3), open: s.open === true,
    theme: ["berry", "peach", "lilac", "custom"].includes(s.theme) ? s.theme : "berry",
    custom: /^#[\da-f]{6}$/i.test(String(s.custom)) ? s.custom : DEFAULT_SHOP.custom,
    colors, qr: safeMediaUrl(s.qr), payNote: str("payNote", 500), terms: str("terms", 3000), privacy: str("privacy", 3000),
    pin: "",
  };
}

function cleanTypes(types) {
  if (!Array.isArray(types) || types.length > 24) throw new Error("แบบงานมีได้ไม่เกิน 24 แบบ");
  return types.map((t) => {
    const name = String(t?.name ?? "").trim();
    const price = Number(t?.price);
    if (!name || name.length > 60 || !Number.isInteger(price) || price < 0 || price > 10000000) throw new Error("ตรวจชื่อและราคาของแบบงานอีกครั้ง");
    return { id: String(t.id || id()).slice(0, 80), name, price, note: String(t.note ?? "").slice(0, 200), img: safeMediaUrl(t.img) };
  });
}

function cleanWorks(works) {
  if (!Array.isArray(works) || works.length > 200) throw new Error("ผลงานมีได้ไม่เกิน 200 ชิ้น");
  return works.map((w) => {
    const title = String(w?.title ?? "").trim(), cat = String(w?.cat ?? "").trim();
    if (!title || title.length > 50 || !cat || cat.length > 30) throw new Error("ตรวจชื่อและหมวดผลงานอีกครั้ง");
    const kind = DEMO_ART_KINDS.has(w?.kind) ? w.kind : "";
    const demo = w?.demo === true && Boolean(kind);
    return {
      id: String(w.id || id()).slice(0, 80), title, cat,
      img: demo ? "" : safeMediaUrl(w.img),
      demo,
      ...(demo ? { kind } : {}),
    };
  });
}

function maskName(name) {
  return [...String(name)].slice(0, 2).join("") + "***";
}

function orderCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return "SK-" + [...bytes].map((n) => alphabet[n & 31]).join("");
}

async function orderFiles(env, order) {
  const refs = (order.refs || []).map((f) => ({ ...f, img: `/api/files/${encodeURIComponent(order.code)}/${encodeURIComponent(f.key)}` }));
  const slip = order.slip ? { ...order.slip, img: `/api/files/${encodeURIComponent(order.code)}/${encodeURIComponent(order.slip.key)}` } : null;
  const delivered = (order.delivered || []).map((f) => ({ ...f, img: `/api/files/${encodeURIComponent(order.code)}/${encodeURIComponent(f.key)}` }));
  return { ...order, refs, slip, delivered };
}

function formatReviewDate(value) {
  const s = String(value || "");
  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(s)) {
    const d = new Date(s.replace(" ", "T") + "Z");
    if (!Number.isNaN(d.getTime())) return d.toLocaleDateString("th-TH", { day: "numeric", month: "short", year: "2-digit", timeZone: "Asia/Bangkok" });
  }
  return s;
}

async function publicState(env) {
  const state = await siteState(env);
  const [queueRows, reviewRows] = await Promise.all([
    env.DB.prepare(`SELECT customer_name, type_name, status, created_at FROM orders
      WHERE status >= 0 AND status < 4 ORDER BY status DESC, created_at DESC LIMIT 60`).all(),
    env.DB.prepare(`SELECT id, display_name, stars, content, reply, created_at FROM reviews
      WHERE approved = 1 ORDER BY created_at DESC LIMIT 100`).all(),
  ]);
  const shop = cleanShop(state.shop);
  const activeTypes = asArray(state.types).filter((t) => t && !t.disabled);
  const works = asArray(state.works).filter((w) => w && (!w.demo || typeof w.kind === "string"));
  return {
    ready: true,
    shop,
    types: activeTypes,
    works,
    orders: [],
    reviews: reviewRows.results.map((r) => ({ id: r.id, name: r.display_name, stars: r.stars, text: r.content, reply: r.reply, created: formatReviewDate(r.created_at), approved: true })).reverse(),
    queue: queueRows.results.map((r) => ({ name: maskName(r.customer_name), type: r.type_name, status: r.status, created: r.created_at })),
  };
}

async function adminState(env) {
  const state = await siteState(env);
  const [orderRows, reviewRows] = await Promise.all([
    env.DB.prepare("SELECT order_json FROM orders ORDER BY created_at DESC LIMIT 500").all(),
    env.DB.prepare("SELECT id, order_code, display_name, stars, content, approved, reply, created_at FROM reviews ORDER BY created_at DESC LIMIT 500").all(),
  ]);
  const orders = await Promise.all(orderRows.results.map(async (r) => orderFiles(env, JSON.parse(r.order_json))));
  const reviews = reviewRows.results.map((r) => ({ id: r.id, code: r.order_code || "", name: r.display_name, stars: r.stars, text: r.content, approved: Boolean(r.approved), reply: r.reply, created: formatReviewDate(r.created_at), demo: false })).reverse();
  return { ...state, orders, reviews };
}

async function requireAdmin(request, env) {
  return await hasSession(request, env);
}

async function createOrder(request, env) {
  if (await rateLimit(env, "create-order", request, 6, 3600)) return error("ส่งคำสั่งจ้างถี่เกินไป กรุณาลองใหม่ภายหลัง", 429);
  if (Number(request.headers.get("Content-Length") || 0) > 80 * 1024 * 1024) return error("ไฟล์รวมมีขนาดใหญ่เกินกำหนด", 413);
  const form = await request.formData();
  const { shop, types } = await siteState(env);
  if (!shop.open || !shop.qr) return error("ร้านยังไม่เปิดรับคิวหรือยังตั้งค่า QR ไม่ครบ", 409);
  if (form.get("accepted") !== "yes") return error("กรุณายอมรับกฎของร้านก่อนส่งออเดอร์", 400);
  const type = asArray(types).find((t) => t.id === form.get("typeId") && !t.disabled);
  const name = String(form.get("name") || "").trim();
  const contact = String(form.get("contact") || "").trim();
  const detail = String(form.get("detail") || "").trim();
  if (!type || !name || name.length > 30 || !contact || contact.length > 80 || detail.length < 1 || detail.length > 1500) return error("ตรวจชื่อ ช่องทางติดต่อ แบบงาน และบรีฟให้ครบ", 400);
  const refFiles = form.getAll("refs").filter((f) => f instanceof File && f.size > 0);
  const slips = form.getAll("slip").filter((f) => f instanceof File && f.size > 0);
  if (refFiles.length > 4 || slips.length !== 1) return error("แนบภาพเรฟได้ไม่เกิน 4 รูป และต้องแนบสลิป 1 รูป", 400);
  let code = orderCode();
  while (await env.DB.prepare("SELECT code FROM orders WHERE code = ?").bind(code).first()) code = orderCode();
  const created = new Date().toLocaleDateString("th-TH", { day: "numeric", month: "short", year: "2-digit", timeZone: "Asia/Bangkok" });
  const uploaded = [];
  try {
    const refs = [];
    for (const f of refFiles) { const item = await putImage(env, f, `private-${code}-ref`); refs.push(item); uploaded.push(item.key); }
    const slip = await putImage(env, slips[0], `private-${code}-slip`); uploaded.push(slip.key);
    const order = {
      code, name, contact, type: type.name, typeId: type.id, price: type.price, detail,
      refs, slip, paid: false, status: 0, delivered: [], note: "", created, demo: false,
      consent: { acceptedAt: new Date().toISOString(), terms: shop.terms, privacy: shop.privacy },
    };
    await env.DB.prepare(`INSERT INTO orders (code, order_json, status, paid, customer_name, type_name, price)
      VALUES (?, ?, 0, 0, ?, ?, ?)`).bind(code, JSON.stringify(order), name, type.name, type.price).run();
    return json({ code }, 201);
  } catch (e) {
    await Promise.all(uploaded.map((key) => env.FILES.delete(key)));
    throw e;
  }
}

async function createManualOrder(request, env) {
  const body = await readJson(request, 12 * 1024);
  const name = String(body.name || "").trim();
  const contact = String(body.contact || "").trim();
  const type = String(body.type || "").trim();
  const detail = String(body.detail || "").trim();
  const price = Number(body.price);
  const paid = body.paid === true;
  if (!name || name.length > 30 || !contact || contact.length > 80
    || !type || type.length > 60 || !detail || detail.length > 1500
    || !Number.isInteger(price) || price < 0 || price > 10000000) {
    return error("กรอกชื่อ ช่องทางติดต่อ แบบงาน บรีฟ และราคาตรวจสอบก่อนบันทึก", 400);
  }
  let code = orderCode();
  while (await env.DB.prepare("SELECT code FROM orders WHERE code = ?").bind(code).first()) code = orderCode();
  const created = new Date().toLocaleDateString("th-TH", { day: "numeric", month: "short", year: "2-digit", timeZone: "Asia/Bangkok" });
  const order = {
    code, name, contact, type, price, detail, refs: [], slip: null,
    paid, status: paid ? 1 : 0, delivered: [], note: "", created,
    demo: false, manual: true,
  };
  await env.DB.prepare(`INSERT INTO orders (code, order_json, status, paid, customer_name, type_name, price)
    VALUES (?, ?, ?, ?, ?, ?, ?)`).bind(code, JSON.stringify(order), order.status, Number(paid), name, type, price).run();
  return json({ code }, 201);
}

async function getOrder(request, env) {
  if (await rateLimit(env, "lookup", request, 12, 900)) return error("ค้นหารหัสถี่เกินไป กรุณารอ 15 นาที", 429);
  const body = await readJson(request, 2048);
  const code = String(body.code || "").trim().toUpperCase();
  if (!/^SK-[A-HJ-NP-Z2-9]{16}$/.test(code)) return error("ไม่พบรหัสนี้ ตรวจรหัสแล้วลองอีกครั้ง", 404);
  const row = await env.DB.prepare("SELECT order_json FROM orders WHERE code = ?").bind(code).first();
  if (!row) return error("ไม่พบรหัสนี้ ตรวจรหัสแล้วลองอีกครั้ง", 404);
  const order = JSON.parse(row.order_json);
  const review = await env.DB.prepare("SELECT id FROM reviews WHERE order_code = ?").bind(code).first();
  return json({
    code, type: order.type, price: order.price, paid: order.paid, status: order.status,
    created: order.created || "", note: order.note, slip: order.slip ? { name: "แนบหลักฐานแล้ว" } : null,
    delivered: order.delivered.map((f) => ({ ...f, img: `/api/files/${encodeURIComponent(code)}/${encodeURIComponent(f.key)}` })),
    hasReview: Boolean(review),
  });
}

async function createReview(request, env) {
  if (await rateLimit(env, "review", request, 3, 3600)) return error("ส่งรีวิวถี่เกินไป กรุณาลองใหม่ภายหลัง", 429);
  const body = await readJson(request, 4096);
  const rawCode = String(body.code || "").trim().toUpperCase();
  const code = rawCode || null;
  const name = String(body.name || "").trim(), content = String(body.text || "").trim();
  const stars = Number(body.stars);
  if (!name || name.length > 30 || !content || content.length > 400 || !Number.isInteger(stars) || stars < 1 || stars > 5) return error("ตรวจข้อมูลรีวิวอีกครั้ง");
  if (code !== null) {
    if (!/^SK-[A-HJ-NP-Z2-9]{16}$/.test(code)) return error("รหัสคิวไม่ถูกต้อง", 400);
    const row = await env.DB.prepare("SELECT status FROM orders WHERE code = ?").bind(code).first();
    if (!row || row.status !== 4) return error("รีวิวได้หลังจากร้านส่งงานแล้วเท่านั้น", 403);
  }
  try {
    await env.DB.prepare("INSERT INTO reviews (id, order_code, display_name, stars, content, approved) VALUES (?, ?, ?, ?, ?, 1)")
      .bind(id(), code, name, stars, content).run();
  } catch {
    return error("ออเดอร์นี้ส่งรีวิวแล้ว", 409);
  }
  return json({ ok: true }, 201);
}

async function saveSnapshot(request, env) {
  const body = await readJson(request, MAX_SNAPSHOT);
  const shop = cleanShop(await convertMedia(env, body.shop || {}));
  const types = cleanTypes(await convertMedia(env, body.types || []));
  const sourceWorks = Array.isArray(body.works) ? body.works.map((work) =>
    work && typeof work === "object" && work.demo === true && DEMO_ART_KINDS.has(work.kind)
      ? { ...work, img: "" }
      : work) : body.works || [];
  const works = cleanWorks(await convertMedia(env, sourceWorks));
  if (shop.open && (!shop.qr || !shop.payNote || !shop.terms || !shop.privacy || !types.length)) {
    throw new Error("ก่อนเปิดรับคิว กรุณาตั้ง QR รายละเอียดโอน ราคา กฎร้าน และประกาศการใช้ข้อมูลลูกค้าให้ครบ");
  }
  await env.DB.prepare(`UPDATE site_state SET shop_json = ?, types_json = ?, works_json = ?, updated_at = CURRENT_TIMESTAMP WHERE id = 1`)
    .bind(JSON.stringify(shop), JSON.stringify(types), JSON.stringify(works)).run();
  return json({ shop, types, works });
}

async function adminOrder(request, env, code) {
  if (request.method === "DELETE") {
    const row = await env.DB.prepare("SELECT order_json FROM orders WHERE code = ?").bind(code).first();
    if (!row) return error("ไม่พบออเดอร์", 404);
    const order = JSON.parse(row.order_json);
    await env.DB.prepare("DELETE FROM orders WHERE code = ?").bind(code).run();
    await Promise.all([...(order.refs || []), order.slip, ...(order.delivered || [])].filter(Boolean).map((f) => env.FILES.delete(f.key)));
    return json({ ok: true });
  }
  const body = await readJson(request, 4096);
  const row = await env.DB.prepare("SELECT order_json FROM orders WHERE code = ?").bind(code).first();
  if (!row) return error("ไม่พบออเดอร์", 404);
  const order = JSON.parse(row.order_json);
  const paid = Boolean(body.paid);
  const status = Number(body.status);
  if (![-1, 0, 1, 2, 3, 4].includes(status) || (status > 0 && !paid)) return error("ยืนยันการรับเงินก่อนเลื่อนสถานะ", 400);
  order.paid = paid;
  order.status = status === 0 && paid ? 1 : status;
  order.note = String(body.note || "").trim().slice(0, 1000);
  await env.DB.prepare("UPDATE orders SET order_json = ?, status = ?, paid = ? WHERE code = ?")
    .bind(JSON.stringify(order), order.status, Number(paid), code).run();
  return json({ ok: true, order: await orderFiles(env, order) });
}

async function addDeliveries(request, env, code) {
  const row = await env.DB.prepare("SELECT order_json FROM orders WHERE code = ?").bind(code).first();
  if (!row) return error("ไม่พบออเดอร์", 404);
  const order = JSON.parse(row.order_json);
  if (!order.paid || order.status < 1) return error("ร้านยืนยันการชำระเงินก่อนส่งไฟล์งาน", 409);
  if (Number(request.headers.get("Content-Length") || 0) > 95 * 1024 * 1024) return error("ไฟล์รวมมีขนาดใหญ่เกินกำหนด", 413);
  const form = await request.formData();
  const files = form.getAll("files").filter((f) => f instanceof File && f.size > 0);
  if (!files.length || files.length > 6 || (order.delivered.length + files.length) > 12) return error("แนบไฟล์ส่งงานได้ไม่เกิน 6 ไฟล์ต่อครั้ง");
  const uploaded = [];
  try {
    const items = [];
    for (const f of files) { const item = await putImage(env, f, `private-${code}-deliver`); items.push(item); uploaded.push(item.key); }
    order.delivered = [...order.delivered, ...items];
    await env.DB.prepare("UPDATE orders SET order_json = ? WHERE code = ?").bind(JSON.stringify(order), code).run();
    return json({ delivered: order.delivered.map((f) => ({ ...f, img: `/api/files/${encodeURIComponent(code)}/${encodeURIComponent(f.key)}` })) });
  } catch (e) {
    await Promise.all(uploaded.map((key) => env.FILES.delete(key)));
    throw e;
  }
}

async function fileResponse(request, env, code, key) {
  const row = await env.DB.prepare("SELECT order_json FROM orders WHERE code = ?").bind(code).first();
  if (!row) return error("ไม่พบไฟล์", 404);
  const order = JSON.parse(row.order_json);
  const isAdmin = await hasSession(request, env);
  const belongsToOrder = [...(order.refs || []), order.slip, ...(order.delivered || [])].filter(Boolean).some((f) => f.key === key);
  const isDelivered = (order.delivered || []).some((f) => f.key === key);
  if (!belongsToOrder || (!isAdmin && !isDelivered)) return error("ไม่มีสิทธิ์เปิดไฟล์นี้", 403);
  const object = await env.FILES.get(key);
  if (!object) return error("ไม่พบไฟล์", 404);
  const name = [...(order.refs || []), order.slip, ...(order.delivered || [])].filter(Boolean).find((f) => f.key === key)?.name || "artwork";
  return new Response(object.body, { headers: secureHeaders({
    "Content-Type": object.httpMetadata?.contentType || "application/octet-stream",
    "Content-Length": String(object.size),
    "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(name)}`,
  }) });
}

async function publicMedia(env, key) {
  if (!/^public-[\da-f-]{36}\.(?:jpg|png|webp|gif)$/i.test(key)) return error("ไม่พบไฟล์", 404);
  const object = await env.FILES.get(key);
  if (!object) return error("ไม่พบไฟล์", 404);
  return new Response(object.body, { headers: secureHeaders({
    "Content-Type": object.httpMetadata?.contentType || "application/octet-stream",
    "Cache-Control": "public, max-age=86400",
  }) });
}

async function updateReview(request, env, reviewId) {
  if (request.method === "DELETE") {
    await env.DB.prepare("DELETE FROM reviews WHERE id = ?").bind(reviewId).run();
    return json({ ok: true });
  }
  const body = await readJson(request, 2048);
  await env.DB.prepare("UPDATE reviews SET approved = ?, reply = ? WHERE id = ?")
    .bind(body.approved ? 1 : 0, String(body.reply || "").slice(0, 500), reviewId).run();
  return json({ ok: true });
}

async function route(request, env) {
  const url = new URL(request.url), path = url.pathname;
  if (!path.startsWith("/api/") && !path.startsWith("/media/")) return env.ASSETS.fetch(request);
  if (path === "/api/health" && request.method === "GET") return json({ ready: configured(env) });
  if (!configured(env)) return error("ระบบหลังบ้านยังตั้งค่าไม่ครบ", 503);
  if (path === "/api/public/state" && request.method === "GET") return json(await publicState(env));
  if (path.startsWith("/media/") && request.method === "GET") return publicMedia(env, path.slice("/media/".length));

  if (path === "/api/admin/login" && request.method === "POST") {
    if (!validOrigin(request)) return error("คำขอไม่ถูกต้อง", 403);
    if (await rateLimit(env, "admin-login", request, 8, 900)) return error("ลองเข้าสู่ระบบถี่เกินไป กรุณารอ 15 นาที", 429);
    const body = await readJson(request, 2048);
    const candidate = String(body.password || "");
    if (!await verifyAdminPassword(env, candidate)) return error("รหัสผ่านไม่ถูกต้อง", 401);
    await clearRateLimit(env, "admin-login", request);
    const credentials = await env.DB.prepare("SELECT session_version FROM admin_credentials WHERE id = 1").first();
    const expires = Date.now() + 8 * 60 * 60 * 1000;
    const token = await sessionCookie(env, expires, Number(credentials?.session_version || 0));
    return json({ ok: true }, 200, { "Set-Cookie": `saiko_session=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=28800` });
  }
  if (path === "/api/admin/logout" && request.method === "POST") {
    if (!validOrigin(request)) return error("คำขอไม่ถูกต้อง", 403);
    return json({ ok: true }, 200, { "Set-Cookie": "saiko_session=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0" });
  }
  if (path === "/api/admin/session" && request.method === "GET") return json({ authenticated: await requireAdmin(request, env) });
  if (path.startsWith("/api/admin/") && !(await requireAdmin(request, env))) return error("กรุณาเข้าสู่ระบบหลังบ้าน", 401);
  if (path.startsWith("/api/") && request.method !== "GET" && !validOrigin(request)) return error("คำขอไม่ถูกต้อง", 403);

  if (path === "/api/admin/password" && request.method === "POST") {
    const body = await readJson(request, 4096);
    const currentPassword = String(body.currentPassword || "");
    const newPassword = String(body.newPassword || "");
    const confirmPassword = String(body.confirmPassword || "");
    if (!await verifyAdminPassword(env, currentPassword)) return error("รหัสผ่านปัจจุบันไม่ถูกต้อง", 401);
    if (newPassword.length < 16 || newPassword.length > 256) return error("รหัสผ่านใหม่ต้องยาว 16–256 ตัวอักษร", 400);
    if (newPassword !== confirmPassword) return error("ยืนยันรหัสผ่านใหม่ไม่ตรงกัน", 400);
    if (equalText(currentPassword, newPassword)) return error("รหัสผ่านใหม่ต้องต่างจากรหัสผ่านปัจจุบัน", 400);
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const saltText = encode(salt);
    const derived = await passwordHash(newPassword, salt);
    await env.DB.prepare(`INSERT INTO admin_credentials (id, password_salt, password_hash, session_version)
      VALUES (1, ?, ?, 1)
      ON CONFLICT(id) DO UPDATE SET password_salt = excluded.password_salt,
        password_hash = excluded.password_hash, session_version = admin_credentials.session_version + 1`)
      .bind(saltText, derived).run();
    return json({ ok: true }, 200, { "Set-Cookie": "saiko_session=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0" });
  }

  if (path === "/api/admin/state" && request.method === "GET") return json(await adminState(env));
  if (path === "/api/admin/state" && request.method === "PUT") return saveSnapshot(request, env);
  if (path === "/api/admin/orders/manual" && request.method === "POST") return createManualOrder(request, env);
  if (path === "/api/orders" && request.method === "POST") return createOrder(request, env);
  if (path === "/api/lookup" && request.method === "POST") return getOrder(request, env);
  if (path === "/api/reviews" && request.method === "POST") return createReview(request, env);

  let match = path.match(/^\/api\/admin\/orders\/(SK-[A-HJ-NP-Z2-9]{16})$/);
  if (match && ["PATCH", "DELETE"].includes(request.method)) return adminOrder(request, env, match[1]);
  match = path.match(/^\/api\/admin\/orders\/(SK-[A-HJ-NP-Z2-9]{16})\/deliveries$/);
  if (match && request.method === "POST") return addDeliveries(request, env, match[1]);
  match = path.match(/^\/api\/files\/(SK-[A-HJ-NP-Z2-9]{16})\/([\w.-]+)$/);
  if (match && request.method === "GET") return fileResponse(request, env, match[1], match[2]);
  match = path.match(/^\/api\/admin\/reviews\/([\w-]{1,80})$/);
  if (match && ["PUT", "DELETE"].includes(request.method)) return updateReview(request, env, match[1]);
  return error("ไม่พบ API นี้", 404);
}

export default {
  async fetch(request, env) {
    try {
      const response = await route(request, env);
      const headers = new Headers(response.headers);
      headers.set("X-Content-Type-Options", "nosniff");
      headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
      headers.set("X-Frame-Options", "DENY");
      headers.set("Permissions-Policy", 'camera=(), microphone=(), geolocation=(), autoplay=(self "https://www.youtube.com" "https://www.youtube-nocookie.com")');
      headers.set("Cross-Origin-Opener-Policy", "same-origin");
      headers.set("Strict-Transport-Security", "max-age=31536000");
      if (!headers.has("Content-Security-Policy")) headers.set("Content-Security-Policy", "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; script-src 'self' https://www.youtube.com https://s.ytimg.com; frame-src https://www.youtube.com https://www.youtube-nocookie.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https://i.ytimg.com; connect-src 'self'; upgrade-insecure-requests");
      return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
    } catch (e) {
      console.error("SAIKO request failed", e instanceof Error ? e.message : "unknown");
      return error("ระบบขัดข้องชั่วคราว กรุณาลองใหม่", 500);
    }
  },
};
