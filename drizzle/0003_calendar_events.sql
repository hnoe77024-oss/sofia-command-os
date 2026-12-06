CREATE TABLE calendar_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  start_at TEXT NOT NULL,
  end_at TEXT,
  location TEXT,
  source TEXT NOT NULL DEFAULT 'Google Calendar',
  checked_at INTEGER NOT NULL
);
