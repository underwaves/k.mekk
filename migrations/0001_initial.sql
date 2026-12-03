PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS site_state (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  shop_json TEXT NOT NULL,
  types_json TEXT NOT NULL,
  works_json TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS orders (
  code TEXT PRIMARY KEY,
  order_json TEXT NOT NULL,
  status INTEGER NOT NULL CHECK (status BETWEEN -1 AND 4),
  paid INTEGER NOT NULL DEFAULT 0 CHECK (paid IN (0, 1)),
  customer_name TEXT NOT NULL,
  type_name TEXT NOT NULL,
  price INTEGER NOT NULL CHECK (price >= 0),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  reviewed INTEGER NOT NULL DEFAULT 0 CHECK (reviewed IN (0, 1))
);
CREATE INDEX IF NOT EXISTS orders_queue_idx ON orders(status, created_at DESC);

CREATE TABLE IF NOT EXISTS reviews (
  id TEXT PRIMARY KEY,
  order_code TEXT NOT NULL UNIQUE REFERENCES orders(code) ON DELETE CASCADE,
  display_name TEXT NOT NULL,
  stars INTEGER NOT NULL CHECK (stars BETWEEN 1 AND 5),
  content TEXT NOT NULL,
  approved INTEGER NOT NULL DEFAULT 0 CHECK (approved IN (0, 1)),
  reply TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS reviews_public_idx ON reviews(approved, created_at DESC);

CREATE TABLE IF NOT EXISTS rate_limits (
  key TEXT PRIMARY KEY,
  attempts INTEGER NOT NULL DEFAULT 0,
  window_start INTEGER NOT NULL,
  blocked_until INTEGER NOT NULL DEFAULT 0
);

INSERT OR IGNORE INTO site_state (id, shop_json, types_json, works_json)
VALUES (
  1,
  '{"name":"SAIKO commission","desc":"ร้านรับวาดรูปคอมมิชชั่น เลือกแบบงาน ส่งเรฟ แล้วติดตามคิวได้ในเว็บเดียว","fbName":"Mekk Natthanicha","fbUrl":"","ig":"ssaikocms.official","logo":"","hero":"","open":false,"theme":"berry","custom":"#ef7f9f","colors":{},"qr":"","payNote":"","terms":"","privacy":"","pin":""}',
  '[]',
  '[]'
);
