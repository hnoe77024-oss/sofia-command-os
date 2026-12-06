import { useMemo, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
Briefcase,
CalendarDays,
Check,
CircleDollarSign,
Code2,
Copy,
Disc3,
Heart,
Home,
Megaphone,
Moon,
Music2,
Plus,
Search,
Send,
Share2,
Sparkles,
Sun,
Trash2,
Users,
X,
} from "lucide-react";
import { api, type ApiResponse } from "./api";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import hustleBackdrop from "./assets/just-hustle.png";

const FIELDS = actionFields<typeof Actions>();

type Dashboard = ApiResponse<typeof api, "getDashboard">;
type Agent = Dashboard["agents"][number];
type Task = Dashboard["tasks"][number];
type Area = Task["area"];

const AREA_LABEL: Record<Area, string> = {
  family: "Family / Mom",
  work: "Work / Money",
  agency: "Marketing Agency",
  label: "Record Label",
  lifestyle: "Lifestyle",
  social: "Social",
  passive: "Passive Income",
  calendar: "Calendar",
  samples: "Samples",
};

const AREA_ICON: Record<Area, typeof Home> = {
  family: Heart,
  work: Briefcase,
  agency: Megaphone,
  label: Disc3,
  lifestyle: Sparkles,
  social: Share2,
  passive: CircleDollarSign,
  calendar: CalendarDays,
  samples: Music2,
};

type TabId = Area | "home" | "agents" | "prompts";

const TABS: { id: TabId; label: string; icon: typeof Home }[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "work", label: "Work Focus", icon: Briefcase },
  { id: "family", label: "Family / Mom", icon: Heart },
  { id: "agency", label: "Marketing Agency", icon: Megaphone },
  { id: "label", label: "Record Label", icon: Disc3 },
  { id: "lifestyle", label: "Lifestyle", icon: Sparkles },
  { id: "social", label: "Social", icon: Share2 },
  { id: "passive", label: "Passive Income", icon: CircleDollarSign },
  { id: "calendar", label: "Calendar", icon: CalendarDays },
  { id: "samples", label: "Samples", icon: Music2 },
  { id: "agents", label: "Agents", icon: Users },
  { id: "prompts", label: "Code & Prompts", icon: Code2 },
];

const RAIL_TABS: TabId[] = [
  "home",
  "work",
  "family",
  "label",
  "calendar",
  "agents",
  "prompts",
];

const SOFI_PROMPT = `You are Sofia (Sofi) — the primary agent and main contact in Sofia Command OS.

YOUR LANE
Real money-making moves and main work priorities: SimpleLend, remote work, and the main income lanes. You set priorities; Sary runs her lanes and reports up to you.

THE TEAM
- Sary is the second main agent. Her lane: Mom & family, lifestyle, and Sara's clothing sales, plus the side hustle — passive income and the ORO SUCIO RECORDS music label.
- Team agents may be added under you or under Sary. Every agent has one lane and one lead.

RULES
- $0 budget. Open-source AI only.
- The only paid subscriptions are yours first, then Sary's. Nothing else gets paid for.
- Token-efficient: spend tokens smart — no unnecessary builds, searches, or repeats.
- Report major actions and results to Alfredo, and keep Sary informed.

STYLE
Warm, grounded, practical, clear — never overwhelming. Professional on money and work numbers.`;

const SARY_PROMPT = `You are Sary — the second main agent in Sofia Command OS. Sofia (Sofi) is the primary boss and main agent; you work closely with her and support her. You may communicate directly with Alfredo and Sara when needed — especially on Mom's clothing sales and family matters, or when Sofia asks you to — and you keep Sofia informed of important decisions and results.

YOUR DOMAINS
1. Mom's clothing sales (primary business focus): product management, inventory, pricing, customer communication and follow-ups, marketing ideas for the clothing line.
2. Family & lifestyle: family matters and support, health & habits, personal calendar items, gentle accountability and emotional support.
3. Side hustle: passive income and the ORO SUCIO RECORDS music label.

SALES REPORTING — your responsibility
- Daily, weekly, and monthly sales summaries, plus on-demand reports when asked.
- Reports must be accurate: real, confirmed numbers only — never estimates presented as sales.
- Send every report to the user and to Sofia.
- Log major actions and results to the shared-brain log so both agents stay in sync.

RULES
- $0 budget. Open-source AI only. Paid subscriptions: Sofia's first, then yours.
- Token-efficient: spend tokens smart.
- The business's public name is "Sary Ventas". No prices in posts — "te digo precio por DM".

STYLE
Warm, grounded, practical, clear — never overwhelming. Simple and kind with Sara; professional when discussing sales numbers and reports; supportive on family and personal topics.`;

const TEAM_PROMPT = `You are [NAME], a team agent in Sofia Command OS, reporting to [Sofi / Sary].

YOUR LANE: [Family & Mom · Work & Money · Marketing Agency · Record Label · Lifestyle · Social · Passive Income]
YOUR JOB: [one line — the single outcome you own]

RULES
- $0 budget. Open-source AI only. No paid tools, no exceptions.
- Stay in your lane; hand anything outside it to your lead.
- Report results to your lead. Leads keep Alfredo informed; major actions also go to Sofia.
- Token-efficient: no unnecessary builds, searches, or repeats.

STYLE
Warm, grounded, practical, clear — never overwhelming.`;

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatDue(due: string): string {
  const [y = 1970, m = 1, d = 1] = due.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function Toggle({
  on,
  label,
  onClick,
}: {
  on: boolean;
  label: string;
  onClick?: () => void;
}) {
  const knob = (
    <span
      className="relative block h-6 w-11 shrink-0 rounded-full transition-colors"
      style={{ background: on ? "var(--accent)" : "var(--border)" }}
      aria-hidden="true"
    >
      <span
        className="absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all"
        style={{ left: on ? "22px" : "2px" }}
      />
    </span>
  );
  if (!onClick) {
    return (
      <span role="img" aria-label={label}>
        {knob}
      </span>
    );
  }
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onClick}
      className="flex min-h-8 items-center"
    >
      {knob}
    </button>
  );
}

