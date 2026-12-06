# Sofia Command OS — STATUS

> Draft for Alfredo's review. Read-only facts only — no simulated data, no invented status. Updated 6 Dec 2026.

## Current version

- **Version:** initial snapshot (Dec 6, 2026). No version number set in the repo yet.
- **Repo:** https://github.com/hnoe77024-oss/sofia-command-os (public, branch `main`, HEAD `15f9d9e9`)
- **Stack:** client + server, Bun / React / TypeScript / Drizzle.
- **Specs in this repo:** `docs/handoff-2026-12-06.md` (operating styles + implementation order) and `docs/master-prompt-build-spec-2026-12-06.md` (master prompt and build spec).

## What works

- Dashboard board renders: Home, Work Focus, Family/Mom, Marketing Agency, Record Label, Lifestyle, Social, Passive Income, Calendar, Samples.
- Task add form (task, assignee, date).
- Work Focus DONE dial fills only from real closed tasks — nothing pre-filled.
- Code & Prompts section holds the Sofi/Sary handoff doc.
- Dark theme. Backdrop: "Just Hustle / HUSTLE BEATS TALENT" logo — live on `main` since 6 Dec (commit `15f9d9e9`).

## What is not connected

- WhatsApp, Facebook, email, calendar — no connectors wired yet. Alfredo is getting the code for them.
- No live data: lanes are empty ("No tasks yet").
- CI workflow written (`.github/workflows/ci.yml`: typecheck + build on push/PR) but NOT pushed: GitHub Apps cannot create files under `.github/workflows/` without the Workflows permission, and the Muse app doesn't have it — so `ci.yml` has to go up via the GitHub web UI (or a permission grant). Second blocker, once it lands: the `@hatch/space-sdk` dependency is a local file path GitHub's runners can't reach — see the note at the top of `ci.yml`. It will stay red until the SDK is available to runners.
- GitHub labels being added (sofi, sary, work, agency, money, family, music, bug, approval-needed); issue templates added (`.github/ISSUE_TEMPLATE/task.md` from the prompt rule, `bug.md`).

## Next 3 steps

1. Finish GitHub labels; resolve the CI SDK blocker so the workflow goes green.
2. Freeze the 10 phone-style app areas (Home/Today, Work/Main Job, Agency/Email, Pipeline/CRM, Money/Budget, Family/Mom Sales, Social/Content, Passive/Music, Calendar, Agents/Tasks), each showing status, next action, owner, due date, money impact if known, source/date checked, approval needed.
3. Connect read-only data one source at a time: calendar, sales log, money tracker, email triage.

## Operating rules (from Alfredo's handoff, 6 Dec 2026)

- Sofi: coach mode — Alfredo does the steps when it teaches him. Sary: takeover-and-guide — finish it if he's stuck, tell him to watch, explain, quiz lightly after.
- Sary is low on tokens until the 11th — Sofi runs most dashboard tasks; Sary stays for family/Mom sales and short check-ins.
- Read-only data first. Approval log before any send, post, spend, trade, gift/loan, or record change.
- Money area is visibility/guardrails only — Alfredo controls spending. Crypto/trading starts as learning/paper tracking with written risk limits. Gambling is capped entertainment tracking only, never income or loophole work.
- Public repo: code and non-private specs only. No secrets, customer/family private details, account numbers, or private finance records.
- Prompt rule: Goal / For / Owner / Must have / Never / Looks like / Data source / Approval needed / Done when. Feedback: Keep / Change / Remove. Freeze spec before building. One owner per task.
