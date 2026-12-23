# Log

Newest entry first.

## 2026-12-23 — README redesigned

- Rewrote `README.md` with a banner, screenshots, a diagram and the same setup, command and backup notes; the live address is no longer linked from it, as the app has no login.
- Added `docs/images/`. The screenshots are of sample data with the member names replaced by made-up ones. No code or database change.

## 2026-11-29 — Phone fixes published

- Commit `4b9b958`, with the phone fixes and the updated documents, merged into `main` and deployed. No database change.
- On the live site, viewed only: the phone month chooses November 30 in December’s grey days, the task title wraps, and sideways the header is short and the chart fits. No sideways scrolling or browser errors seen. The server logs returned no records to check.

## 2026-11-29 — Documents brought up to date

- PLAN-S-01.md now lists what was added beyond the team’s requests, who it came from, and where the app differs from that plan.
- The concept, frontend plan, specs, code map, readme, report, audit and other plans were checked against the code and updated. The phone pass has its findings in AUDIT.md.

## 2026-11-29 — Phone pass

- Checked on sample data with very long names, upright at 320–430 px, sideways at 667×375 and 844×390, and on a tablet width, in light and in dark. No page scrolled sideways.
- Fixed: long names and titles now wrap in their forms, and Enter still saves; long names no longer fill the pop-up message, History, milestone headings or project lists in menus.
- Fixed on sideways phones: a short project header, full-screen forms, a chart that fits under the top bar, and date picker buttons that show without scrolling.
- Also: tablets give the project buttons their own row, the × on a prerequisite is larger on touch screens, and Trash buttons keep their text on one line.
- Not checked on a real phone or with a screen reader.

## 2026-11-29 — Easier-to-find features published

- Commit `3b5cbea` merged into `main` and deployed. No database change.
- On the live site at 1536×740 the chart shows 10 rows with one scroll, the month opens on December, and all 4 addresses in the announcement open. The new logs showed no errors.
- Found afterwards: late in a month, the phone calendar does not choose a next deadline that falls in the first grey days of the grid. Fixed with the phone pass.

## 2026-11-29 — Made features easier to find

- Built rounds 1–5 of PLAN-A-03.md. The project page now offers **Chart**, **Month** or **Both**, remembered on each device.
- Also: openable links, a visible drag handle with a hint, a **Key**, a whole-project zoom, **Next up** in the month, a way back from prerequisites, folded-sidebar names, **Appearance** under your name, and the team’s deadlines on Home.
- Checked on sample data at 1536×740, 1024×700, 375 and 320 px, light and dark green.

## 2026-11-29 — Visual and usability check

- Looked at the live site (view only) from phone to desktop widths.
- Main finding: features are hard to discover, most on the project page, where the month hides under the chart.
- Findings U1–U22 and six rounds of changes are in PLAN-A-03.md. Nothing is changed yet.

## 2026-11-29 — Team suggestions published

- Before the change: a copy of the live data in `backups/` (not committed) and the Neon snapshot `before-002-people-and-prerequisites`.
- Migration 002 applied to the `dev` branch, then to production. The running version kept answering.
- Commit `75507c5` merged into `main` and deployed. Compared with the copy from before, no item was lost or changed; the backup is now format 4.
- The live project page, month and task form show the new parts without errors, and the nightly backup passed when run by hand.
- Not yet tried: saving on the live site.

## 2026-11-29 — Team suggestions built

- All four releases of PLAN-S-01.md: start date beside the deadline, dragging tasks to milestones, several people responsible, prerequisites, a monthly calendar, and light, dark, dark green and custom themes.
- New migration `002_people_and_prerequisites.sql` and backup format 4. Restore still loads format 3.
- Checked on sample data at 320, 375, 900 and 1280 px, and that the published server still works on a migrated test database.
- Fixed on the way: at 320 px the form was a few pixels too wide and the third tab was cut off.
- Not published. The live database has not been migrated.

## 2026-11-29 — Team suggestions

- Recorded the team’s requests in SUGGESTIONS.md.
- Planned them in PLAN-S-01.md as four releases. Nothing is built; the plan’s open questions assume the recommended answers.

## 2026-11-29 — Warning in the live logs

- Vercel’s logs showed errors from before the database address was added (expected), and a warning from the database library about `sslmode=require` on each new function instance.
- The server and scripts now ask for the full certificate check by name, which keeps today’s behaviour and removes the warning.

