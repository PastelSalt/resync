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
├── PLAN-A-00.md          Concept draft
├── PLAN-A-01.md          First build plan
└── LOG.md                Work history
```

Empty folders hold a `.gitkeep`; delete it once the folder has a real file.
