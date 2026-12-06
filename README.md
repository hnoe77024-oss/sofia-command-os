# Sofia Command OS

Source snapshot packaged 2026-12-06 from the live Muse Space `sofia-command-os`.

## Plan

One hub for Alfredo's agent team, iPhone-style: tap a widget and that area opens inside the same space.

- **Sofi / Sofia** — primary boss and main contact; real money-making moves and main work priorities.
- **Sary** — second main agent; family, lifestyle, and Mom's (Sara's) clothing sales. Side hustle: passive income and the music label.
- **Team agents** — added under Sofi and Sary to handle hard tasks.
- Style: modern minimalist widgets, dark glass + mint, token-efficient, no fake numbers, no simulated replies.
- Budget: $0, open-source AI only; paid subscriptions only Sofi's and Sary's (Sofi's first).

## Structure

- `client/src/App.tsx` — the dashboard UI (agents, tasks, messages, code & prompts).
- `client/src/api.ts` — client calls to server actions.
- `client/src/theme.css` — styling.
- `server/src/actions.ts` — server actions (agents, tasks, chat messages).
- `server/src/schema.ts` — database schema.
- `drizzle/` — SQL migrations.
- `AGENTS.md`, `DATA-PLAN.md`, `space.json` — space metadata and data plan.

## Run / build

This is a Muse Space (Bun + React + TypeScript):

```sh
bun install
bun run typecheck
bun run build
```

Heads-up: `package.json` depends on `@hatch/space-sdk` from a local Muse path (`file:/opt/hatch/...`), so a standalone clone outside Muse will not install as-is. To run it outside Muse, replace that SDK dependency with your own server-action runtime or port `server/src/actions.ts` to your backend of choice. The UI and schema are plain React/TypeScript/Drizzle and port cleanly.

## Excluded from this zip

Live database (`app.db`), `node_modules`, build output (`dist`), audits, and caches. No secrets or credentials are included.

## Repo next step

GitHub is authorized; once an empty private repo named `sofia-command-os` is created and selected for Muse access, this same source snapshot can be pushed there as the first commit.