## 2026-11-29 — Working first version

- Tried on the live site: a project, a milestone, two tasks, an edit and an announcement were saved, with their history.
- Accepted as a working first version. Not yet done: trying it on teammates’ phones, a restore into Neon and the preview database.

## 2026-11-29 — First deployment

- Live at resync-syncra.vercel.app (the preferred name, resync, appeared to be taken). Functions and database are in Singapore.
- Created the Neon project and `dev` branch with the tables, and the Vercel project linked to the repository; merged into `main`.
- `DATABASE_URL` was added in Vercel by hand, for Production only.
- Added a rate limit on `/api` and the `SITE_URL` secret; one backup run by hand passed.
- Checked on the live site: pages, reading from the database, the export and refused changes. Saving has not been tried there.

## 2026-11-29 — App connected to the server, backups written

- The app talks to the API over the network; a build uses it, and development uses sample data while there is no database.
- Edit forms send only what was changed, so saving one keeps a teammate’s other changes.
- A browser that used sample data is cleared of it when it first uses the server. Numbers that cannot be loaded show a dash.
- `npm run db:restore` and a nightly backup job for GitHub.
- While building, the running dev server briefly used the server instead of sample data, so the sample data in Claude’s browser pane was replaced with a fresh copy.
- Build, lint and 195 tests pass. Tried in a browser against the server on a database kept in memory. Not tried on Neon or Vercel; the nightly job has not run.

## 2026-11-29 — Backend steps 1 and 2

- Database tables, seed and `npm run db:setup`; the rules, queries and history as the same interface the sample data implements.
- One Vercel Function with a router, request checks and a streamed backup; `npm run dev` serves `/api`.
- The API tests now run on both sample data and the server. Sample data and server share how changes are described.
- Both now refuse the null character and dates in year 0.
- Swapped `@neondatabase/serverless` for `pg`.
- Build, lint and 146 tests pass. Not tried against a database or on Vercel. The app still uses sample data.

## 2026-11-29 — Backend plan review

- Compared PLAN-B-01.md with the built app and current Vercel and Neon documents, and revised it. Nothing is built.
- Main changes: one function with a router, the standard Postgres driver, tests shared with the sample data, a section for connecting the app, and restorable nightly backups.
- Found for later: edit forms send every field, which would undo a teammate’s change once data is shared.

## 2026-11-29 — Refinement rounds 1–5

- Text is at least 14 px; long titles, names and descriptions are shortened.
- Phone Home and project headers are shorter, so tasks and the chart start higher.
- The chart’s task column follows the room available; project pages fold the sidebar on small laptops.
- Welcome panel for an empty app, banner numbers that open lists, a due-date filter and **Show more** in Search, **All projects** in the sidebar.
- Project rows lost their checkbox; keyboard focus stays in the list after a change.
- Pages and forms load when needed: first load went from 323 to 244 kB compressed.
- Build, lint and 72 tests pass. Real phones and screen readers are not tried (round 6).

## 2026-11-29 — Final audit and refinement plan

- Audited the committed app: code, dependencies, widths, heavy and empty data, keyboard and the production build. Findings F1–F16 are in AUDIT.md.
- Main problems: task titles smaller than intended, the to-do list below the first screen on phones, and a cramped chart on small laptops.
- Planned the fixes in six rounds in PLAN-A-02.md. Nothing in the app changed.

## 2026-11-29 — Progress dropdown

- Project tasks have a progress dropdown in the chart’s task column and the task list; it asks before saving.
- Picking **Blocked** opens the task so an update can say why.
- The chart’s task column is wider on large screens; narrower desktops show the dropdown as an icon.
- Build, lint and 68 tests pass. Tried at 360, 1024 and 1440 px.

## 2026-11-29 — Page layouts

Pages sat in a narrow column at the top with empty space around them.

- Each page opens with a soft green banner (title, buttons, large numbers) and uses side-by-side panels.
- Home: to-do with the next seven days, beside announcements and project progress.
- Team cards with member color bands, project progress bars, announcement notes, a history timeline, two-column More and Trash, tutorial topics beside their steps.
- Build, lint and 68 tests pass. Every page checked at 360, 800 and 1440 px for names, sizes, contrast and sideways scrolling; Home also at 1024 px.

