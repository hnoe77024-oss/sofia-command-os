DROP TABLE IF EXISTS entries;
--> statement-breakpoint
CREATE TABLE agents (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  tier TEXT NOT NULL DEFAULT 'team',
  role TEXT NOT NULL DEFAULT '',
  focus TEXT NOT NULL DEFAULT '',
  reports_to TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  subscription TEXT NOT NULL DEFAULT 'Open-source only',
  sort_order INTEGER NOT NULL DEFAULT 100,
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  area TEXT NOT NULL DEFAULT 'work',
  assignee TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'todo',
  due TEXT,
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE chat_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  body TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