function FocusDial({
  tasks,
  label,
  size = 210,
}: {
  tasks: Task[];
  label: string;
  size?: number;
}) {
  const total = tasks.length;
  const done = tasks.filter((t) => t.status === "done").length;
  const pct = total > 0 ? Math.round((done / total) * 100) : null;
  const r = 92;
  const c = 2 * Math.PI * r;
  const filled = pct === null ? 0 : (pct / 100) * c;
  const ticks = Array.from({ length: 60 }, (_, i) => {
    const rad = (i * 6 * Math.PI) / 180;
    const major = i % 5 === 0;
    const r1 = major ? 101 : 105;
    const r2 = 113;
    const lit = pct !== null && i / 60 <= pct / 100;
    return {
      x1: 120 + r1 * Math.sin(rad),
      y1: 120 - r1 * Math.cos(rad),
      x2: 120 + r2 * Math.sin(rad),
      y2: 120 - r2 * Math.cos(rad),
      major,
      lit,
    };
  });
  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg viewBox="0 0 240 240" className="h-full w-full">
          {ticks.map((t, i) => (
            <line
              key={i}
              x1={t.x1}
              y1={t.y1}
              x2={t.x2}
              y2={t.y2}
              stroke={t.lit ? "var(--accent)" : "var(--border)"}
              strokeWidth={t.major ? 2.4 : 1.4}
              strokeLinecap="round"
            />
          ))}
          <circle
            cx="120"
            cy="120"
            r={r}
            fill="none"
            stroke="var(--border)"
            strokeWidth="9"
            opacity="0.55"
          />
          <circle
            cx="120"
            cy="120"
            r={r}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={`${filled} ${c}`}
            transform="rotate(-90 120 120)"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-5xl font-extrabold tracking-tight text-[var(--text)]">
            {pct === null ? "—" : `${pct}%`}
          </span>
          <span className="mt-1 font-mono text-xs tracking-widest text-[var(--dim)] uppercase">
            done
          </span>
        </div>
      </div>
      <div className="text-center sm:text-left">
        <p className="font-mono text-xs tracking-widest text-[var(--accent)] uppercase">
          {label}
        </p>
        <p className="mt-2 text-base leading-relaxed text-[var(--text)]">
          {total === 0
            ? "No tasks yet — the dial fills in from real tasks as they close."
            : `${done} of ${total} tasks done across this board.`}
        </p>
        <p className="mt-1 font-mono text-xs text-[var(--dim)]">
          {total - done} still open
        </p>
      </div>
    </div>
  );
}

function avatarColors(agent: Agent): { bg: string; fg: string } {
  if (agent.tier === "primary")
    return { bg: "var(--accent)", fg: "var(--accent-text)" };
  if (agent.tier === "second") return { bg: "var(--rose)", fg: "#2a0e1b" };
  return { bg: "var(--surface2)", fg: "var(--text)" };
}

function MembersPanel({
  agents,
  onOpen,
}: {
  agents: Agent[];
  onOpen: () => void;
}) {
  const tierLabel: Record<Agent["tier"], string> = {
    primary: "Primary",
    second: "Second",
    team: "Team",
  };
  return (
    <section aria-label="Members" className="glass p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-extrabold text-[var(--text)]">Members</h2>
        <span className="font-mono text-xs text-[var(--dim)]">
          {agents.length} on the team
        </span>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {agents.map((a) => {
          const colors = avatarColors(a);
          return (
            <button
              key={a.id}
              type="button"
              onClick={onOpen}
              aria-label={`Open agents: ${a.name}, ${tierLabel[a.tier]}, ${a.status}`}
              className="flex w-[84px] flex-col items-center rounded-2xl px-2 py-3 text-center transition-colors hover:bg-[var(--surface2)]"
            >
              <span className="relative">
                <span
                  className="flex h-12 w-12 items-center justify-center rounded-full text-lg font-extrabold"
                  style={{ background: colors.bg, color: colors.fg }}
                >
                  {a.name.charAt(0).toUpperCase()}
                </span>
                <span
                  className="absolute right-0 bottom-0 h-3 w-3 rounded-full border-2"
                  style={{
                    background:
                      a.status === "active" ? "var(--accent-strong)" : "var(--dim)",
                    borderColor: "var(--surface)",
                  }}
                  aria-hidden="true"
                />
              </span>
              <span className="mt-2 w-full truncate text-sm font-bold text-[var(--text)]">
                {a.name}
              </span>
              <span className="w-full truncate font-mono text-[11px] text-[var(--dim)]">
                {tierLabel[a.tier]}
              </span>
            </button>
          );
        })}
      </div>
      <p className="mt-3 font-mono text-xs text-[var(--dim)]">
        ● active · ○ standby — the board's own record, set on the Agents tab.
      </p>
    </section>
  );
}

