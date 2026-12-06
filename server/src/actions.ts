import { defineAction, z, type ActionsModule, type Ctx } from "@hatch/space-sdk";
import { asc, desc, eq } from "drizzle-orm";
import * as schema from "./schema";

const AREAS = [
  "family",
  "work",
  "agency",
  "label",
  "lifestyle",
  "social",
  "passive",
  "calendar",
  "samples",
] as const;

const agentOut = z.object({
  id: z.number(),
  name: z.string(),
  tier: z.enum(["primary", "second", "team"]),
  role: z.string(),
  focus: z.string(),
  reportsTo: z.string().nullable(),
  status: z.enum(["active", "standby"]),
  subscription: z.string(),
});

const taskOut = z.object({
  id: z.number(),
  title: z.string(),
  area: z.enum(AREAS),
  assignee: z.string(),
  status: z.enum(["todo", "doing", "done"]),
  due: z.string().nullable(),
  created_at: z.string(),
});

const messageOut = z.object({
  id: z.number(),
  body: z.string(),
  created_at: z.string(),
});

const calendarEventOut = z.object({
  id: z.number(),
  title: z.string(),
  start_at: z.string(),
  end_at: z.string().nullable(),
  location: z.string().nullable(),
  source: z.string(),
  checked_at: z.string(),
});

const dashboardResponse = z.object({
  agents: z.array(agentOut),
  tasks: z.array(taskOut),
  messages: z.array(messageOut),
  events: z.array(calendarEventOut),
  calendarStatus: z.enum(["connected", "not_connected"]),
});
type Dashboard = z.infer<typeof dashboardResponse>;

const okResponse = z.object({ ok: z.literal(true) });
type Ok = z.infer<typeof okResponse>;

async function loadDashboard(ctx: Ctx): Promise<Dashboard> {
  const db = ctx.db<typeof schema>();
  const [agentRows, taskRows, messageRows, eventRows] = await Promise.all([
    db
      .select()
      .from(schema.agents)
      .orderBy(asc(schema.agents.sortOrder), asc(schema.agents.id)),
    db.select().from(schema.tasks).orderBy(desc(schema.tasks.id)),
    db
      .select()
      .from(schema.chatMessages)
      .orderBy(desc(schema.chatMessages.id))
      .limit(100),
    db
      .select()
      .from(schema.calendarEvents)
      .orderBy(asc(schema.calendarEvents.startAt)),
  ]);
  return {
    agents: agentRows.map((a) => ({
      id: a.id,
      name: a.name,
      tier: a.tier,
      role: a.role,
      focus: a.focus,
      reportsTo: a.reportsTo,
      status: a.status,
      subscription: a.subscription,
    })),
    tasks: taskRows.map((t) => ({
      id: t.id,
      title: t.title,
      area: t.area,
      assignee: t.assignee,
      status: t.status,
      due: t.due,
      created_at: t.createdAt.toISOString(),
    })),
    messages: messageRows.map((m) => ({
      id: m.id,
      body: m.body,
      created_at: m.createdAt.toISOString(),
    })),
    events: eventRows.map((e) => ({
      id: e.id,
      title: e.title,
      start_at: e.startAt,
      end_at: e.endAt,
      location: e.location,
      source: e.source,
      checked_at: e.checkedAt.toISOString(),
    })),
    // "connected" means a read-only Google Calendar token is configured in
    // the server environment. No token, no fetch, no invented events.
    calendarStatus: process.env.GOOGLE_CALENDAR_ACCESS_TOKEN
      ? ("connected" as const)
      : ("not_connected" as const),
  };
}

