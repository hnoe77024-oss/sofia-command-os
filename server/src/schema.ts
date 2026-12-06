import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const agents = sqliteTable("agents", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  tier: text("tier", { enum: ["primary", "second", "team"] })
    .notNull()
    .default("team"),
  role: text("role").notNull().default(""),
  focus: text("focus").notNull().default(""),
  reportsTo: text("reports_to"),
  status: text("status", { enum: ["active", "standby"] })
    .notNull()
    .default("active"),
  subscription: text("subscription").notNull().default("Open-source only"),
  sortOrder: integer("sort_order").notNull().default(100),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const tasks = sqliteTable("tasks", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  area: text("area", {
    enum: [
      "family",
      "work",
      "agency",
      "label",
      "lifestyle",
      "social",
      "passive",
      "calendar",
      "samples",
    ],
  })
    .notNull()
    .default("work"),
  assignee: text("assignee").notNull().default(""),
  status: text("status", { enum: ["todo", "doing", "done"] })
    .notNull()
    .default("todo"),
  due: text("due"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const chatMessages = sqliteTable("chat_messages", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  body: text("body").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const calendarEvents = sqliteTable("calendar_events", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  startAt: text("start_at").notNull(),
  endAt: text("end_at"),
  location: text("location"),
  source: text("source").notNull().default("Google Calendar"),
  checkedAt: integer("checked_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});
