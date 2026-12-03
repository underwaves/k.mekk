CREATE TABLE IF NOT EXISTS reviews_new (
  id TEXT PRIMARY KEY,
  order_code TEXT UNIQUE REFERENCES orders(code) ON DELETE SET NULL,
  display_name TEXT NOT NULL,
  stars INTEGER NOT NULL CHECK (stars BETWEEN 1 AND 5),
  content TEXT NOT NULL,
  approved INTEGER NOT NULL DEFAULT 0 CHECK (approved IN (0, 1)),
  reply TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO reviews_new (id, order_code, display_name, stars, content, approved, reply, created_at)
SELECT id, order_code, display_name, stars, content, approved, reply, created_at FROM reviews;

DROP TABLE reviews;
ALTER TABLE reviews_new RENAME TO reviews;
CREATE INDEX IF NOT EXISTS reviews_public_idx ON reviews(approved, created_at DESC);
