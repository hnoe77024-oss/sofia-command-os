# Sofia Command OS — Master Prompt and Build Spec

Prepared 2026-12-06 for Alfredo, Sofi, and Sary. Use after Sofi finishes her current implementation. Do not rebuild the whole dashboard from this file; update the existing spaces/areas in small, verified steps.

## Copy-paste prompt

Build and maintain Sofia Command OS as Alfredo's personal agent phone: one hub where each widget opens a full app area inside the same space, so work, agency, email, pipeline, money, family, Mom's sales, social, calendar, passive income, and music are no longer scattered across places.

### Priority order

1. Main job and money pipeline first.
2. Family and Mom's clothing sales second.
3. Side baskets third: passive income, music, social, assets/crypto learning, and experiments.

### Roles

- Sofi is the primary boss/main contact for money-making moves, main work, agency, email, and pipeline.
- Sary is the second main agent for family, lifestyle, Mom's clothing sales, and side-hustle support.
- Team bots are added only for narrow, repetitive, proven jobs under Sofi or Sary.
- Alfredo approves anything that sends, posts, spends, trades, lends/gives money, changes records, or contacts people.

### Rules

- Real data only. No fake numbers, simulated replies, or invented agent status.
- Every number shows its source and date/time checked.
- Public GitHub repo holds code and non-private specs only. No secrets, customer details, family private details, account numbers, or private finance records in the public repo.
- Read-only first. Automate one repetitive job at a time, with logs, approval checkpoints, and a way to undo/stop it.
- Token-efficient: one owner per task, freeze the spec before building, reuse saved prompts, and use keep/change/remove feedback instead of restarting.
- $0/open-source first. Paid subscriptions only Sofi first, Sary next, unless Alfredo explicitly changes the rule.

## Phone-style app areas

### Home / Today

Top 3 priorities, calendar today, money pipeline snapshot, urgent approvals, and one next action per lane. Main job widget is largest. Side baskets stay smaller until they prove income.

### Work / Main Job

Leads, follow-ups, appointments, pipeline stages, expected money, blockers, and next call/message draft. Owner: Sofi. Alfredo approves sends and commitments.

### Agency / Email

Inbox triage by money impact: client, lead, bill, urgent, FYI. Draft replies only until Alfredo approves sending. Track promised follow-ups so nothing falls through.

### Pipeline / CRM

One shared task/lead list with owner, status, due date, next action, source, and money value if known. GitHub Issues/Projects can hold non-private build tasks; private customer/lead details stay out of the public repo.

### Money / Budget

Alfredo controls his money. Agents track, warn, and suggest; they do not control spending. Buckets: bills, business, family, giving/helping, investing/assets, entertainment/gambling cap, emergency cushion. Before giving/lending money, show: current cushion, upcoming bills, amount requested, and a pause option. Provide a kind script Alfredo can use, such as: "Let me check my budget first and I'll get back to you."

Gambling, if tracked, is entertainment with a hard cap, net win/loss and time logged, no chasing losses, and no using loopholes/exploits. If a gap is found, report/close it; do not build income on it.

Crypto/trading starts as learning and paper tracking. No trades without Alfredo's explicit approval, no leverage at the start, separate risk bucket, written max loss per idea, and plain-language risk notes.

### Family / Mom Sales

Sara's catalog, inventory, pending payments, Live follow-up, family calendar, and simple old-school views for Sara. Owner: Sary. Keep Sara's view simple: one thing per screen, big photo/name/total/buttons.

### Social / Content

Content calendar, drafts, approvals, post status, and results. No auto-posting until Alfredo approves the rhythm and exact copy/media.

### Passive Income / Music

Idea evaluation, test budget, time/token limit, expected first dollar, and kill/continue decision date. Music pipeline stays separate from main-job money until it earns.

### Calendar

Work, family, sales, bills, and follow-ups in one view with timezone America/Matamoros unless an event says otherwise.

### Agents / Tasks

Sofi, Sary, and team bots with lane, current task, status, last result, and approval needed. No simulated activity. Empty means empty.

## Build order after Sofi's current pass

1. Add STATUS.md: current version, what works, what is not connected, next 3 steps.
2. Add GitHub labels/templates for Sofi, Sary, work, agency, money, family, music, bug, and approval-needed.
3. Add CI checks: typecheck and build on every push/pull request.
4. Freeze the app-area list and data fields before adding features.
5. Connect read-only data one source at a time: calendar, sales log, money tracker, email triage.
6. Add daily brief: main job first, money pipeline, family/Mom, side baskets, approvals.
7. Add approval log for sends/posts/spend/trades/gifts.
8. Only then evaluate Mastra + Ollama or CrewAI for narrow team bots.

## Prompt template for every new feature

- Goal:
- For:
- Owner: Sofi / Sary / team bot
- Must have:
- Never:
- Looks like: [image or link; copy layout/colors, ignore content]
- Data source:
- Approval needed before:
- Done when:
- First step: ask questions if anything is unclear, then build the smallest version.

## Feedback format

- Keep:
- Change:
- Remove:
