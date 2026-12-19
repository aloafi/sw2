# Replicated Grades Store

Interactive learning site for the university project **Replicated Grades Store** — build a replicated database (1 Leader + 2 Followers), simulate failures, and prove the data stays consistent.

- 6-step journey: Plan → Build → Break It → Record Evidence → Explain → Present
- Interactive Replication Lab: write grades, simulate lag, crash/recover the leader, stale reads, Read-Your-Writes
- Team roles & task assignment, progress dashboard (saved in Local Storage), grading rubric (20 marks), Help & FAQ

Demo data only — not a real grades system.

## How it fits together
- `src/store/progress.tsx` — one shared store for everything the student creates (tasks, team, roles, task owners, report, chosen failure, evidence table, speakers, lab missions, self-assessment). Saved to Local Storage under `rgs-progress-v1`; older saves are migrated safely (`migrate()`).
- `src/lab/engine.ts` — the Replication Lab is one reducer. The stage, values, table, read result and event log are all derived from it, so they never disagree.
- `src/data/project.ts` and `src/data/failures.ts` — steps, tasks, roles, rubric, glossary, and the four failure scenarios (with example logs, screenshots and tables).

## Run
```bash
npm install
npm run dev
```
Stack: React + TypeScript + Vite, Tailwind CSS v4, Framer Motion, lucide-react.

## Font
The site uses **Thmanyah Sans** (same as the Athar site), bundled from `src/assets/fonts/` with its licence (`THMANYAH-LICENSE.pdf`). The licence restricts redistributing the font files, so keep this repository private if possible.
