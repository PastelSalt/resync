# Resync

Private project management web app for the group **Syncra**.

React + MUI + Neon + Vercel. No login: anyone with the link can view, edit and delete, so share it only with the group.

## Current state

Pick a name to sign in (no password), then use the sidebar. **More → Tutorial** explains each part.

The frontend runs on **made-up sample data saved in the browser**. The backend is not built yet, so nothing is shared between devices.

## Setup

```powershell
npm install
```

```powershell
Copy-Item .env.example .env.local
```

Put the Neon connection string in `.env.local` (only needed once the backend exists).

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Frontend only (Vite) |
| `npm run dev:full` | Frontend + `/api` functions (needs Vercel CLI and a linked project) |
| `npm run build` | Type-check and build |
| `npm run lint` | Lint |
| `npm test` | Tests |

To try it on a phone on the same Wi-Fi, run this and open the "Network" address it prints:

```powershell
npm run dev -- --host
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