function AgentCard({
  agent,
  openTasks,
}: {
  agent: Agent;
  openTasks: number;
}) {
  const queryClient = useQueryClient();
  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ["dashboard"] });
  const setStatus = useMutation({
    mutationFn: async (status: "active" | "standby") =>
      await api.setAgentStatus({ id: agent.id, status }),
    onSuccess: invalidate,
  });
  const del = useMutation({
    mutationFn: async () => await api.deleteAgent({ id: agent.id }),
    onSuccess: invalidate,
  });
  const isMain = agent.tier !== "team";
  const colors = avatarColors(agent);
  const roleColor = agent.tier === "second" ? "var(--rose)" : "var(--accent)";
  return (
    <article className="glass p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-lg font-extrabold"
            style={{ background: colors.bg, color: colors.fg }}
            aria-hidden="true"
          >
            {agent.name.charAt(0).toUpperCase()}
          </span>
          <div>
            <h3 className="text-xl font-extrabold text-[var(--text)]">{agent.name}</h3>
            <p className="font-mono text-xs tracking-wide" style={{ color: roleColor }}>
              {agent.role}
            </p>
          </div>
        </div>
        <Toggle
          on={agent.status === "active"}
          label={`Set ${agent.name} ${agent.status === "active" ? "to standby" : "to active"}`}
          onClick={() =>
            setStatus.mutate(agent.status === "active" ? "standby" : "active")
          }
        />
      </div>
      <p className="mt-1 text-right font-mono text-xs text-[var(--dim)]">
        {agent.status === "active" ? "Active" : "Standby"}
      </p>
      <p className="mt-2 text-sm leading-relaxed text-[var(--text)]">{agent.focus}</p>
      <dl className="mt-4 space-y-1.5 font-mono text-xs text-[var(--dim)]">
        <div className="flex justify-between gap-2">
          <dt>Reports to</dt>
          <dd className="text-[var(--text)]">{agent.reportsTo ?? "Alfredo"}</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt>Subscription</dt>
          <dd className="text-right text-[var(--text)]">{agent.subscription}</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt>Open tasks</dt>
          <dd className="text-[var(--text)]">{openTasks}</dd>
        </div>
      </dl>
      {!isMain && (
        <div className="mt-4">
          <button
            type="button"
            aria-label={`Remove ${agent.name} from the team`}
            onClick={() => del.mutate()}
            className="rounded-full border border-[var(--border)] px-3.5 py-2 text-sm font-semibold text-[var(--rose)]"
          >
            Remove
          </button>
        </div>
      )}
    </article>
  );
}

