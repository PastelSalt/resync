# Code Map

Update this file when files are added, moved or removed.

```
resync/
├── .claude/launch.json   Dev server config for Claude's preview
├── api/                  Vercel Functions (empty)
├── db/                   SQL schema (empty)
├── public/
│   ├── favicon.svg       Placeholder "R" icon
│   └── robots.txt        Disallows crawlers
├── src/
│   ├── components/       Shared UI components (empty)
│   ├── constants/        Fixed values such as the member list (empty)
│   ├── lib/              Helpers and API client (empty)
│   ├── pages/            Route pages (empty)
│   ├── theme/theme.ts    MUI theme (light/dark)
│   ├── App.tsx           Placeholder shell
│   └── main.tsx          Entry point: theme provider + baseline
├── .env.example          Environment variable template
├── .oxlintrc.json        Lint rules
├── index.html            HTML entry (noindex)
├── package.json          Dependencies and scripts
├── tsconfig*.json        TypeScript config (app + Vite config)
├── vercel.json           SPA rewrite and privacy headers
├── vite.config.ts        Vite config
├── PROJECTSPECS.md       Requirements and stack
├── .gitattributes        LF line endings
├── PLAN-A-00.md          Concept
├── PLAN-A-01.md          Client (frontend) plan
├── PLAN-B-01.md          Server (backend) plan and API contract
└── LOG.md                Work history
```

Empty folders hold a `.gitkeep`; delete it once the folder has a real file.

`server/`, `shared/` and `scripts/` are planned in PLAN-B-01.md and do not exist yet.
