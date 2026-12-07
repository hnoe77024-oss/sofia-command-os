# Sofia Command OS — STATUS

> Draft for Alfredo's review. Read-only facts only — no simulated data, no invented status. Updated 6 Dec 2026.
>
> **Plan status: LOCKED 6 Dec (Alfredo).** Keep building without waiting on Alfredo. Step 1 (build green) is done: a CI-only SDK stub lets GitHub typecheck and build the repo — verified locally 6 Dec (typecheck clean, server + client bundles built). The workflow update that turns it on lands via web upload (GitHub Apps can't push workflow files); CI should go green on the run after that. The stub is CI-only, never for a real build — the real build runs through the artifact builder pipeline.

## Current version

- **Version:** initial snapshot (Dec 6, 2026). No version number set in the repo yet.
- **Repo:** https://github.com/hnoe77024-oss/sofia-command-os (public, branch `main`, HEAD `95adfdd`)
- **Stack:** client + server, Bun / React / TypeScript / Drizzle.
- **Specs in this repo:** `docs/handoff-2026-12-06.md` (operating styles + implementation order), `docs/master-prompt-build-spec-2026-12-06.md` (master prompt and build spec), `docs/app-areas.md` (frozen 10 app areas + fields).

## What works

- Dashboard board renders: Home, Work Focus, Family/Mom, Marketing Agency, Record Label, Lifestyle, Social, Passive Income, Calendar, Samples. (These lane names are superseded by the frozen 10 app areas in `docs/app-areas.md` — the GitHub agent maps them when building.)
- Task add form (task, assignee, date).
- Work Focus DONE dial fills only from real closed tasks — nothing pre-filled.
- Code & Prompts section holds the Sofi/Sary handoff doc.
- Dark theme. Backdrop: "Just Hustle / HUSTLE BEATS TALENT" logo — live on `main` since 6 Dec (commit `15f9d9e9`).
- GitHub labels done (sofi, sary, work, agency, money, family, music, bug, approval-needed); issue templates added (`.github/ISSUE_TEMPLATE/task.md` from the prompt rule, `bug.md`).
- CI workflow live (`.github/workflows/ci.yml`: typecheck + build on push/PR, uploaded via web 6 Dec, commit `7dd6258`). **Step 1 done 6 Dec (Sofi): CI-only SDK stub in `ci/space-sdk-stub/` + swap script `ci/use-sdk-stub.mjs`.** The stub mirrors the SDK surface the repo uses (`defineAction`/`Ctx`/`z`, action client, `actionFields` macro, `buildClient`) so runners can typecheck and build without the real SDK, which lives only on the build machine. Typecheck + build verified locally against the stub (the stub also caught 2 real app issues, fixed same day: unused `queryClient` in `App()`, missing type declarations for image imports — `client/src/images.d.ts`). Workflow update (swap step, drop `--frozen-lockfile`) goes up via web upload; CI should go green on the run after that. The stub is never for a real build or deploy.

## What is not connected

- WhatsApp, Facebook, email, calendar — no connectors wired yet. Alfredo is getting the code for them.
- No live data: lanes are empty ("No tasks yet").

## Next 3 steps

1. Freeze the 10 phone-style app areas — DONE in `docs/app-areas.md` (this update). Each area shows status, next action, owner, due date, money impact if known, source/date checked, approval needed.
2. Connect read-only calendar first (Google Calendar, read-only — tracking issue #1). **BUILT 6 Dec (Sofi): `calendar_events` table + migration 0003 + read-only `refreshCalendarEvents` server action + Calendar display with source/date checked. Real events verified in the source calendar (7 events Dec 7–12, incl. Osman 9:30, Tim 10:00, Joshua 10:30, publish block, Teresa). Typecheck + build of the calendar code verified 6 Dec via the CI stub. Remaining before it shows live: provision a read-only `GOOGLE_CALENDAR_ACCESS_TOKEN` in the server environment (never in the repo) and the end-to-end check that events render in the running app.**
3. Then connect read-only data one source at a time: sales log, money tracker, email triage.

## Operating rules (from Alfredo's handoff, 6 Dec 2026)

- Sofi: coach mode — Alfredo does the steps when it teaches him. Sary: takeover-and-guide — finish it if he's stuck, tell him to watch, explain, quiz lightly after.
- Sary's tokens renew tonight (6 Dec) — she's back after that. Sofi runs most dashboard tasks meanwhile; Sary stays for family/Mom sales and short check-ins.
- Read-only data first. Approval log before any send, post, spend, trade, gift/loan, or record change.
- Money area is visibility/guardrails only — Alfredo controls spending. Crypto/trading starts as learning/paper tracking with written risk limits. Gambling is capped entertainment tracking only, never income or loophole work.
- Public repo: code and non-private specs only. No secrets, customer/family private details, account numbers, or private finance records.
- Prompt rule: Goal / For / Owner / Must have / Never / Looks like / Data source / Approval needed / Done when. Feedback: Keep / Change / Remove. Freeze spec before building. One owner per task.