## 2026-11-29 — Questions before changes, sign out, sidebar, tutorial and audit

- Every add, edit, tick, drag, archive, delete, restore and color change asks first, listing what changes. Deleting selects **Cancel** first.
- Sign in with a confirmation; the name changes only by signing out.
- A sidebar replaces the top and bottom bars, with **More**, **Tutorial** and **Sign out** in the account menu. Below 900 px it opens from a menu button.
- New **Tutorial** page.
- Audit: fixed a lost unsent update, narrow chart, tab titles, headings, a skip link, a crash screen, browser protection headers and smaller items. Open items are in AUDIT.md.
- Build, lint and 67 tests pass. Tried at 360, 800, 1000 and 1280 px.

## 2026-11-29 — Milestones built

- A project's tasks can sit under milestones. The list and chart group them, with progress, due state and folding; **No milestone** comes last.
- **Add milestone** on the project; its menu adds a task, edits or deletes. Deleting keeps the tasks, and restoring regroups them.
- The task form has a **Milestone** field. The header names the next milestone; Home and Search show Project › Milestone.
- Warnings for tasks ending after their milestone and milestones ending after the target date.
- History, trash, backup and CSV include milestones. Saved sample data gains three sample milestones without being reset.
- Fixed status icons spilling out of the narrow phone name column.
- Build, lint and 61 tests pass. Tried at 360, 800 and 1280 px.

## 2026-11-29 — Planned milestones

- Two levels: a milestone (long term, with a due date) holds tasks (short term). Tasks may also have no milestone.
- The list and chart group tasks under milestones, with progress worked out from the tasks.
- PLAN-A-00 describes it; PLAN-A-01 has the rules and step 15; PLAN-B-01 adds the table and routes and keeps 12 route files.
- Not built yet.

## 2026-11-29 — Announcements

- Home shows announcements above **Your to-do**, in a card with a strong green outline.
- **Announce** posts a title and optional details. The menu edits, archives or deletes; delete goes to the trash with **Undo**.
- New **Announcements** page with Active and Archived, linked from Home and More. History and backup include them.
- Saved sample data gains two sample announcements without being reset.
- API contract: new announcement routes; members now take `?id=` so the count stays at 12.
- Build, lint and 51 tests pass. Tried at 1280 and 360 px.

## 2026-11-29 — Dragging chart bars built

- On desktop, drag a bar to move it or an end to change one date. Dates show while dragging; letting go saves, with **Undo** and **Retry**; **Escape** cancels.
- Done tasks, archived projects, tablets, phones and touch pointers do not drag.
- The chart now keeps its place when dates change, from a drag or from the task form.
- History calls a change of both dates "moved".
- Build, lint and 49 tests pass. Tried at 1280 px: move, both ends and Undo with the mouse; Escape, scrolling, a failed save, week zoom, touch and the 800 px width with simulated pointer events. Not tried on a real touch device.

## 2026-11-29 — Planned dragging chart bars

- Desktop only: drag a bar to move it, or drag an end to change one date, with Undo.
- No longer out of scope in PROJECTSPECS.md, except on phones and tablets.
- PLAN-A-00 describes it; PLAN-A-01 has the drag rules and step 13. No server change.
- Not built yet.

## 2026-11-29 — Project page reorganized

- Header, filters and tasks share one card; a back arrow replaces the Projects button.
- The header shows the target date, how many tasks are done, and what is overdue, blocked or due soon.
- Done tasks are hidden behind a button, in the list and the chart.
- Chart: the Who column became a small avatar, due dates are shorter with a warning or clock icon, and nothing sits beside the bars.
- The row under the pointer is tinted, controls share one height and the scrollbar is thin.
- Build, lint and 43 tests pass. Tried at 360, 800 and 1280 px. On a small phone the chart tab scrolls the page a little.

## 2026-11-29 — Calmer layout

The screens felt overwhelming, so each one now does one job.

- Navigation is Home, Projects, Team and More, with search and a history bell on top.
- Home shows only your to-do, with Add task (it asks which project).
- Plain task rows; progress shows once a task is started and is changed inside the task.
- Short task form with More details. An existing task shows its progress up front.
- Team is one row per member. The chart has a checkbox only.
- Outlines removed from rows, chips, avatars, icon buttons and titles.
- Home on a phone went from 25 things to tap over 2.7 screens to 7 on one screen (sample data).
- Build, lint and 41 tests pass. Tried at 360, 375 and 1280 px.

