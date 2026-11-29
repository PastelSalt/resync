# Resync — Project Specs

## Overview

Resync is the private project management web app of the group **Syncra**.

## Requirements

- Create projects.
- Each project has a task list.
- Each task has a **deadline** and a **responsible person** (name).
- The **Gantt chart is the only chart/view** of the schedule. No kanban, calendar or dashboard charts.
- **No login.** The site is private and the link is shared only with the group.

## Members

Fixed list of choices for "responsible":

1. Kyle Zoleta
2. Yhvhan Suba
3. Carlos David Jamandre
4. Harry Nielsen Lagto
5. Bruce Wilhem Cuevas
6. Mark Dwayne Dela Cruz

## Stack

| Layer | Choice |
|---|---|
| Frontend | React 19 + TypeScript, built with Vite 8 |
| UI | MUI 9 (Material UI, icons, X Date Pickers) + Day.js |
| Routing | React Router 8 |
| API | Vercel Functions in `/api` |
| Database | Neon Postgres via `@neondatabase/serverless` |
| Hosting | Vercel |
| Lint | Oxlint |
| Runtime | Node 24 |

TypeScript is pinned to `~6.0`. TypeScript 7 is the new native compiler, and tools that load TypeScript as a library may not work with it yet.

## Access and privacy

- No authentication. **Anyone who has the link can view, edit and delete everything**, including by calling the API directly.
- Search engines are asked not to index the site (`robots.txt`, meta tag, `X-Robots-Tag` header). This does not block access.
- `Referrer-Policy: no-referrer` keeps the address from leaking to outside sites through links.
- Use a Vercel domain that is hard to guess.
- The repository stays **private** (it contains member names).
- `DATABASE_URL` is server-side only and never committed.

## Environment variables

| Name | Where | Purpose |
|---|---|---|
| `DATABASE_URL` | `.env.local`, Vercel project settings | Neon pooled connection string |

## Out of scope

Login and roles, other views, notifications, comments, file attachments.
