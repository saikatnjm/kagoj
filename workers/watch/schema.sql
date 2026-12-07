-- Latest state of each watched page (items = JSON [{t,u,at}], at = first seen ms, 0 = baseline)
CREATE TABLE IF NOT EXISTS targets (
  id TEXT PRIMARY KEY,
  items TEXT NOT NULL DEFAULT '[]',
  ok INTEGER NOT NULL DEFAULT 0,
  error TEXT,
  checked_at INTEGER NOT NULL DEFAULT 0,
  changed_at INTEGER NOT NULL DEFAULT 0
);
-- Browser push subscriptions; targets = comma-separated target ids
CREATE TABLE IF NOT EXISTS subs (
  endpoint TEXT PRIMARY KEY,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  targets TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
-- Pushes waiting to be sent (the free plan allows ~50 outgoing requests per run)
CREATE TABLE IF NOT EXISTS outbox (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  endpoint TEXT NOT NULL,
  payload TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

-- tiny key/value: last_run (one write per run instead of one per target)
CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT NOT NULL);
