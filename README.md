# Resync

Private project management web app for the group **Syncra**.

React + MUI + Neon + Vercel. No login: anyone with the link can view, edit and delete, so share it only with the group.

## Setup

```powershell
npm install
```

```powershell
Copy-Item .env.example .env.local
```

Put the Neon connection string in `.env.local`.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Frontend only (Vite) |
| `npm run dev:full` | Frontend + `/api` functions (needs Vercel CLI and a linked project) |
| `npm run build` | Type-check and build |
| `npm run lint` | Lint |

## Docs

- [PROJECTSPECS.md](PROJECTSPECS.md) — what the app is
- [CODEMAP.md](CODEMAP.md) — where things live
- [PLAN-A-00.md](PLAN-A-00.md) — concept
- [PLAN-A-01.md](PLAN-A-01.md) — client (frontend) plan
- [PLAN-B-01.md](PLAN-B-01.md) — server (backend) plan and API contract
- [LOG.md](LOG.md) — work history
