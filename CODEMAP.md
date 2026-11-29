# Code Map

Update this file when files are added, moved or removed.

```
resync/
├── .claude/launch.json     Dev server config for Claude's preview
├── api/                    Vercel Functions (empty)
├── db/                     SQL schema (empty)
├── public/
│   ├── favicon.svg         Icon: three chart bars
│   ├── icons/              Home screen icons
│   ├── manifest.webmanifest  Install settings
│   └── robots.txt          Disallows crawlers
├── shared/                 Used by the client now, and by the server later
│   ├── types.ts            Shapes of the API contract
│   ├── members.ts          The six members
│   ├── progress.ts         Task progress values
│   ├── palette.ts          The 12 colors (fill and edge)
│   ├── limits.ts           Input and paging limits
│   ├── validate.ts         Input checks
│   └── csv.ts              CSV export with formula escaping
├── src/
│   ├── main.tsx            Entry point: font, theme
│   ├── App.tsx             Providers and routes (data router)
│   ├── theme/
│   │   ├── colors.ts       Color, outline and corner values
│   │   └── theme.ts        MUI theme (light only), outlines, pattern
│   ├── lib/
│   │   ├── api/
│   │   │   ├── index.ts    Chooses the data source (sample for now)
│   │   │   ├── types.ts    API client interface
│   │   │   ├── mock.ts     Sample-data API with the server rules
│   │   │   ├── sample.ts   Made-up projects and history
│   │   │   └── errors.ts   Error codes and messages
│   │   ├── queries.ts      Data loading and changes
│   │   ├── device.ts       Settings saved on the device, offline state
│   │   ├── screen.ts       Phone / desktop checks
│   │   ├── dates.ts        Date math and formatting
│   │   ├── status.ts       Overdue, due soon, target date; sorting
│   │   ├── overview.ts     Team view, search, what is new
│   │   ├── taskForm.ts     Deadline follows the start date
│   │   ├── gantt.ts        Chart math
│   │   ├── history.ts      History sentences
│   │   ├── download.ts     Saves an exported file
│   │   └── *.test.ts       Tests (also in api/)
│   ├── components/
│   │   ├── Layout.tsx      Top bar, bottom bar, offline banner
│   │   ├── gantt/          Chart: GanttChart, GanttBar, NameCell, sizes
│   │   ├── MyTasks.tsx     "Your to-do" on the home page
│   │   ├── ProjectsSection.tsx  Project cards on the home page
│   │   ├── TaskList.tsx    Task cards (phone, tablet)
│   │   ├── TaskDialog.tsx  Add, edit, view a task
│   │   ├── TaskUpdates.tsx  Short dated notes on a task
│   │   ├── ProgressMenu.tsx, progressStyle.ts
│   │   ├── PersonFilterButton.tsx
│   │   ├── TeamOverview.tsx, WhatsNew.tsx, HistoryRow.tsx
│   │   ├── useFormGuard.ts  Asks before discarding typed changes
│   │   ├── ProjectDialog.tsx, ProjectMenu.tsx
│   │   ├── Member.tsx, MemberButtons.tsx, ColorPicker.tsx
│   │   ├── PageTitle.tsx   Titles on solid labels
│   │   ├── DueLabel.tsx, statusStyle.ts
│   │   ├── AddButton.tsx, ResponsiveDialog.tsx, ConfirmDialog.tsx, States.tsx
│   │   ├── MessageProvider.tsx, useMessages.ts   Undo / Retry messages
│   │   └── useActions.ts   One-tap changes (archive, delete, export)
│   └── pages/              WhoAreYou, Home, Project, Search, History, More, Trash, NotFound
├── .env.example            Environment variable template
├── .gitattributes          LF line endings
├── .oxlintrc.json          Lint rules
├── index.html              HTML entry (noindex, icons, manifest)
├── package.json            Dependencies and scripts
├── tsconfig*.json          TypeScript config
├── vercel.json             SPA rewrite and privacy headers
├── vite.config.ts          Vite config
├── PROJECTSPECS.md         Requirements and stack
├── PLAN-A-00.md            Concept
├── PLAN-A-01.md            Client (frontend) plan
├── PLAN-B-01.md            Server (backend) plan and API contract
└── LOG.md                  Work history
```

`server/` and `scripts/` are planned in PLAN-B-01.md and do not exist yet.
`api/` and `db/` hold a `.gitkeep`; delete it once the folder has a real file.