## 2026-11-29 — Progress, team view and fixes

From using the app as a member and a leader:

- Added task progress with **Say why**, task updates, a team view, search, what is new since the last visit, **Save and add another** and project target dates.
- Fixed: typed changes lost on back or Escape, deadline not following the start date, task form without its project, phone tab reset on reload, bar names hidden off screen.
- Found and fixed while testing: going back after opening a task from History skipped a page.
- Updated all three plans; the API contract now has 12 routes, the plan's limit.
- Sample data changed shape, so it starts fresh.
- Build, lint and 41 tests pass. Tried at 360 and 1280 px.
- Reminders were left out: they need backend work.

## 2026-11-29 — Home page with your to-do

- The first page is now **Home**: a greeting, **Your to-do** for the chosen name, then the projects.
- The to-do list shows unfinished tasks by deadline, grouped by urgency, with done and Undo.
- Added `GET /api/tasks?assignee=` to the contract and the sample data, plus two sample tasks.
- Build, lint and 31 tests pass. Tried at 360 and 1280 px.

## 2026-11-29 — Light redesign built

- Softened the outlines and colors in PLAN-A-01.md after the second preview was too strong.
- Applied it: light theme, dot pattern, outlined cards and controls, softer status colors, member color edges, calmer chart, light icons.
- Phone chart: Add task moved into the toolbar.
- Synced PLAN-A-00.md, PROJECTSPECS.md and CODEMAP.md.
- Build, lint and 29 tests pass. Screens tried at 360, 768 and 1280 px.

## 2026-11-29 — Light redesign planned

- The dark look was hard on the eyes. Reviewed it in the browser.
- Updated PLAN-A-01.md: white background with a dot pattern, pastel green accents, member color edges, calmer chart, new step 8.
- The preview was still too faint: PLAN-A-01.md now uses solid outlines everywhere, solid green states and stronger member colors.
- No code changed yet. PLAN-A-00.md and PROJECTSPECS.md still describe the dark look until step 8.

## 2026-11-29 — Frontend on sample data

- Built the frontend plan, steps 1–7: theme, "Who are you?", projects, tasks, Gantt chart, history, colors, trash, archive, export, install files.
- Added `shared/` (types, members, palette, limits, input checks, CSV).
- Data comes from a sample implementation of the API contract, saved in the browser.
- Added Fredoka, TanStack Query and Vitest; 29 tests, build and lint pass.
- Tried in the built-in browser at 360, 375, 768 and 1280 px.
- Not checked yet: 390, 1024 and 1440 px, landscape, keyboard use, real phones, installing.

## 2026-11-29 — Frontend and backend plans

- Rewrote PLAN-A-01.md as the client (frontend) plan.
- Added PLAN-B-01.md, the server (backend) plan, with the API contract.
- Synced PROJECTSPECS.md, CODEMAP.md and README.md with the concept.
- Added `deleted_by` to the data model in PLAN-A-00.md, needed by the trash screen.

## 2026-11-29 — Concept draft 3

- Added to PLAN-A-00.md: undo and trash, "Only mine" filter, due-soon highlight, backup and CSV export, add to home screen, task notes and link, project archive.
- A shared passcode was left out on purpose.

## 2026-11-29 — Concept draft 2

- Updated PLAN-A-00.md: dark pastel green theme, Fredoka font, rounded style.
- Added the history log, personal chart colors, name selection, ease-of-use and phone/desktop layouts.

## 2026-11-29 — Initialization

- Scaffolded Vite + React + TypeScript.
- Added MUI, MUI icons and date pickers, Day.js, React Router, Neon serverless driver.
- Pinned TypeScript to `~6.0` (the template shipped 7.0) and Node types to 24.
- Replaced the template demo with a placeholder shell and MUI theme.
- Added `vercel.json`, `.env.example`, `robots.txt`, noindex settings and secret ignores.
- Wrote PROJECTSPECS.md, CODEMAP.md, PLAN-A-00.md, PLAN-A-01.md and this log.
- Created the private GitHub repository.

Not done yet: no features, no Neon database, no Vercel project or deployment.
