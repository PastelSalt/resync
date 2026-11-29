# Resync

Private project management web app for the group **Syncra**.

React + MUI + Neon + Vercel. No login: anyone with the link can view, edit and delete, so share it only with the group.

## Current state

Pick a name to sign in (no password), then use the sidebar. **More → Tutorial** explains each part.

The site is live at [resync-syncra.vercel.app](https://resync-syncra.vercel.app); pushing to `main` deploys it. On your computer, without a database address, the app runs on **made-up sample data saved in the browser**.

## Setup

```powershell
npm install
```

```powershell
Copy-Item .env.example .env.local
```

Put the Neon connection string in `.env.local` (only needed to run the API against a database). Then create the tables:

```powershell
npm run db:setup
```

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | The app (Vite): on the database in `DATABASE_URL`, or on sample data without one |
| `npm run dev:full` | Frontend + `/api` functions (needs Vercel CLI and a linked project) |
| `npm run build` | Type-check and build; the result uses the server |
| `npm run lint` | Lint |
| `npm run db:setup` | Creates or updates the database in `DATABASE_URL` |
| `npm run db:restore -- <file>` | Loads a backup into that database, if it is empty |
| `npm test` | Tests |

To try it on a phone on the same Wi-Fi, run this and open the "Network" address it prints:

```powershell
npm run dev -- --host
```

To use sample data even with a database, set `VITE_SAMPLE_DATA=1` in `.env.local`. To look at a finished build on this computer, which has no server, build it with sample data:

```powershell
$env:VITE_SAMPLE_DATA = '1'; npm run build; npm run preview; Remove-Item Env:VITE_SAMPLE_DATA
```

## Docs

- [PROJECTSPECS.md](PROJECTSPECS.md) — what the app is
- [CODEMAP.md](CODEMAP.md) — where things live
- [PLAN-A-00.md](PLAN-A-00.md) — concept
- [PLAN-A-01.md](PLAN-A-01.md) — client (frontend) plan
- [PLAN-A-02.md](PLAN-A-02.md) — last UI/UX refinement
- [PLAN-B-01.md](PLAN-B-01.md) — server (backend) plan and API contract
- [AUDIT.md](AUDIT.md) — audit findings
- [LOG.md](LOG.md) — work history
