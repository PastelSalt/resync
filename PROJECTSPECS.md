# Resync — Project Specs

## Overview

Resync is the private project management web app of the group **Syncra**. It shows who does what, by when, and what changed.

Details are in [PLAN-A-00.md](PLAN-A-00.md) (concept), [PLAN-A-01.md](PLAN-A-01.md) (frontend), [PLAN-A-02.md](PLAN-A-02.md) (a UI/UX refinement) and [PLAN-B-01.md](PLAN-B-01.md) (backend). Changes the team asked for, and what was added with them, are in [PLAN-S-01.md](PLAN-S-01.md); making features easier to find is in [PLAN-A-03.md](PLAN-A-03.md). This page includes them all. They are live, except the latest phone fixes (see [LOG.md](LOG.md)).

## Requirements

### Core

- Create projects.
- Each project has a task list.
- Tasks can be grouped under **milestones**: long-term goals with a due date.
- Each task has a **deadline** and **one or more responsible people**.
- A task can list **prerequisites**: tasks of the same project to finish first. They are shown, and block nothing.
- The schedule shows as a **Gantt chart** and a **monthly calendar**. On computers each person chooses **Chart**, **Month** or **Both** (month below); phones and tablets have **Tasks**, **Chart** and **Month** tabs. No kanban or dashboard charts.
- **No login.** The site is private and the link is shared only with the group.
- Pick your name first; **sign out** to change it. No password.
- **Ask before every change**: nothing is added, edited or deleted on a single click.
- A **sidebar** for navigation, with **More** in the account menu.
- A **tutorial** inside the app.
- Page layouts that use the screen: a banner and side-by-side panels.
- A **history** of every change.
- Each person **picks their own color** for the chart.
- **Easy to use**, and equally good on **phone and desktop**, also with a phone turned sideways.
- A **home page** that shows the chosen person what to do next, with deadlines.
- **Not overwhelming:** each screen does one job, with detail shown when asked for.
- Task **progress** (not started, in progress, blocked, for review, done) and short **updates**.
- A **team view**, **search**, and what is **new** since your last visit.
- A **target date** per project.
- **Announcements** on Home that can be edited, archived or deleted.

### Also included

- Task start date (beside the deadline), notes and one link.
- Drag a task onto another milestone (desktop, with a mouse).
- A chart zoom for the whole project, arrows to move along, and a **Key** to the symbols.
- Web addresses in announcements, notes and updates can be opened.
- **Next up** in the month view lists the next five deadlines.
- Opening a prerequisite offers a way back.
- **Appearance** is also in the account menu.
- Home shows the team’s coming deadlines when you have few of your own.
- **Themes** on each device: light, dark, dark green, or any color.
- Person filter on each project.
- Drag chart bars to change dates (desktop, with a mouse).
- Due-soon and overdue highlights.
- Undo and trash.
- Typed changes are never discarded without asking.
- Project archive.
- JSON backup and CSV export. A backup is saved every night, and a script restores one into an empty database.
- Add to home screen (needs internet).

## Look

The default is the light theme: white with a soft green dot pattern, outlined cards and controls, pastel green accents, **Fredoka** font, rounded but professional. Exact values are in [PLAN-A-01.md](PLAN-A-01.md#look). Dark, dark green and custom themes keep the same shapes; member colors never change.

## Members

| Id | Name | Default color |
|---|---|---|
| `kyle` | Kyle Zoleta | Mint |
| `yhvhan` | Yhvhan Suba | Sky |
| `carlos` | Carlos David Jamandre | Butter |
| `harry` | Harry Nielsen Lagto | Lavender |
| `bruce` | Bruce Wilhem Cuevas | Apricot |
| `mark` | Mark Dwayne Dela Cruz | Rose |

## Stack

| Layer | Choice |
|---|---|
| Frontend | React 19 + TypeScript, built with Vite 8 |
| UI | MUI 9 (Material UI, icons, X Date Pickers) + Day.js |
| Routing | React Router 8 |
| API | One Vercel Function in `/api` |
| Database | Neon Postgres via `pg` |
| Font | Fredoka (`@fontsource-variable/fredoka`) |
| Data loading | TanStack Query |
| Tests | Vitest, with PGlite (Postgres inside Node) for the server |
| Hosting | Vercel |
| Lint | Oxlint |
| Runtime | Node 24 |

TypeScript is pinned to `~6.0`. TypeScript 7 is the new native compiler, and tools that load TypeScript as a library may not work with it yet.

## Access and privacy

- No authentication. **Anyone who has the link can view, edit and permanently delete everything**, including by calling the API directly.
- Signing in picks a name without a password, and signing out is the only way to change it. This prevents casual switching but is not a security check, so history names are not proof of who did something.
- Questions before changes prevent accidents; they do not protect the data.
- Other sites cannot show Resync inside a frame (`X-Frame-Options`).
- Search engines are asked not to index the site (`robots.txt`, meta tag, `X-Robots-Tag` header). This does not block access.
- `Referrer-Policy: no-referrer` keeps the address from leaking to outside sites through links.
- The site is at `resync-syncra.vercel.app`, an address chosen by the group. It is easy to guess, so treat it as public.
- The repository stays **private** (it contains member names).
- `DATABASE_URL` is server-side only and never committed.

## Environment variables

| Name | Where | Purpose |
|---|---|---|
| `DATABASE_URL` | `.env.local`, Vercel project settings | Neon pooled connection string |
| `VITE_SAMPLE_DATA` | `.env.local` (optional) | `1` builds the app with made-up data instead of the server |

## Out of scope

Login, roles and passcode; other schedule views; lines between dependent tasks; blocking work on prerequisites; themes saved with a name; subtasks under tasks or more than two levels; dragging on phones and tablets; notifications and reminders; editable or threaded comments; file attachments; loading a backup back in from the app; offline use.
