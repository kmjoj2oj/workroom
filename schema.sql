CREATE TABLE IF NOT EXISTS asks (
  id TEXT PRIMARY KEY,
  nick TEXT,
  title TEXT,
  body TEXT,
  private INTEGER DEFAULT 0,
  salt TEXT,
  pw_hash TEXT,
  created_at INTEGER
);
CREATE INDEX IF NOT EXISTS asks_created ON asks (created_at);
