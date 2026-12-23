<div align="center">

<img src="docs/images/banner.png" alt="Resync: who does what, by when, and what changed. A Gantt chart of a sample project" width="100%">

# Resync · リシンク

**📅 A small project board for a study group: who does what, by when, and what changed.**<br>
だれが、何を、いつまでに。<br>
<sub>For the group Syncra</sub>

![Status: in use](https://img.shields.io/badge/status-in%20use%20by%20one%20group-2f7d57?style=for-the-badge)
![No account needed](https://img.shields.io/badge/login-none%20(private%20link)-f2c94c?style=for-the-badge)

![React 19](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![Vite 8](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)
![Material UI](https://img.shields.io/badge/Material%20UI-9-007FFF?logo=mui&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178c6?logo=typescript&logoColor=white)
![Neon Postgres](https://img.shields.io/badge/Neon-Postgres-00e599?logo=postgresql&logoColor=white)
![Vercel Functions](https://img.shields.io/badge/Vercel-Functions-000000?logo=vercel&logoColor=white)

[About](#about) · [Screenshots](#screenshots) · [Features](#features) · [How it works](#how-it-works) · [Run it](#run-it-locally) · [Documents](#documents)

</div>

---

## About

Resync is a project board made for one group of six. It answers the questions a group keeps asking in chat: what is mine, what is due, what is stuck, and what changed since I last looked.

It is deliberately small:

- **No login.** You pick your name and start. That suits a link shared only inside the group, and nowhere else: anyone who has the link can edit and delete.
- **Ask before every change.** Nothing is added, edited or deleted on a single click.
- **One job per screen,** with detail shown when you ask for it.
- **The same on a phone and a computer,** also with the phone turned sideways.

## Screenshots

The names and tasks below are made-up sample data.

<img src="docs/images/schedule.png" alt="A project schedule: tasks grouped under milestones beside a day-by-day Gantt chart" width="100%">

| Home | Team |
|---|---|
| <img src="docs/images/home.png" alt="Home: your to-do list for the week, announcements and project progress"> | <img src="docs/images/team.png" alt="Team view: open, overdue and blocked tasks per person"> |

<details>
<summary><b>On a phone</b></summary>

<div align="center">
<img src="docs/images/phone.png" alt="The home page on a phone" width="300">
</div>

</details>

## Features

- 🏠 **Home** shows what you should do next, with deadlines and announcements.
- 🗂️ **Projects** hold milestones and tasks, with a target date and progress.
- 📊 **Gantt chart, month calendar, or both.** Drag a bar to change dates; drag a task to another milestone.
- ✅ **Tasks** have a start date, a deadline, one or more responsible people, prerequisites, notes, one link and short updates.
- 🚦 **Progress** as not started, in progress, blocked, for review or done.
- 👥 **Team view** of who has what, plus **search** and a **history** of every change.
- 🆕 **What is new** since your last visit.
- 🎨 **Themes per device:** light, dark, dark green or any colour, and a chart colour for each person.
- 🗑️ **Trash**, undo and downloadable copies of the data.
- ❔ A built-in **tutorial** (More → Tutorial).

## How it works

```mermaid
flowchart LR
  you["Phone or computer<br/>React + MUI"] -->|"/api"| fn["Vercel Functions<br/>checks every change"]
  fn --> db[("Neon Postgres")]
  you -.->|"no database address"| sample["Made-up sample data<br/>saved in the browser"]
```

| Part | Choice |
|---|---|
| App | React 19, React Router, TanStack Query, Material UI, Fredoka |
| Server | Vercel Functions, `pg` |
| Database | Neon Postgres |
| Tests | Vitest and Testing Library |

## Run it locally

Needs Node 24. Without a database address the app runs on sample data saved in your browser, so this is enough to try it:

```powershell
npm install
```

```powershell
npm run dev
```

To use a database, copy the example file, put the Neon connection string in `.env.local`, then create the tables:

```powershell
Copy-Item .env.example .env.local
```

```powershell
npm run db:setup
```

To try it on a phone on the same Wi-Fi, run this and open the "Network" address it prints:

```powershell
npm run dev -- --host
```

<details>
<summary><b>All commands and sample-data options</b></summary>

| Command | What it does |
|---|---|
| `npm run dev` | The app (Vite): on the database in `DATABASE_URL`, or on sample data without one |
| `npm run dev:full` | Frontend + `/api` functions (needs Vercel CLI and a linked project) |
| `npm run build` | Type-check and build; the result uses the server |
| `npm run lint` | Lint |
| `npm run db:setup` | Creates or updates the database in `DATABASE_URL` |
| `npm run db:restore -- <file>` | Loads a backup into that database, if it is empty |
| `npm test` | Tests |

To use sample data even with a database, set `VITE_SAMPLE_DATA=1` in `.env.local`. To look at a finished build on this computer, which has no server, build it with sample data:

```powershell
$env:VITE_SAMPLE_DATA = '1'; npm run build; npm run preview; Remove-Item Env:VITE_SAMPLE_DATA
```

</details>

Pushing to `main` deploys the live site.

## Project structure

```text
src/       the app
server/    what the API does
api/       the Vercel Functions
shared/    rules used by both the app and the server
db/        database setup
scripts/   setup and restore
tests/     tests
```

[CODEMAP.md](CODEMAP.md) lists what each file does.

## Backups

There are no scheduled backups; Neon can restore about 6 hours back on the free plan. **More** downloads a copy at any time. Copies hold member names: keep downloaded ones in `backups/`, which Git ignores.

## Documents

<details>
<summary><b>Specs, plans, audit and history</b></summary>

- [PROJECTSPECS.md](PROJECTSPECS.md): what the app is
- [CODEMAP.md](CODEMAP.md): where things live
- [PLAN-A-00.md](PLAN-A-00.md): concept
- [PLAN-A-01.md](PLAN-A-01.md): client (frontend) plan
- [PLAN-A-02.md](PLAN-A-02.md): UI/UX refinement
- [PLAN-A-03.md](PLAN-A-03.md): making features easier to find
- [PLAN-B-01.md](PLAN-B-01.md): server (backend) plan and API contract
- [SUGGESTIONS.md](SUGGESTIONS.md): what the team asked for
- [PLAN-S-01.md](PLAN-S-01.md): plan for those requests, and what was added beyond them
- [REPORT-S-01.md](REPORT-S-01.md): what was asked and what was built
- [AUDIT.md](AUDIT.md): audit findings
- [LOG.md](LOG.md): work history

</details>

## Licence

No open-source licence yet, so all rights are reserved. You are welcome to read the code.

---

<div align="center">

📅 <sub>Re-sync: back on the same page.</sub>

</div>
