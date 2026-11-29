# PLAN-B-01 — Server (Backend)

**Status:** A working first version is live at [resync-syncra.vercel.app](https://resync-syncra.vercel.app); saving was confirmed there on 2026-11-29. Still open: the preview database, a restore into Neon and the rest of step 6. The contract also covers the changes of [PLAN-S-01.md](PLAN-S-01.md) (several people, prerequisites, backup format 4), which are live since 2026-11-29. Based on [PLAN-A-00.md](PLAN-A-00.md). Frontend plan: [PLAN-A-01.md](PLAN-A-01.md).

## Goal

A deployed API on Vercel, backed by Neon, that covers everything the app already does on sample data, so the six members share one set of projects.

## Scope

| In this plan | In PLAN-A-01 |
|---|---|
| Neon, Vercel, database, API, validation, history, export, backups, and connecting the app to the API | Screens, theme, Gantt chart, install to home screen |

The **API contract** below is the agreement between the app and the server. Change it here first.

## What the review changed

| Found | Change |
|---|---|
| The plan used 12 functions, and the free plan allows 12 | One function with a router |
| Neon now recommends the standard Postgres driver on Vercel | `pg` replaces `@neondatabase/serverless` |
| `shared/` already checks input | `zod` is not needed |
| Edit forms send every field, so saving a form opened earlier would undo a teammate’s change | Forms send only what changed |
| No step made the app use the API | New section **The app’s side** |
| Reading the CSV file as text would drop the mark Excel needs | The app keeps it |
| A browser that used sample data would hide what is **New** | Clear the sample markers on the switch |
| A backup cannot be loaded back, and the free database rewinds only 6 hours | Restore script and nightly backup |
| One `schema.sql` cannot change a database that has data | Numbered migrations |
| A bad id or wrong value type would become a server error | **Request rules** |
| Routes were to be tried by hand | The same tests run on sample data and on the server |
| Vercel limits who can deploy and starts in a US region | Added to the trial deployment |

## Your call

The plan below assumes the recommended answers.

| Question | Recommended | Why |
|---|---|---|
| One function instead of 12 files? | Yes | No limit to work around, and one place reuses the database connections |
| Standard Postgres driver? | Yes | One driver for reading and writing, and tests run without an account |
| Back up every night? | Yes | Anyone with the link can delete forever, and 6 hours is easy to miss |
| Make **Delete forever** wait 7 days in the trash? | No, for now | Nightly backups cover mistakes without another rule to learn |

## Folders

```
api/       index.ts: the one function, and the TypeScript settings Vercel reads
server/    Router, request checks, rules, queries and history, database access
shared/    API interface, types, errors, members, input checks, history diffs, exports
db/        migrations/ (numbered SQL files), seed.sql
scripts/   Database setup and restore
tests/     The API tests that sample data and server both run
```

## Technical decisions

| Topic | Decision |
|---|---|
| Function | `api/index.ts` exports `default { fetch(request) }`. A rewrite in `vercel.json` sends every `/api/…` path to it |
| Routing | `server/router.ts` matches method and path |
| Driver | `pg` with a small pool, handed to `attachDatabasePool` from `@vercel/functions`; Neon’s pooled connection string |
| Database access | A small interface (query, transaction) with two versions: `pg`, and PGlite (Postgres inside Node) for tests |
| Rules | `server/` implements the same `ApiClient` interface as the sample data; the router only translates HTTP |
| Input checks | Check that each value has the right type, then use `shared/validate.ts` |
| Imports | Relative paths ending in `.js`, no path aliases |
| TypeScript | `api/tsconfig.json` for Vercel, without path mappings or project references, which it does not support; `tsconfig.server.json` extends it to check everything in `npm run build` |
| Local work | A Vite plugin serves `/api` with the same router, so `npm run dev` needs no Vercel tool |
| Tests | `tests/apiContract.ts` runs against sample data and the server |

## Database

### Tables

| `members` | Type | Rules |
|---|---|---|
| `id` | text | Primary key: `kyle`, `yhvhan`, `carlos`, `harry`, `bruce`, `mark` |
| `name` | text | Required |
| `color` | text | Required, unique, palette key such as `mint` |

| `projects` | Type | Rules |
|---|---|---|
| `id` | uuid | Primary key, generated |
| `name` | text | Required, 1–100 characters |
| `description` | text | Up to 500 characters |
| `target_date` | date | Optional |
| `created_at` | timestamptz | Defaults to now |
| `archived_at` | timestamptz | Empty = active |
| `deleted_at` | timestamptz | Set = in trash |
| `deleted_by` | text | References `members` |

| `milestones` | Type | Rules |
|---|---|---|
| `id` | uuid | Primary key, generated |
| `project_id` | uuid | References `projects`, delete cascades |
| `name` | text | Required, 1–100 characters |
| `due_date` | date | Required |
| `created_at` | timestamptz | Defaults to now |
| `deleted_at` | timestamptz | Set = in trash |
| `deleted_by` | text | References `members` |

| `tasks` | Type | Rules |
|---|---|---|
| `id` | uuid | Primary key, generated |
| `project_id` | uuid | References `projects`, delete cascades |
| `milestone_id` | uuid | Optional, references `milestones`, emptied if it is deleted forever |
| `title` | text | Required, 1–200 characters |
| `assignee_id` | text | Required, references `members`. The first of the list below |
| `assignee_ids` | text[] | 1–6 member ids. Empty on tasks saved before it existed |
| `start_date` | date | Required |
| `deadline` | date | Required, not before `start_date` |
| `status` | text | `todo` (default), `in_progress`, `blocked`, `review`, `done` |
| `notes` | text | Up to 2,000 characters |
| `link` | text | `http` or `https`, up to 2,000 characters |
| `created_at` | timestamptz | Defaults to now |
| `deleted_at` | timestamptz | Set = in trash |
| `deleted_by` | text | References `members` |

| `task_prerequisites` | Type | Rules |
|---|---|---|
| `task_id` | uuid | References `tasks`, delete cascades |
| `prerequisite_id` | uuid | References `tasks`, delete cascades; not `task_id`. The pair is the key |

| `task_updates` | Type | Rules |
|---|---|---|
| `id` | uuid | Primary key, generated |
| `task_id` | uuid | References `tasks`, delete cascades |
| `author_id` | text | References `members` |
| `body` | text | Required, 1–1,000 characters |
| `created_at` | timestamptz | Defaults to now |

| `announcements` | Type | Rules |
|---|---|---|
| `id` | uuid | Primary key, generated |
| `title` | text | Required, 1–120 characters |
| `body` | text | Up to 1,000 characters |
| `author_id` | text | Required, references `members` |
| `created_at` | timestamptz | Defaults to now |
| `edited_at` | timestamptz | Set when the title or body changes |
| `archived_at` | timestamptz | Empty = active |
| `deleted_at` | timestamptz | Set = in trash |
| `deleted_by` | text | References `members` |

| `history` | Type | Rules |
|---|---|---|
| `id` | bigint | Primary key, identity (always increasing) |
| `created_at` | timestamptz | Defaults to now |
| `actor_id` | text | References `members` |
| `action` | text | Required |
| `project_id` | uuid | No foreign key, so entries outlive what they describe |
| `task_id` | uuid | No foreign key |
| `project_name` | text | Name at the time |
| `task_title` | text | Title at the time |
| `announcement_title` | text | Title at the time |
| `milestone_name` | text | Name at the time |
| `changes` | jsonb | `{ field: { from, to } }` |

Indexes: `tasks(project_id)`, `milestones(project_id)`, `task_updates(task_id)`, `task_prerequisites(prerequisite_id)`, `history(project_id, id)`, `history(actor_id, id)`.

The database also enforces lengths, the list of `status` values and the order of the two dates.

### Migrations

- `db/migrations/001_init.sql` creates the tables; `002_people_and_prerequisites.sql` adds the list of people and the prerequisites. Later changes get a new numbered file; applied files are never edited.
- A `schema_migrations` table records what has run.
- `db/seed.sql` adds the six members with default colors and is safe to run twice. Real data otherwise starts empty.

### Values

Dates are selected as text (`YYYY-MM-DD`) so they never shift by time zone. Times are sent as ISO 8601, history ids as text and counts as numbers.

## API contract

### General

- JSON in and out, camelCase names. Dates are `YYYY-MM-DD`; times are ISO 8601.
- Every `POST`, `PATCH` and `DELETE` sends the header `X-Member-Id`.
- A `PATCH` changes only the fields it sends.
- Responses send `Cache-Control: no-store`. No CORS headers.
- Errors: `{ "error": { "code", "message", "fields?" } }`

| Status | Code | When |
|---|---|---|
| 400 | `validation_failed` | Bad input; `fields` says which |
| 400 | `actor_required` | Missing or unknown `X-Member-Id` |
| 403 | `forbidden` | Changing another person's color |
| 404 | `not_found` | Missing, in the trash, or no such route |
| 405 | `method_not_allowed` | Wrong method |
| 409 | `color_taken` | Color belongs to someone else |
| 409 | `project_archived` | Change to an archived project |
| 409 | `project_in_trash` | Restoring a task or milestone whose project is in the trash |
| 409 | `announcement_archived` | Editing an archived announcement |
| 500 | `server_error` | Anything else; no database details |

### Request rules

- A body must be a JSON object, sent as `application/json`, of at most 100 KB.
- Values of the wrong type give `validation_failed`; `assigneeIds` and `prerequisiteIds` must be lists of text. Unknown fields are ignored.
- An id in the path that is not a valid id gives `not_found`. A bad query value gives `validation_failed`.
- Text with the null character, and dates in year 0000, are refused: the database cannot store them.
- Server errors are logged with the route and the error, never with what was typed.

### Shapes

Defined in `shared/types.ts`.

| Name | Fields |
|---|---|
| `Member` | `id`, `name`, `color` |
| `Project` | `id`, `name`, `description`, `targetDate`, `createdAt`, `archivedAt` |
| `ProjectSummary` | `Project` + `tasks`: list of `assigneeIds`, `deadline`, `status` |
| `Task` | `id`, `projectId`, `milestoneId`, `title`, `assigneeIds`, `prerequisiteIds`, `startDate`, `deadline`, `status`, `notes`, `link`, `createdAt`, `updateCount` |
| `TaskUpdate` | `id`, `taskId`, `authorId`, `body`, `createdAt` |
| `AssignedTask` | `Task` + `projectName`, `milestoneName` |
| `HistoryEntry` | `id` (text), `createdAt`, `actorId`, `action`, `projectId`, `projectName`, `taskId`, `taskTitle`, `announcementTitle`, `milestoneName`, `changes` |
| `Announcement` | `id`, `title`, `body`, `authorId`, `createdAt`, `editedAt`, `archivedAt` |
| `TrashedAnnouncement` | `id`, `title`, `deletedAt`, `deletedBy` |
| `Milestone` | `id`, `projectId`, `name`, `dueDate`, `createdAt` |
| `TrashedMilestone` | `id`, `name`, `projectId`, `projectName`, `deletedAt`, `deletedBy`, `canRestore` |
| `TrashedProject` | `id`, `name`, `deletedAt`, `deletedBy`, `taskCount` |
| `TrashedTask` | `id`, `title`, `projectId`, `projectName`, `deletedAt`, `deletedBy`, `canRestore` |

`assigneeIds` holds one or more member ids in team order. For pages opened before it existed, every task sent also has `assigneeId` (the first), and a request may send `assigneeId` instead of a list of one. Remove both in a later release.

The app works out overdue and due soon from the device date, so the server never needs to know "today".

### Routes

| Method and route | Send | Receive |
|---|---|---|
| `GET /api/members` | | `Member[]` |
| `PATCH /api/members/:id` | `color` | `Member` |
| `GET /api/announcements?view=active\|archived` | | `Announcement[]` |
| `POST /api/announcements` | `title`, `body?` | `Announcement` (201) |
| `PATCH /api/announcements/:id` | `title?`, `body?`, `archived?` | `Announcement` |
| `DELETE /api/announcements/:id` | | 204, moved to trash |
| `GET /api/projects?view=active\|archived` | | `ProjectSummary[]` |
| `POST /api/projects` | `name`, `description?`, `targetDate?` | `Project` (201) |
| `GET /api/projects/:id` | | `Project` + `milestones: Milestone[]`, `tasks: Task[]` |
| `PATCH /api/projects/:id` | `name?`, `description?`, `targetDate?`, `archived?` | `Project` |
| `DELETE /api/projects/:id` | | 204, moved to trash |
| `POST /api/milestones` | `projectId`, `name`, `dueDate` | `Milestone` (201) |
| `PATCH /api/milestones/:id` | `name?`, `dueDate?` | `Milestone` |
| `DELETE /api/milestones/:id` | | 204, moved to trash |
| `GET /api/tasks` | | `AssignedTask[]` from active projects |
| `POST /api/tasks` | `projectId`, `title`, `assigneeIds`, `startDate`, `deadline`, `milestoneId?`, `prerequisiteIds?`, `status?`, `notes?`, `link?` | `Task` (201) |
| `PATCH /api/tasks/:id` | Any task field, including `status` | `Task` |
| `DELETE /api/tasks/:id` | | 204, moved to trash |
| `GET /api/tasks/:id/updates` | | `TaskUpdate[]` |
| `POST /api/tasks/:id/updates` | `body` | `TaskUpdate` (201) |
| `GET /api/history?project=&member=&before=` | | `entries` (50 at most), `nextCursor` |
| `GET /api/trash` | | `projects`, `milestones`, `tasks`, `announcements` |
| `POST /api/trash/:type/:id` | | 204, restored |
| `DELETE /api/trash/:type/:id` | | 204, deleted forever |
| `GET /api/export?format=json&date=` | | Backup file |
| `GET /api/export?format=csv&project=&date=` | | CSV file |

`type` is `project`, `milestone`, `task` or `announcement`.

### Order

| List | Order |
|---|---|
| `GET /api/tasks` | Deadline, start date, creation |
| A project’s tasks | Start date, deadline, creation |
| Milestones | Due date, creation |
| Projects, announcements | Newest first |
| Updates, history, trash | Newest first |

## Rules the server enforces

- **Archived projects** accept only unarchive, delete and export. Their tasks and milestones cannot be added, edited, deleted or restored. One already in the trash can still be deleted forever.
- **Trashed projects and tasks**, including every task of a trashed project, are hidden everywhere except the trash and the full backup. Their updates cannot be read.
- The task list holds only tasks from active projects: not archived, not trashed. The app filters it for the to-do list, team view and search.
- Updates can be added only to a task that is not trashed, in an active project. They are never edited.
- A restored project returns as it was, including archived state. Tasks deleted on their own stay in the trash.
- **Delete forever** works only on items already in the trash. A project takes its milestones, tasks and updates with it. History stays.
- A person can change only their own color. This relies on the name picked in the app and is not real security.
- A task’s milestone must be in the same project and not in the trash. Leaving `milestoneId` out keeps it.
- Trashing a milestone keeps its tasks and their link. While it is there, those tasks are returned with no milestone; restoring it brings the grouping back. Deleting it forever empties the link.
- Prerequisites are tasks of the same project, at most 50, never the task itself, and never in a loop (links involving trashed tasks count).
- A prerequisite in the trash is left out of what is sent but stays linked, also when the task is saved. Restoring it brings the link back; deleting it forever removes it. An unfinished prerequisite blocks nothing.
- Anyone can post, edit, archive and delete any announcement. An archived one accepts only unarchive and delete.
- A change that alters nothing writes no history.

### One change, one transaction

Each change locks the project row first and then the item, checks the rules, writes the change and writes its history. If anything fails, none of it is saved. This stops two people from slipping past a rule at the same moment.

## History

Written in the same transaction as the change it describes.

| Area | Actions |
|---|---|
| Project | `project.created`, `.renamed`, `.edited`, `.archived`, `.unarchived`, `.deleted`, `.restored`, `.purged` |
| Task | `task.created`, `.edited`, `.status`, `.done`, `.reopened`, `.update_added`, `.deleted`, `.restored`, `.purged` |
| Member | `member.color_changed` |
| Milestone | `milestone.created`, `.edited`, `.deleted`, `.restored`, `.purged` |
| Announcement | `announcement.posted`, `.edited`, `.archived`, `.unarchived`, `.deleted`, `.restored`, `.purged` |

- A change to `status` records `task.done` when it becomes done, `task.reopened` when it stops being done, and `task.status` otherwise. Other fields changed at the same time record `task.edited` as well.
- Project `targetDate` changes record `project.edited`.
- A posted update records `task.update_added`, without its text.
- For notes, record that they changed, not the text.
- Moving a task records `task.edited` with the old and new milestone names.
- A change of people records `assigneeIds` (ids joined by commas); entries from before use `assigneeId`. A change of prerequisites records `prerequisites` (titles at the time, joined by semicolons).

## Export and backups

### Export

- **JSON:** members, projects, milestones, tasks, prerequisites (`taskId`, `prerequisiteId`), updates, announcements and history, including archived and trashed items, with `formatVersion: 4`. Sent as a stream, so the 4.5 MB response limit does not apply as history grows.
- **CSV:** one project's tasks (trashed ones left out): Title, Responsible, Start date, Deadline, Progress, Notes, Link, Milestone, Prerequisites. Several names or titles are joined by semicolons.
- CSV starts with a UTF-8 marker for Excel and escapes cells that begin with `=`, `+`, `-`, `@`, tab or return.
- The app sends `date` so the file name matches the user's day. The file name comes back in `Content-Disposition`.

### Backups

| Layer | Covers |
|---|---|
| Neon restore window | Rewinding the whole database, up to 6 hours back |
| Nightly backup | A GitHub Actions job downloads the JSON export and keeps it for 90 days. The site address is a repository secret |
| Download on **More** | A copy whenever someone wants one |

`npm run db:restore -- <file>` creates the tables if needed and loads a JSON export (format 3 or 4) into an **empty** database, keeping ids and continuing the history numbering. It refuses a database with data, and saves all of the file or none. The app itself has no restore button.

## The app’s side

| Task | Detail |
|---|---|
| HTTP client | `src/lib/api/http.ts` implements `ApiClient`: sends `X-Member-Id`, turns error responses into the same errors as the sample data, and treats an unreachable or unreadable response as `server_error` |
| Files | Read exports without dropping the UTF-8 marker; take the file name from the response |
| Changed fields only | Task, project, milestone and announcement forms send only what changed. Start date and deadline go together |
| Data source | A build uses the real API. Sample data only when asked for (`VITE_SAMPLE_DATA=1`), and in development while there is no `DATABASE_URL`. With real data, **Sample data** and its reset button are hidden |
| Switching over | Remove `resync.sample.*` and `resync.seen.*` from the browser once |
| Fresh data | Keep reloading when the page regains focus. No timed polling, so the database can sleep |
| First request | After a quiet spell the database takes a moment to wake; check that loading placeholders cover it |

Known limits, accepted for six people: two edits to the **same field** keep the later one, and repeating a save whose reply was lost can add an item twice.

## Access and safety

There is no login, as decided. Anyone with the address can read, change and delete, including through the API.

| Measure | Detail |
|---|---|
| Address | `resync-syncra.vercel.app`, chosen by the group. Not listed by search engines, but **easy to guess** |
| Other sites | Writes need a custom header and no CORS is allowed, so another site cannot send them from a member’s browser |
| Flooding | The one rate-limit rule of the free plan, on `/api` |
| Previews | Need a Vercel sign-in and use the `dev` database branch |
| Secrets | `DATABASE_URL` only in `.env.local` and Vercel |

## Platform facts

Checked on 2026-11-29. Check again when setting up.

| Fact | Effect |
|---|---|
| Free (Hobby) Vercel: 12 functions, 4.5 MB bodies (streamed replies excepted), 300 s per request, 1 million calls a month | One function; stream the backup |
| Hobby deploys a private repository only for commits authored by the account owner, and not from an organization | The repository is personal and commits so far are by its owner. Others’ commits would not deploy |
| Vercel’s pages do not say how a co-author line is treated; a commit with one deployed | Nothing to change |
| Functions run in the US (`iad1`) unless set | `vercel.json` sets Singapore (`sin1`), next to the database; the free plan accepted it |
| Node 24 is available; 26 is the default | Keep `engines` at `24.x` |
| Free Neon: 1 GB storage, 100 compute hours a month, sleeps after 5 idle minutes, 6-hour restore window, 1 manual snapshot | Cap compute at 0.25; back up nightly |

Sources: [Vercel runtimes](https://vercel.com/docs/functions/runtimes), [limits](https://vercel.com/docs/functions/limitations), [Git rules](https://vercel.com/docs/deployments/troubleshoot-project-collaboration), [regions](https://vercel.com/docs/functions/configuring-functions/region), [Neon plans](https://neon.com/docs/introduction/plans), [connecting from Vercel](https://neon.com/docs/guides/vercel-connection-methods).

## Steps

Steps 1 and 2 need no accounts.

### 0. Shared contract

- [x] Types, member ids, color palette, limits, progress values, input checks and CSV in `shared/`.

### 1. Database and rules

- [x] Add `pg`, `@vercel/functions` and, for tests, `@electric-sql/pglite` (with `@types/pg`); remove `@neondatabase/serverless`.
- [x] Migrations, seed and `npm run db:setup` (not yet run against a database online).
- [x] `server/`: database interface, rules, queries and history writer, as an `ApiClient`.
- [x] Turn `mock.test.ts` into the shared suite; add tests for failed changes leaving nothing behind.

### 2. HTTP layer

- [x] Router, request rules, errors, streamed export.
- [x] `api/index.ts`, the rewrite, TypeScript settings and the Vite plugin.
- [x] Test every route and error code.

### 3. Trial deployment

Needs a Vercel account connected to the repository owner’s GitHub account, and a Neon account.

- [x] Neon project `resync` in Singapore with a `dev` branch, compute capped at 0.25.
- [x] Vercel project `resync-syncra` in the same region, linked to the repository.
- [x] `DATABASE_URL` for Production.
- [ ] `DATABASE_URL` of the `dev` branch for Preview and `.env.local`. Until then previews cannot load data.
- [x] Tables and members on both branches, created with the same SQL through Neon’s tools.
- [x] Merge the work into `main`, which production deploys from.
- [x] Confirmed: the commit deploys, paths reach the function, the region is accepted, production opens without a Vercel sign-in and reads the database.
- [x] Saving confirmed on the deployed site.
- [ ] Confirm that previews use `dev`.
- [x] Rate-limit rule: 600 requests a minute from one address on `/api`. Not tested by exceeding it.

### 4. Connect the app

- [x] Everything in **The app’s side**, tried in a browser against the server on a database kept in memory, including a slow and an unreachable server.

### 5. Backups

- [x] Restore script and `npm run db:restore`, tested on Postgres inside Node.
- [ ] Try it into an empty branch.
- [x] Nightly job: `.github/workflows/backup.yml`.
- [x] On `main` with the `SITE_URL` secret; one run by hand passed its format check.
- [x] Download a backup and look through it: on 2026-11-29 the live data was compared before and after migration 002.

### 6. Check

- [ ] Every screen on the deployed site, on a phone and a computer.
- [ ] Two devices editing different fields of one task keep both changes.
- [x] `npm run build`, `npm run lint` and `npm test` pass.
- [x] Update PROJECTSPECS, CODEMAP.md, README.md and LOG.md.

## Done when

Every route works on the deployed site, two members see each other’s changes after returning to the page, each change appears in history, and a backup restores into an empty database with the same counts.