export const Actions = {
  getDashboard: defineAction({
    description:
      "Returns the full Sofia Command OS dashboard: agents, tasks, and saved messages for Sofia.",
    request: z.object({}),
    response: dashboardResponse,
    async handler(ctx): Promise<Dashboard> {
      return loadDashboard(ctx);
    },
  }),

  seedCoreAgents: defineAction({
    description:
      "Seeds the two main agents (Sofi primary, Sary second) once, only if the agents table is empty.",
    request: z.object({}),
    response: okResponse,
    async handler(ctx): Promise<Ok> {
      const db = ctx.db<typeof schema>();
      const existing = await db
        .select({ id: schema.agents.id })
        .from(schema.agents)
        .limit(1);
      if (existing.length === 0) {
        await db.insert(schema.agents).values([
          {
            name: "Sofi",
            tier: "primary",
            role: "Primary agent · main contact",
            focus:
              "Real money-making moves and main work priorities — SimpleLend, remote work, the main income lanes.",
            reportsTo: null,
            status: "active",
            subscription: "Paid subscription — first",
            sortOrder: 1,
          },
          {
            name: "Sary",
            tier: "second",
            role: "Second main agent · main contact",
            focus:
              "Mom & family, lifestyle, and Sara's clothing sales. Side hustle: passive income and the ORO SUCIO music label.",
            reportsTo: "Sofi",
            status: "active",
            subscription: "Paid subscription — next",
            sortOrder: 2,
          },
        ]);
        ctx.invalidateQueries();
      }
      return { ok: true as const };
    },
  }),

  addAgent: defineAction({
    description: "Adds a team agent under Sofi or Sary.",
    request: z.object({
      name: z.string().trim().min(1).max(60),
      focus: z.string().trim().max(240).default(""),
      reportsTo: z.enum(["Sofi", "Sary"]).default("Sofi"),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const result = await db
        .insert(schema.agents)
        .values({
          name: args.name,
          tier: "team",
          role: "Team agent",
          focus: args.focus,
          reportsTo: args.reportsTo,
          status: "active",
          subscription: "Open-source only",
          sortOrder: 100,
        })
        .returning({ id: schema.agents.id });
      const inserted = result[0];
      if (!inserted) throw new Error("addAgent: insert returned no rows");
      ctx.invalidateQueries();
      return { id: inserted.id };
    },
  }),

  setAgentStatus: defineAction({
    description: "Sets an agent's status to active or standby.",
    request: z.object({
      id: z.number().int().positive(),
      status: z.enum(["active", "standby"]),
    }),
    response: okResponse,
    async handler(ctx, args): Promise<Ok> {
      const db = ctx.db<typeof schema>();
      await db
        .update(schema.agents)
        .set({ status: args.status })
        .where(eq(schema.agents.id, args.id));
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  deleteAgent: defineAction({
    description: "Deletes a team agent. The two main agents cannot be deleted.",
    request: z.object({ id: z.number().int().positive() }),
    response: okResponse,
    async handler(ctx, args): Promise<Ok> {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select({ tier: schema.agents.tier })
        .from(schema.agents)
        .where(eq(schema.agents.id, args.id))
        .limit(1);
      const row = rows[0];
      if (row && row.tier !== "team") {
        throw new Error("Sofi and Sary are the main agents and stay on the team.");
      }
      await db.delete(schema.agents).where(eq(schema.agents.id, args.id));
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  addTask: defineAction({
    description: "Adds a task to one of the Command OS areas.",
    request: z.object({
      title: z.string().trim().min(1).max(200),
      area: z.enum(AREAS).default("work"),
      assignee: z.string().trim().max(60).default(""),
      due: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, "Use a date like 2026-12-10")
        .optional(),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const result = await db
        .insert(schema.tasks)
        .values({
          title: args.title,
          area: args.area,
          assignee: args.assignee,
          status: "todo",
          due: args.due ?? null,
        })
        .returning({ id: schema.tasks.id });
      const inserted = result[0];
      if (!inserted) throw new Error("addTask: insert returned no rows");
      ctx.invalidateQueries();
      return { id: inserted.id };
    },
  }),

  setTaskStatus: defineAction({
    description: "Moves a task between to do, doing, and done.",
    request: z.object({
      id: z.number().int().positive(),
      status: z.enum(["todo", "doing", "done"]),
    }),
    response: okResponse,
    async handler(ctx, args): Promise<Ok> {
      const db = ctx.db<typeof schema>();
      await db
        .update(schema.tasks)
        .set({ status: args.status })
        .where(eq(schema.tasks.id, args.id));
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  deleteTask: defineAction({
    description: "Deletes a task.",
    request: z.object({ id: z.number().int().positive() }),
    response: okResponse,
    async handler(ctx, args): Promise<Ok> {
      const db = ctx.db<typeof schema>();
      await db.delete(schema.tasks).where(eq(schema.tasks.id, args.id));
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  postChatMessage: defineAction({
    description:
      "Saves a message for Sofia in the Command OS chat panel. It is stored only; it does not notify or message Sofia.",
    request: z.object({ body: z.string().trim().min(1).max(2000) }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const result = await db
        .insert(schema.chatMessages)
        .values({ body: args.body })
        .returning({ id: schema.chatMessages.id });
      const inserted = result[0];
      if (!inserted) throw new Error("postChatMessage: insert returned no rows");
      ctx.invalidateQueries();
      return { id: inserted.id };
    },
  }),

  deleteChatMessage: defineAction({
    description: "Deletes a saved message from the Sofia chat panel.",
    request: z.object({ id: z.number().int().positive() }),
    response: okResponse,
    async handler(ctx, args): Promise<Ok> {
      const db = ctx.db<typeof schema>();
      await db
        .delete(schema.chatMessages)
        .where(eq(schema.chatMessages.id, args.id));
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  refreshCalendarEvents: defineAction({
    description:
      "Reads the next 30 days of events from Google Calendar (read-only) and replaces the cached calendar events. Needs GOOGLE_CALENDAR_ACCESS_TOKEN in the server environment — a read-only token, never stored in the repo.",
    request: z.object({}),
    response: z.object({
      ok: z.literal(true),
      count: z.number(),
      checked_at: z.string(),
    }),
    async handler(ctx) {
      const token = process.env.GOOGLE_CALENDAR_ACCESS_TOKEN;
      if (!token) {
        throw new Error(
          "Calendar is not connected — set GOOGLE_CALENDAR_ACCESS_TOKEN in the server environment (read-only).",
        );
      }
      const now = new Date();
      const timeMin = now.toISOString();
      const timeMax = new Date(
        now.getTime() + 30 * 24 * 60 * 60 * 1000,
      ).toISOString();
      const url =
        "https://www.googleapis.com/calendar/v3/calendars/primary/events" +
        `?singleEvents=true&orderBy=startTime&maxResults=50&timeMin=${encodeURIComponent(timeMin)}&timeMax=${encodeURIComponent(timeMax)}`;
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        throw new Error(`Google Calendar returned ${res.status}`);
      }
      const data = (await res.json()) as {
        items?: Array<{
          summary?: string;
          start?: { dateTime?: string; date?: string };
          end?: { dateTime?: string; date?: string };
          location?: string;
        }>;
      };
      const checkedAt = new Date();
      const events = (data.items ?? [])
        .map((item) => ({
          title: item.summary ?? "(No title)",
          startAt: item.start?.dateTime ?? item.start?.date ?? null,
          endAt: item.end?.dateTime ?? item.end?.date ?? null,
          location: item.location ?? null,
        }))
        .filter(
          (e): e is { title: string; startAt: string; endAt: string | null; location: string | null } =>
            e.startAt !== null,
        );
      const db = ctx.db<typeof schema>();
      await db
        .delete(schema.calendarEvents)
        .where(eq(schema.calendarEvents.source, "Google Calendar"));
      if (events.length > 0) {
        await db.insert(schema.calendarEvents).values(
          events.map((e) => ({
            title: e.title,
            startAt: e.startAt,
            endAt: e.endAt,
            location: e.location,
            source: "Google Calendar",
            checkedAt,
          })),
        );
      }
      ctx.invalidateQueries();
      return {
        ok: true as const,
        count: events.length,
        checked_at: checkedAt.toISOString(),
      };
    },
  }),
} satisfies ActionsModule;