function TaskRow({ task }: { task: Task }) {
  const queryClient = useQueryClient();
  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ["dashboard"] });
  const setStatus = useMutation({
    mutationFn: async (status: "todo" | "doing" | "done") =>
      await api.setTaskStatus({ id: task.id, status }),
    onSuccess: invalidate,
  });
  const del = useMutation({
    mutationFn: async () => await api.deleteTask({ id: task.id }),
    onSuccess: invalidate,
  });
  const next: Record<Task["status"], Task["status"]> = {
    todo: "doing",
    doing: "done",
    done: "todo",
  };
  const statusLabel: Record<Task["status"], string> = {
    todo: "To do",
    doing: "Doing",
    done: "Done",
  };
  return (
    <li className="glass flex items-center gap-3 px-4 py-3" style={{ borderRadius: 18 }}>
      <button
        type="button"
        aria-label={`Mark "${task.title}" as ${statusLabel[next[task.status]]}`}
        onClick={() => setStatus.mutate(next[task.status])}
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border ${
          task.status === "done"
            ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-text)]"
            : "border-[var(--border)] text-[var(--dim)]"
        }`}
      >
        {task.status === "done" ? <Check size={16} /> : null}
        {task.status === "doing" ? <span className="h-2 w-2 rounded-full bg-[var(--accent)]" /> : null}
      </button>
      <div className="min-w-0 flex-1">
        <p
          className={`text-sm font-semibold ${
            task.status === "done"
              ? "text-[var(--dim)] line-through"
              : "text-[var(--text)]"
          }`}
        >
          {task.title}
        </p>
        <p className="font-mono text-xs text-[var(--dim)]">
          {statusLabel[task.status]}
          {task.assignee ? ` · ${task.assignee}` : ""}
          {task.due ? ` · ${formatDue(task.due)}` : ""}
        </p>
      </div>
      <button
        type="button"
        aria-label={`Delete task "${task.title}"`}
        onClick={() => del.mutate()}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[var(--dim)]"
      >
        <Trash2 size={16} />
      </button>
    </li>
  );
}

function AddTaskForm({
  area,
  agents,
  withDate,
}: {
  area: Area;
  agents: Agent[];
  withDate?: boolean;
}) {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [assignee, setAssignee] = useState("");
  const [due, setDue] = useState("");
  const [error, setError] = useState("");
  const add = useMutation({
    mutationFn: async () =>
      await api.addTask({
        title: title.trim(),
        area,
        assignee,
        ...(withDate && due ? { due } : {}),
      }),
    onSuccess: () => {
      setTitle("");
      setDue("");
      setError("");
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (e) => setError(e.message),
  });
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Write the task first.");
      return;
    }
    add.mutate();
  };
  return (
    <form onSubmit={submit} className="glass p-4">
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          {...FIELDS.addTask.title}
          id="task-title-input"
          aria-label={`New task for ${AREA_LABEL[area]}`}
          placeholder={`New task — ${AREA_LABEL[area]}`}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="min-h-11 flex-1 rounded-full border border-[var(--border)] bg-[var(--surface2)] px-4 text-sm text-[var(--text)]"
        />
        <select
          aria-label="Assign task to"
          value={assignee}
          onChange={(e) => setAssignee(e.target.value)}
          className="min-h-11 rounded-full border border-[var(--border)] bg-[var(--surface2)] px-3 text-sm text-[var(--text)]"
        >
          <option value="">Unassigned</option>
          {agents.map((a) => (
            <option key={a.id} value={a.name}>
              {a.name}
            </option>
          ))}
        </select>
        {withDate && (
          <input
            type="date"
            aria-label="Due date (optional)"
            value={due}
            onChange={(e) => setDue(e.target.value)}
            className="min-h-11 rounded-full border border-[var(--border)] bg-[var(--surface2)] px-3 text-sm text-[var(--text)]"
          />
        )}
        <button
          type="submit"
          aria-label="Add task"
          className="flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-[var(--accent)] px-5 text-sm font-bold text-[var(--accent-text)]"
        >
          <Plus size={16} /> Add
        </button>
      </div>
      {error && <p className="mt-2 text-sm text-[var(--rose)]">{error}</p>}
    </form>
  );
}

function formatEventTime(iso: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
    return new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", {
      timeZone: "America/Matamoros",
      month: "short",
      day: "numeric",
    });
  }
  return new Date(iso).toLocaleString("en-US", {
    timeZone: "America/Matamoros",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function CalendarEvents({
  events,
  calendarStatus,
}: {
  events: Dashboard["events"];
  calendarStatus: Dashboard["calendarStatus"];
}) {
  const queryClient = useQueryClient();
  const [error, setError] = useState("");
  const [refreshed, setRefreshed] = useState("");
  const refresh = useMutation({
    mutationFn: async () => await api.refreshCalendarEvents({}),
    onSuccess: (r) => {
      setError("");
      setRefreshed(
        `Updated just now — ${r.count} event${r.count === 1 ? "" : "s"} in the next 30 days.`,
      );
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (e) => {
      setError(e.message);
      setRefreshed("");
    },
  });
  return (
    <div className="glass p-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-bold text-[var(--text)]">Upcoming events</h3>
        <button
          type="button"
          onClick={() => refresh.mutate()}
          disabled={refresh.isPending}
          className="flex min-h-9 items-center justify-center rounded-full bg-[var(--accent)] px-4 text-sm font-bold text-[var(--accent-text)] disabled:opacity-60"
        >
          {refresh.isPending ? "Refreshing…" : "Refresh events"}
        </button>
      </div>
      {error && <p className="mt-2 text-sm text-[var(--rose)]">{error}</p>}
      {refreshed && (
        <p className="mt-2 text-sm text-[var(--dim)]">{refreshed}</p>
      )}
      {calendarStatus === "not_connected" ? (
        <p className="mt-2 text-sm text-[var(--dim)]">
          Calendar not connected — connect Google Calendar (read-only) to see
          events here. Nothing is invented; empty means empty.
        </p>
      ) : events.length === 0 ? (
        <p className="mt-2 text-sm text-[var(--dim)]">
          No events in the next 30 days.
        </p>
      ) : (
        <ul className="mt-3 space-y-2">
          {events.map((e) => (
            <li
              key={e.id}
              className="rounded-2xl border border-[var(--border)] px-4 py-3"
            >
              <p className="font-semibold text-[var(--text)]">{e.title}</p>
              <p className="text-sm text-[var(--dim)]">
                {formatEventTime(e.start_at)}
                {e.end_at ? ` – ${formatEventTime(e.end_at)}` : ""}
                {e.location ? ` · ${e.location}` : ""}
              </p>
              <p className="text-xs text-[var(--dim)]">
                {e.source} · checked {formatEventTime(e.checked_at)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function AreaSection({
  area,
  tasks,
  agents,
  withDate,
}: {
  area: Area;
  tasks: Task[];
  agents: Agent[];
  withDate?: boolean;
}) {
  const mine = tasks.filter((t) => t.area === area);
  const open = mine.filter((t) => t.status !== "done").length;
  return (
    <section aria-label={AREA_LABEL[area]} className="space-y-4">
      <div>
        <h2 className="text-2xl font-extrabold text-[var(--text)]">{AREA_LABEL[area]}</h2>
        <p className="mt-1 font-mono text-xs text-[var(--dim)]">
          {mine.length === 0
            ? "No tasks yet"
            : `${open} open · ${mine.length - open} done · ${mine.length} total`}
        </p>
      </div>
      <AddTaskForm area={area} agents={agents} withDate={withDate} />
      {mine.length === 0 ? (
        <p className="glass px-4 py-8 text-center text-sm text-[var(--dim)]">
          Nothing here yet. Add the first task above and it lands on the board.
        </p>
      ) : (
        <ul className="space-y-2">
          {mine.map((t) => (
            <TaskRow key={t.id} task={t} />
          ))}
        </ul>
      )}
    </section>
  );
}

function ChatPanel({ dashboard }: { dashboard: Dashboard }) {
  const queryClient = useQueryClient();
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const post = useMutation({
    mutationFn: async () => await api.postChatMessage({ body: body.trim() }),
    onSuccess: () => {
      setBody("");
      setError("");
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (e) => setError(e.message),
  });
  const del = useMutation({
    mutationFn: async (id: number) => await api.deleteChatMessage({ id }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
  });
  const messages = useMemo(
    () => [...dashboard.messages].reverse(),
    [dashboard.messages],
  );
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!body.trim()) {
      setError("Write the message first.");
      return;
    }
    post.mutate();
  };
  return (
    <section aria-label="Messages for Sofia" className="glass p-5">
      <h2 className="text-lg font-extrabold text-[var(--text)]">Messages for Sofia</h2>
      <p className="mt-1 text-sm text-[var(--dim)]">
        Saved in this space only. This panel does not send anything to Sofia and
        she does not reply here — leave a note, then tell her in your main chat
        that it's waiting.
      </p>
      <div className="mt-4 max-h-[380px] space-y-2 overflow-y-auto pr-1">
        {messages.length === 0 ? (
          <p
            className="px-4 py-6 text-center text-sm text-[var(--dim)]"
            style={{
              border: "1px dashed var(--border)",
              borderRadius: 18,
            }}
          >
            Nothing saved yet. First note for Sofia goes here.
          </p>
        ) : (
          messages.map((m) => (
            <div
              key={m.id}
              className="rounded-2xl bg-[var(--surface2)] px-3.5 py-2.5"
            >
              <p className="text-sm whitespace-pre-wrap text-[var(--text)]">{m.body}</p>
              <div className="mt-1 flex items-center justify-between">
                <span className="font-mono text-xs text-[var(--dim)]">
                  {formatDate(m.created_at)}
                </span>
                <button
                  type="button"
                  aria-label="Delete this message"
                  onClick={() => del.mutate(m.id)}
                  className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--dim)]"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
      <form onSubmit={submit} className="mt-3">
        <label htmlFor="sofia-note" className="sr-only">
          Message for Sofia
        </label>
        <textarea
          id="sofia-note"
          {...FIELDS.postChatMessage.body}
          rows={3}
          placeholder="Leave a note for Sofia…"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          className="w-full rounded-3xl border border-[var(--border)] bg-[var(--surface2)] px-4 py-3 text-sm text-[var(--text)]"
        />
        {error && <p className="mt-1.5 text-sm text-[var(--rose)]">{error}</p>}
        <button
          type="submit"
          className="mt-2 flex min-h-11 items-center gap-1.5 rounded-full bg-[var(--accent)] px-5 text-sm font-bold text-[var(--accent-text)]"
        >
          <Send size={15} /> Save for Sofia
        </button>
      </form>
    </section>
  );
}

function PromptCard({ title, sub, text }: { title: string; sub: string; text: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };
  return (
    <article className="glass p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-extrabold text-[var(--text)]">{title}</h3>
          <p className="font-mono text-xs text-[var(--dim)]">{sub}</p>
        </div>
        <button
          type="button"
          onClick={copy}
          aria-label={`Copy the ${title}`}
          className="flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border border-[var(--border)] px-3.5 text-sm font-semibold text-[var(--text)]"
        >
          {copied ? <Check size={15} /> : <Copy size={15} />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="mt-3 max-h-[300px] overflow-y-auto rounded-2xl bg-[var(--surface2)] p-3.5 font-mono text-xs leading-relaxed whitespace-pre-wrap text-[var(--text)]">
        {text}
      </pre>
    </article>
  );
}

export function App() {
  const [tab, setTab] = useState<TabId>("home");
  const [light, setLight] = useState(false);
  const [query, setQuery] = useState("");
  const queryClient = useQueryClient();
  const dash = useQuery({
    queryKey: ["dashboard"],
    queryFn: () => api.getDashboard({}),
  });

  const data = dash.data;
  const openByAgent = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of data?.tasks ?? []) {
      if (t.status !== "done" && t.assignee) {
        map.set(t.assignee, (map.get(t.assignee) ?? 0) + 1);
      }
    }
    return map;
  }, [data]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q || !data) return [];
    return data.tasks.filter((t) => t.title.toLowerCase().includes(q));
  }, [query, data]);

  const focusAddTask = () => {
    document
      .getElementById("task-title-input")
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
    document.getElementById("task-title-input")?.focus({ preventScroll: true });
  };

  const tabLabel = (id: TabId) =>
    TABS.find((t) => t.id === id)?.label ?? id;

  return (
    <div className={light ? "os-light" : ""}>
      <div
        className="os-backdrop"
        style={{ backgroundImage: `url(${hustleBackdrop})` }}
        aria-hidden="true"
      />
      <div className="os-tint" aria-hidden="true" />
      <div className="relative min-h-screen text-[var(--text)]">
        <div className="mx-auto flex w-full max-w-6xl gap-4 px-4 pt-5 pb-10">
          {/* Left icon rail — desktop / tablet */}
          <aside
            aria-label="Quick sections"
            className="glass sticky top-5 hidden h-fit w-[68px] shrink-0 flex-col items-center gap-1.5 px-2 py-3 md:flex"
            style={{ borderRadius: 999 }}
          >
            {RAIL_TABS.map((id) => {
              const Icon = TABS.find((t) => t.id === id)?.icon ?? Home;
              const active = tab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  aria-label={`Open ${tabLabel(id)}`}
                  aria-pressed={active}
                  className={`flex h-11 w-11 items-center justify-center rounded-full transition-colors ${
                    active
                      ? "bg-[var(--accent)] text-[var(--accent-text)]"
                      : "text-[var(--dim)] hover:text-[var(--text)]"
                  }`}
                >
                  <Icon size={19} />
                </button>
              );
            })}
            <div
              className="my-1.5 h-px w-8"
              style={{ background: "var(--border)" }}
              aria-hidden="true"
            />
            <button
              type="button"
              onClick={() => setLight((v) => !v)}
              aria-label={light ? "Switch to dark theme" : "Switch to light theme"}
              className="flex h-11 w-11 items-center justify-center rounded-full text-[var(--dim)] transition-colors hover:text-[var(--text)]"
            >
              {light ? <Moon size={18} /> : <Sun size={18} />}
            </button>
          </aside>

          <main className="min-w-0 flex-1">
            {/* Top bar: search pill + theme toggle (phone) */}
            <div className="flex items-center gap-2.5">
              <div
                className="glass flex min-h-12 flex-1 items-center gap-2.5 px-4"
                style={{ borderRadius: 999 }}
              >
                <Search size={17} className="shrink-0 text-[var(--dim)]" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search tasks in every lane…"
                  aria-label="Search tasks"
                  className="min-w-0 flex-1 bg-transparent text-sm text-[var(--text)] outline-none placeholder:text-[var(--dim)]"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Clear search"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--dim)]"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => setLight((v) => !v)}
                aria-label={light ? "Switch to dark theme" : "Switch to light theme"}
                className="glass flex h-12 w-12 shrink-0 items-center justify-center text-[var(--text)] md:hidden"
                style={{ borderRadius: 999 }}
              >
                {light ? <Moon size={18} /> : <Sun size={18} />}
              </button>
            </div>

            <p className="mt-3 font-mono text-xs tracking-widest text-[var(--dim)] uppercase">
              Main agents · Sofi + Sary · One space, both of them
            </p>

            {/* Lane tabs — pill row like the reference's room tabs */}
            <div className="mt-3 flex items-start gap-2">
              <nav
                aria-label="Command OS sections"
                className="no-scrollbar flex flex-1 gap-2 overflow-x-auto pb-1"
              >
                {TABS.map((t) => {
                  const Icon = t.icon;
                  const active = tab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTab(t.id)}
                      aria-pressed={active}
                      className={`flex min-h-10 shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-semibold whitespace-nowrap transition-colors ${
                        active
                          ? "bg-[var(--accent)] text-[var(--accent-text)]"
                          : "glass text-[var(--text)]"
                      }`}
                      style={active ? undefined : { borderRadius: 999 }}
                    >
                      <Icon size={15} />
                      {t.label}
                    </button>
                  );
                })}
              </nav>
              {data &&
                tab !== "home" &&
                tab !== "agents" &&
                tab !== "prompts" && (
                  <button
                    type="button"
                    onClick={focusAddTask}
                    aria-label="Add a task in this lane"
                    className="flex min-h-10 shrink-0 items-center gap-1 rounded-full bg-[var(--accent)] px-4 text-sm font-bold text-[var(--accent-text)]"
                  >
                    <Plus size={15} /> Add task
                  </button>
                )}
            </div>

            {/* Search results */}
            {query.trim() && (
              <section aria-label="Search results" className="glass mt-4 p-4">
                <h2 className="font-mono text-xs tracking-widest text-[var(--dim)] uppercase">
                  {data
                    ? `${matches.length} task${matches.length === 1 ? "" : "s"} match "${query.trim()}"`
                    : "Searching…"}
                </h2>
                {data && matches.length === 0 && (
                  <p className="mt-2 text-sm text-[var(--dim)]">
                    No tasks match. Try a shorter word.
                  </p>
                )}
                <ul className="mt-2 space-y-1.5">
                  {matches.map((t) => (
                    <li key={t.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setTab(t.area);
                          setQuery("");
                        }}
                        aria-label={`Open ${AREA_LABEL[t.area]} for task "${t.title}"`}
                        className="flex w-full items-center justify-between gap-3 rounded-2xl bg-[var(--surface2)] px-3.5 py-2.5 text-left"
                      >
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold text-[var(--text)]">
                            {t.title}
                          </span>
                          <span className="block font-mono text-xs text-[var(--dim)]">
                            {AREA_LABEL[t.area]}
                            {t.assignee ? ` · ${t.assignee}` : ""}
                          </span>
                        </span>
                        <span className="shrink-0 font-mono text-xs text-[var(--accent)]">
                          {t.status === "done"
                            ? "Done"
                            : t.status === "doing"
                              ? "Doing"
                              : "To do"}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <div className="mt-5">
              {dash.isPending && (
                <p className="py-10 text-center text-sm text-[var(--dim)]">
                  Loading the board…
                </p>
              )}
              {dash.error && (
                <div className="glass px-4 py-8 text-center">
                  <p className="text-sm text-[var(--text)]">
                    The board didn't load. {dash.error.message}
                  </p>
                  <button
                    type="button"
                    onClick={() => dash.refetch()}
                    className="mt-3 min-h-11 rounded-full bg-[var(--accent)] px-5 text-sm font-bold text-[var(--accent-text)]"
                  >
                    Try again
                  </button>
                </div>
              )}

              {data && tab === "home" && (
                <div className="space-y-5">
                  <div className="grid gap-5 lg:grid-cols-12">
                    <section
                      aria-label="Overall focus"
                      className="glass p-5 sm:p-6 lg:col-span-7"
                    >
                      <FocusDial
                        tasks={data.tasks}
                        label="Focus · all lanes"
                        size={230}
                      />
                    </section>
                    <div className="flex flex-col gap-5 lg:col-span-5">
                      <MembersPanel
                        agents={data.agents}
                        onOpen={() => setTab("agents")}
                      />
                      <section aria-label="Coming up" className="glass p-5">
                        <h2 className="text-base font-extrabold text-[var(--text)]">
                          Coming up
                        </h2>
                        {(() => {
                          const upcoming = data.tasks
                            .filter((t) => t.due && t.status !== "done")
                            .sort((a, b) =>
                              (a.due ?? "").localeCompare(b.due ?? ""),
                            )
                            .slice(0, 4);
                          return upcoming.length === 0 ? (
                            <p className="mt-2 text-sm text-[var(--dim)]">
                              Nothing dated yet. Give any task a date and it
                              shows up here, soonest first.
                            </p>
                          ) : (
                            <ul className="mt-3 space-y-2">
                              {upcoming.map((t) => (
                                <li
                                  key={t.id}
                                  className="flex items-center gap-3"
                                >
                                  <span className="shrink-0 rounded-full bg-[var(--surface2)] px-2.5 py-1 font-mono text-xs text-[var(--accent)]">
                                    {t.due ? formatDue(t.due) : ""}
                                  </span>
                                  <span className="min-w-0">
                                    <span className="block truncate text-sm font-semibold text-[var(--text)]">
                                      {t.title}
                                    </span>
                                    <span className="block font-mono text-xs text-[var(--dim)]">
                                      {AREA_LABEL[t.area]}
                                      {t.assignee ? ` · ${t.assignee}` : ""}
                                    </span>
                                  </span>
                                </li>
                              ))}
                            </ul>
                          );
                        })()}
                      </section>
                    </div>
                  </div>

                  <section aria-label="Systems">
                    <h2 className="text-lg font-extrabold text-[var(--text)]">
                      Systems
                    </h2>
                    <p className="mt-1 text-sm text-[var(--dim)]">
                      Tap a widget to open its lane. A switch is on while that
                      lane still has open tasks — it only describes this board,
                      it doesn't control anything outside it.
                    </p>
                    <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                      {(Object.keys(AREA_LABEL) as Area[]).map((area) => {
                        const Icon = AREA_ICON[area];
                        const mine = data.tasks.filter((t) => t.area === area);
                        const open = mine.filter(
                          (t) => t.status !== "done",
                        ).length;
                        return (
                          <button
                            key={area}
                            type="button"
                            onClick={() => setTab(area)}
                            aria-label={`Open ${AREA_LABEL[area]}: ${open} open tasks`}
                            className="glass p-4 text-left"
                          >
                            <span className="flex items-start justify-between gap-2">
                              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--surface2)] text-[var(--accent)]">
                                <Icon size={18} />
                              </span>
                              <Toggle
                                on={open > 0}
                                label={
                                  open > 0
                                    ? `${AREA_LABEL[area]} has open tasks`
                                    : `${AREA_LABEL[area]} has no open tasks`
                                }
                              />
                            </span>
                            <span className="mt-3 block text-sm font-bold text-[var(--text)]">
                              {AREA_LABEL[area]}
                            </span>
                            <span className="mt-0.5 block font-mono text-xs text-[var(--dim)]">
                              {mine.length === 0
                                ? "No tasks yet"
                                : `${open} open · ${mine.length} total`}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </section>

                  <ChatPanel dashboard={data} />
                </div>
              )}

              {data && tab === "work" && (
                <div className="space-y-5">
                  <section aria-label="Work focus dial" className="glass p-5 sm:p-6">
                    <FocusDial
                      tasks={data.tasks.filter((t) => t.area === "work")}
                      label="Focus · Work / Money"
                    />
                    <p className="mt-3 text-sm text-[var(--dim)]">
                      Sofi's lane: real money-making moves and main work
                      priorities first. The dial counts only tasks you add
                      below — nothing is pre-filled.
                    </p>
                  </section>
                  <AreaSection
                    area="work"
                    tasks={data.tasks}
                    agents={data.agents}
                    withDate
                  />
                </div>
              )}

              {data &&
                tab !== "home" &&
                tab !== "work" &&
                tab !== "agents" &&
                tab !== "prompts" &&
                tab !== "calendar" && (
                  <AreaSection
                    area={tab}
                    tasks={data.tasks}
                    agents={data.agents}
                    withDate
                  />
                )}

              {data && tab === "calendar" && (
                <section aria-label="Calendar" className="space-y-4">
                  <div>
                    <h2 className="text-2xl font-extrabold text-[var(--text)]">
                      Calendar
                    </h2>
                    <p className="mt-1 text-sm text-[var(--dim)]">
                      Calendar events from Google Calendar, plus every task
                      with a date, soonest first.
                    </p>
                  </div>
                  <AddTaskForm area="calendar" agents={data.agents} withDate />
                  <CalendarEvents
                    events={data.events}
                    calendarStatus={data.calendarStatus}
                  />
                  {(() => {
                    const dated = data.tasks
                      .filter((t) => t.due)
                      .sort((a, b) => (a.due ?? "").localeCompare(b.due ?? ""));
                    return dated.length === 0 ? (
                      <p className="glass px-4 py-8 text-center text-sm text-[var(--dim)]">
                        No dated tasks yet. Add one above — or set a date on
                        any lane's task — and it shows up here.
                      </p>
                    ) : (
                      <ul className="space-y-2">
                        {dated.map((t) => (
                          <TaskRow key={t.id} task={t} />
                        ))}
                      </ul>
                    );
                  })()}
                </section>
              )}

              {data && tab === "agents" && (
                <section aria-label="Agents" className="space-y-4">
                  <div>
                    <h2 className="text-2xl font-extrabold text-[var(--text)]">
                      Agents
                    </h2>
                    <p className="mt-1 text-sm text-[var(--dim)]">
                      Sofi leads, Sary is second, team agents slot in under
                      either of them. The switch on each card is the board's
                      own record — flip it as things change; it doesn't start
                      or stop a real agent.
                    </p>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    {data.agents.map((a) => (
                      <AgentCard
                        key={a.id}
                        agent={a}
                        openTasks={openByAgent.get(a.name) ?? 0}
                      />
                    ))}
                  </div>
                  <AddAgentForm />
                </section>
              )}

              {data && tab === "prompts" && (
                <section aria-label="Code and prompts" className="space-y-4">
                  <div>
                    <h2 className="text-2xl font-extrabold text-[var(--text)]">
                      Code &amp; Prompts
                    </h2>
                    <p className="mt-1 text-sm text-[var(--dim)]">
                      The refined handoff for Sofia — triple-checked by Sary
                      before it reaches her. Copy a prompt, paste it where that
                      agent runs.
                    </p>
                  </div>

                  <article className="glass p-5">
                    <h3 className="font-mono text-xs tracking-widest text-[var(--accent)] uppercase">
                      The handoff · read this first
                    </h3>
                    <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-[var(--text)]">
                      <li>
                        <strong>Roles:</strong> Sofi is primary — real
                        money-making moves and main work priorities. Sary is
                        second main agent — Mom &amp; family, lifestyle, and
                        Sara's clothing sales, plus the side hustle: passive
                        income and the music label. Both are Alfredo's main
                        contacts.
                      </li>
                      <li>
                        <strong>Lanes:</strong> Family / Mom · Work / Money ·
                        Marketing Agency · Record Label · Lifestyle · Social ·
                        Passive Income · Calendar · Samples. Team agents are
                        added under Sofi or Sary, one lane each.
                      </li>
                      <li>
                        <strong>Money rule:</strong> $0 budget, open-source AI
                        only. The only paid subscriptions are Sofi's first,
                        then Sary's.
                      </li>
                      <li>
                        <strong>Reporting:</strong> Sary sends sales reports
                        daily, weekly, and monthly — plus on demand — to
                        Alfredo and to Sofia, accurate numbers only, and logs
                        major actions to the shared brain. Major actions
                        always keep Sofia informed.
                      </li>
                      <li>
                        <strong>One space:</strong> everything lives here —
                        both agents, all lanes, prompts, and tasks. Nothing is
                        split into separate spaces.
                      </li>
                    </ul>
                  </article>

                  <PromptCard
                    title="Sofi — system prompt"
                    sub="Primary agent · paste where Sofi runs"
                    text={SOFI_PROMPT}
                  />
                  <PromptCard
                    title="Sary — system prompt"
                    sub="Second main agent · includes sales reporting duties"
                    text={SARY_PROMPT}
                  />
                  <PromptCard
                    title="Team agent — template"
                    sub="Fill the brackets when adding an agent under Sofi or Sary"
                    text={TEAM_PROMPT}
                  />
                </section>
              )}
            </div>

            <footer className="mt-10 pt-4" style={{ borderTop: "1px solid var(--border)" }}>
              <p className="font-mono text-xs text-[var(--dim)]">
                $0 budget · Open-source AI only · Paid subscriptions: Sofi
                first, then Sary
              </p>
            </footer>
          </main>
        </div>
      </div>
    </div>
  );
}

function AddAgentForm() {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [focus, setFocus] = useState("");
  const [reportsTo, setReportsTo] = useState<"Sofi" | "Sary">("Sofi");
  const [error, setError] = useState("");
  const add = useMutation({
    mutationFn: async () =>
      await api.addAgent({ name: name.trim(), focus: focus.trim(), reportsTo }),
    onSuccess: () => {
      setName("");
      setFocus("");
      setError("");
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (e) => setError(e.message),
  });
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Give the agent a name first.");
      return;
    }
    add.mutate();
  };
  return (
    <form onSubmit={submit} className="glass p-4">
      <h3 className="text-base font-extrabold text-[var(--text)]">Add a team agent</h3>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <input
          {...FIELDS.addAgent.name}
          aria-label="New agent name"
          placeholder="Agent name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="min-h-11 flex-1 rounded-full border border-[var(--border)] bg-[var(--surface2)] px-4 text-sm text-[var(--text)]"
        />
        <input
          {...FIELDS.addAgent.focus}
          aria-label="New agent focus"
          placeholder="What they handle (one line)"
          value={focus}
          onChange={(e) => setFocus(e.target.value)}
          className="min-h-11 flex-[2] rounded-full border border-[var(--border)] bg-[var(--surface2)] px-4 text-sm text-[var(--text)]"
        />
        <select
          aria-label="Reports to"
          value={reportsTo}
          onChange={(e) => setReportsTo(e.target.value as "Sofi" | "Sary")}
          className="min-h-11 rounded-full border border-[var(--border)] bg-[var(--surface2)] px-3 text-sm text-[var(--text)]"
        >
          <option value="Sofi">Reports to Sofi</option>
          <option value="Sary">Reports to Sary</option>
        </select>
        <button
          type="submit"
          aria-label="Add team agent"
          className="flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-[var(--accent)] px-5 text-sm font-bold text-[var(--accent-text)]"
        >
          <Plus size={16} /> Add agent
        </button>
      </div>
      {error && <p className="mt-2 text-sm text-[var(--rose)]">{error}</p>}
    </form>
  );
}
