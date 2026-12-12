-- The Nobody Club, D1 schema. Apply with: npx wrangler d1 execute nobody-club --file worker/schema.sql [--local|--remote]
CREATE TABLE IF NOT EXISTS members (
  number     INTEGER PRIMARY KEY,
  name       TEXT NOT NULL,
  whatsapp   TEXT NOT NULL UNIQUE,
  email      TEXT NOT NULL DEFAULT '',
  wants      TEXT NOT NULL DEFAULT '[]',
  guide      INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now')),
  ip_hash    TEXT NOT NULL DEFAULT ''
);
-- Nobody 001 is Mr Nobody, the founder. Numbers 002 to 018 are kept for the club to hand out by hand;
-- the first public join gets 019 (see the INSERT in worker/index.js).
INSERT OR IGNORE INTO members (number, name, whatsapp, email) VALUES (1, 'Mr Nobody', 'founder', 'reachthenobodyclub@gmail.com');

CREATE TABLE IF NOT EXISTS listings (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT NOT NULL,
  whatsapp   TEXT NOT NULL,
  email      TEXT NOT NULL DEFAULT '',
  crafts     TEXT NOT NULL DEFAULT '[]',
  area       TEXT NOT NULL DEFAULT '',
  languages  TEXT NOT NULL DEFAULT '',
  rate       TEXT NOT NULL,
  link       TEXT NOT NULL DEFAULT '',
  status     TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','hidden')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now')),
  ip_hash    TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS listings_status ON listings(status);

CREATE TABLE IF NOT EXISTS stage_requests (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT NOT NULL,
  whatsapp   TEXT NOT NULL,
  email      TEXT NOT NULL DEFAULT '',
  what       TEXT NOT NULL,
  link       TEXT NOT NULL DEFAULT '',
  note       TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now')),
  ip_hash    TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS hits (
  ip_hash TEXT NOT NULL,
  route   TEXT NOT NULL,
  at      INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS hits_lookup ON hits(ip_hash, route, at);
