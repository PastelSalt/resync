# Code Map

Update this file when files are added, moved or removed.

```
resync/
├── .claude/launch.json     Dev server config for Claude's preview
├── api/
│   ├── index.ts            The one Vercel Function
│   └── tsconfig.json       Settings Vercel compiles it with
├── db/
│   ├── migrations/         Numbered SQL files; never edit an applied one
│   └── seed.sql            The six members
├── scripts/
│   ├── db-setup.ts         Creates or updates the database (`npm run db:setup`)
│   └── db-restore.ts       Loads a backup into an empty one (`npm run db:restore`)
├── server/                 Runs only on the server (and in `npm run dev`)
│   ├── router.ts, request.ts  Routes, request rules, errors, downloads
│   ├── api.ts              The rules, queries and history
│   ├── rows.ts, ids.ts     Reading rows; accepted ids
│   ├── database.ts         What the server needs from a database
│   ├── pg.ts, pglite.ts    Postgres over the network; inside Node for tests
│   ├── migrate.ts          Applies migrations and the seed
│   ├── restore.ts          Loads a backup
│   ├── databaseUrl.ts      Recognizes a database address and keeps its SSL check strict
│   ├── vitePlugin.ts, node.ts  Serve /api during development
│   └── *.test.ts, testing.ts  Tests and their helpers
├── tests/apiContract.ts    API tests run on sample data and on the server
├── public/
│   ├── favicon.svg         Icon: three chart bars
│   ├── icons/              Home screen icons
│   ├── manifest.webmanifest  Install settings
│   └── robots.txt          Disallows crawlers
├── shared/                 Used by the app and the server
│   ├── api.ts              The API as functions
│   ├── types.ts            Shapes of the API contract
│   ├── errors.ts           Error codes and messages
│   ├── changes.ts          Cleaning a task and describing changes
│   ├── files.ts            Names and contents of exported files
│   ├── members.ts          The six members
│   ├── progress.ts         Task progress values
│   ├── prerequisites.ts    Rules for tasks needed first
│   ├── palette.ts          The 12 colors (fill and edge)
│   ├── limits.ts           Input and paging limits
│   ├── validate.ts         Input checks
│   └── csv.ts              CSV export with formula escaping
├── src/
│   ├── main.tsx            Entry point: font, theme
│   ├── App.tsx             Providers and routes (data router)
│   ├── theme/
│   │   ├── colors.ts       Colors as CSS variables; outline and corner values
│   │   ├── theme.ts        MUI theme built from a set of colors: outlines, pattern
│   │   ├── tokens.ts       Every color; ready-made and custom themes
│   │   ├── color.ts        Color math and contrast
│   │   └── AppearanceProvider.tsx  Applies the device’s theme
│   ├── lib/
│   │   ├── api/
│   │   │   ├── index.ts    Chooses the data source: server or sample
│   │   │   ├── http.ts     The API over the network
│   │   │   ├── switchover.ts  Clears sample data once the server is used
│   │   │   ├── mock.ts     Sample-data API with the server rules
│   │   │   └── sample.ts   Made-up projects and history
│   │   ├── queries.ts      Data loading and changes
│   │   ├── device.ts       Settings saved on the device, offline state
│   │   ├── screen.ts       Phone / desktop and low-screen checks
│   │   ├── dates.ts        Date math and formatting
│   │   ├── status.ts       Overdue, due soon, target date; sorting, done tasks
│   │   ├── overview.ts     Team view, search, what is new
│   │   ├── taskForm.ts     Deadline follows the start date
│   │   ├── people.ts       Several people in little room
│   │   ├── gantt.ts        Chart math
│   │   ├── calendar.ts     Dates of the month view
│   │   ├── links.ts        Web addresses in typed text
│   │   ├── taskTrail.ts    Opening a prerequisite and going back
│   │   ├── milestones.ts   Grouping tasks under milestones
│   │   ├── questions.ts    Wording of the questions asked before changes
│   │   ├── history.ts      History sentences
│   │   ├── download.ts     Saves an exported file
│   │   ├── focus.ts        Keeps keyboard focus when a task leaves a list
│   │   ├── patch.ts        Forms send only what changed
│   │   └── *.test.ts       Tests (also in api/)
│   ├── components/
│   │   ├── Layout.tsx      Sidebar or menu drawer, skip link, offline banner
│   │   ├── Sidebar.tsx, AccountMenu.tsx, nav.ts  Navigation and the account menu
│   │   ├── ConfirmProvider.tsx, useConfirm.ts    The question asked before a change
│   │   ├── useSignOut.ts, CrashPage.tsx
│   │   ├── gantt/          Chart: GanttChart, GanttBar, MilestoneRow, NameCell, nameColumn, sizes,
│   │   │                   useBarDrag, useRowDrag, usePan, useChartHeight
│   │   ├── ProjectToolbar.tsx  What a project shows, whose tasks, which dates
│   │   ├── KeyButton.tsx, ChartHint.tsx  The symbol key and the dragging hint
│   │   ├── LinkedText.tsx, TeamNext.tsx  Openable addresses; the team’s coming tasks
│   │   ├── MonthCalendar.tsx  The month view and Next up
│   │   ├── ThemePicker.tsx  Appearance choices on More
│   │   ├── page.tsx        Page width, banner, panel, progress bar
│   │   ├── TodoPanel.tsx, ProjectsPanel.tsx, WelcomePanel.tsx  Home’s panels
│   │   ├── TaskRows.tsx    Task list used by Home, projects and search
│   │   ├── TaskDialog.tsx  Add, edit, view a task
│   │   ├── TaskUpdates.tsx  Short dated notes on a task
│   │   ├── StatusMenu.tsx, ProgressTag.tsx, progressStyle.ts, statusStyle.ts
│   │   ├── MilestoneList.tsx, MilestoneMenu.tsx, MilestoneDialog.tsx, milestoneStyle.ts
│   │   ├── HomeAnnouncements.tsx, AnnouncementList.tsx, AnnouncementDialog.tsx
│   │   ├── ProjectHeader.tsx, ProjectCounts.tsx  Project summary and attention counts
│   │   ├── ProjectDialog.tsx, ProjectMenu.tsx, PersonFilterButton.tsx
│   │   ├── Member.tsx, MemberButtons.tsx, ColorPicker.tsx
│   │   ├── HistoryRow.tsx, PageTitle.tsx (small headings)
│   │   ├── AddButton.tsx, ResponsiveDialog.tsx, ConfirmDialog.tsx, States.tsx
│   │   ├── useFormGuard.ts  Asks before discarding typed changes
│   │   ├── pages.tsx, forms.tsx, modules.ts  Pages and forms loaded when needed
│   │   ├── DateProvider.tsx  Date picker setup, loaded with the forms
│   │   ├── clamp.ts        Shortens long text to a few lines
│   │   ├── NameField.tsx   A name or title field that wraps
│   │   ├── MessageProvider.tsx, useMessages.ts   Undo / Retry messages
│   │   └── useActions.ts   Quick changes (done, archive, delete, restore, color), each asked first
│   └── pages/              WhoAreYou, Home, Announcements, Projects, Project, Team, Search, History, More, Guide, Trash, NotFound
├── .env.example            Environment variable template
├── .gitattributes          LF line endings
├── .gitignore              Keeps secrets, builds and downloaded data out of Git
├── backups/                Downloaded copies of the live data (not in Git)
├── .oxlintrc.json          Lint rules
├── index.html              HTML entry (noindex, icons, manifest)
├── package.json            Dependencies and scripts
├── tsconfig*.json          TypeScript config (app, tools, server)
├── vercel.json             SPA rewrite and privacy headers
├── vite.config.ts          Vite config
├── README.md               Setup and commands
├── PROJECTSPECS.md         Requirements and stack
├── PLAN-A-00.md            Concept
├── PLAN-A-01.md            Client (frontend) plan
├── PLAN-A-02.md            UI/UX refinement plan and its results
├── PLAN-A-03.md            Plan to make features easier to find
├── PLAN-B-01.md            Server (backend) plan and API contract
├── SUGGESTIONS.md          Requests from the team, as received
├── PLAN-S-01.md            Plan for those requests, and what was added beyond them
├── REPORT-S-01.md          What was asked and what was built
├── AUDIT.md                Audit findings
└── LOG.md                  Work history
```

## README images

`docs/images/`: the banner and sample-data screenshots used by `README.md`.
