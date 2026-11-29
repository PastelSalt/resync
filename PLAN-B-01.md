# PLAN-B-01 — Server (Backend)

**Status:** Not started, except part of step 2. Based on [PLAN-A-00.md](PLAN-A-00.md). Frontend plan: [PLAN-A-01.md](PLAN-A-01.md).

## Goal

A deployed API on Vercel, backed by Neon, that covers everything in the concept: projects, tasks, member colors, history, trash, archive and export.

## Scope

| In this plan | In PLAN-A-01 |
|---|---|
| Neon, Vercel, database, API, validation, history, export | Screens, theme, Gantt chart, install to home screen |

The **API contract** below is the agreement between the two plans. Change it here first.

## Folders

```
api/       One file per route
server/    Database client, queries, validation, errors, history, CSV
shared/    Types, members, palette, limits, input checks, CSV (used by client and server)
db/        schema.sql, seed.sql
scripts/   Database setup
```

## Technical decisions

| Topic | Decision |
|---|---|
| Function style | `export default { fetch(request) }`, choosing the method inside |
| Route ids | Read from the request path |
| Reads | Neon HTTP query function |
| Writes | Neon `Pool` transaction, opened and closed within the request |
| Validation | `zod` (to add) |
| Imports | Relative paths ending in `.js`, no path aliases |
| TypeScript | `api/tsconfig.json`, because Vercel does not support project references or path aliases |
| Function count | 12 files, which is the most the plan allows; combine routes before adding more. Keep at 12 or fewer for the Hobby plan (confirm the limit before adding routes) |

The import and TypeScript rows must be confirmed by the first deployment (step 1).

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
| `assignee_id` | text | Required, references `members` |
| `start_date` | date | Required |
| `deadline` | date | Required, not before `start_date` |
| `status` | text | `todo` (default), `in_progress`, `blocked`, `review`, `done` |
| `notes` | text | Up to 2,000 characters |
| `link` | text | `http` or `https`, up to 2,000 characters |
| `created_at` | timestamptz | Defaults to now |
| `deleted_at` | timestamptz | Set = in trash |
| `deleted_by` | text | References `members` |

| `history` | Type | Rules |
|---|---|---|
| `id` | bigint | Primary key, increasing |
| `created_at` | timestamptz | Defaults to now |
| `actor_id` | text | References `members` |
| `action` | text | Required |
| `project_id` | uuid | No foreign key |
| `task_id` | uuid | No foreign key |
| `project_name` | text | Name at the time |
| `task_title` | text | Title at the time |
| `announcement_title` | text | Title at the time |
| `milestone_name` | text | Name at the time |
| `changes` | jsonb | `{ field: { from, to } }` |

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

| `task_updates` | Type | Rules |
|---|---|---|
| `id` | uuid | Primary key, generated |
| `task_id` | uuid | References `tasks`, delete cascades |
| `author_id` | text | References `members` |
| `body` | text | Required, 1–1,000 characters |
| `created_at` | timestamptz | Defaults to now |

Indexes: `tasks(project_id)`, `milestones(project_id)`, `task_updates(task_id)`, `history(project_id, id)`, `history(actor_id, id)`.

Dates are selected as text (`YYYY-MM-DD`) so they never shift by time zone.

## API contract

### General

- JSON in and out, camelCase names. Dates are `YYYY-MM-DD`; times are ISO 8601.
- Every `POST`, `PATCH` and `DELETE` sends the header `X-Member-Id`.
- Responses send `Cache-Control: no-store`. No CORS headers.
- Errors: `{ "error": { "code", "message", "fields?" } }`

| Status | Code | When |
|---|---|---|
| 400 | `validation_failed` | Bad input; `fields` says which |
| 400 | `actor_required` | Missing or unknown `X-Member-Id` |
| 403 | `forbidden` | Changing another person's color |
| 404 | `not_found` | Missing, or in the trash |
| 405 | `method_not_allowed` | Wrong method |
| 409 | `color_taken` | Color belongs to someone else |
| 409 | `project_archived` | Change to an archived project |
| 409 | `project_in_trash` | Restoring a task whose project is in the trash |
| 409 | `announcement_archived` | Editing an archived announcement |
| 500 | `server_error` | Anything else; no database details |

### Shapes

| Name | Fields |
|---|---|
| `Member` | `id`, `name`, `color` |
| `Project` | `id`, `name`, `description`, `targetDate`, `createdAt`, `archivedAt` |
| `ProjectSummary` | `Project` + `tasks`: list of `assigneeId`, `deadline`, `status` |
| `Task` | `id`, `projectId`, `milestoneId`, `title`, `assigneeId`, `startDate`, `deadline`, `status`, `notes`, `link`, `createdAt`, `updateCount` |
| `TaskUpdate` | `id`, `taskId`, `authorId`, `body`, `createdAt` |
| `AssignedTask` | `Task` + `projectName`, `milestoneName` |
| `HistoryEntry` | `id` (text), `createdAt`, `actorId`, `action`, `projectId`, `projectName`, `taskId`, `taskTitle`, `announcementTitle`, `milestoneName`, `changes` |
| `Announcement` | `id`, `title`, `body`, `authorId`, `createdAt`, `editedAt`, `archivedAt` |
| `TrashedAnnouncement` | `id`, `title`, `deletedAt`, `deletedBy` |
| `Milestone` | `id`, `projectId`, `name`, `dueDate`, `createdAt` |
| `TrashedMilestone` | `id`, `name`, `projectId`, `projectName`, `deletedAt`, `deletedBy`, `canRestore` |
| `TrashedProject` | `id`, `name`, `deletedAt`, `deletedBy`, `taskCount` |
| `TrashedTask` | `id`, `title`, `projectId`, `projectName`, `deletedAt`, `deletedBy`, `canRestore` |

The client works out overdue and due soon from the device date, so the server never needs to know "today".

### Routes

| Method and route | Send | Receive |
|---|---|---|
| `GET /api/members` | | `Member[]` |
| `PATCH /api/members?id=` | `color` | `Member` |
| `GET /api/announcements?view=active\|archived` | | `Announcement[]`, newest first |
| `POST /api/announcements` | `title`, `body?` | `Announcement` (201) |
| `PATCH /api/announcements?id=` | `title?`, `body?`, `archived?` | `Announcement` |
| `DELETE /api/announcements?id=` | | 204, moved to trash |
| `GET /api/projects?view=active\|archived` | | `ProjectSummary[]` |
| `POST /api/projects` | `name`, `description?`, `targetDate?` | `Project` (201) |
| `GET /api/projects/[id]` | | `Project` + `milestones: Milestone[]`, `tasks: Task[]` |
| `PATCH /api/projects/[id]` | `name?`, `description?`, `targetDate?`, `archived?` | `Project` |
| `DELETE /api/projects/[id]` | | 204, moved to trash |
| `POST /api/milestones` | `projectId`, `name`, `dueDate` | `Milestone` (201) |
| `PATCH /api/milestones?id=` | `name?`, `dueDate?` | `Milestone` |
| `DELETE /api/milestones?id=` | | 204, moved to trash |
| `POST /api/tasks` | `projectId`, `title`, `assigneeId`, `startDate`, `deadline`, `milestoneId?`, `status?`, `notes?`, `link?` | `Task` (201) |
| `GET /api/tasks` | | `AssignedTask[]` from active projects, soonest deadline first |
| `PATCH /api/tasks/[id]` | Any task field, including `status` | `Task` |
| `DELETE /api/tasks/[id]` | | 204, moved to trash |
| `GET /api/tasks/[id]/updates` | | `TaskUpdate[]`, newest first |
| `POST /api/tasks/[id]/updates` | `body` | `TaskUpdate` (201) |
| `GET /api/history?project=&member=&before=` | | `entries` (50 at most), `nextCursor` |
| `GET /api/trash` | | `projects`, `milestones`, `tasks`, `announcements` |
| `POST /api/trash/[type]/[id]` | | 204, restored |
| `DELETE /api/trash/[type]/[id]` | | 204, deleted forever |
| `GET /api/export?format=json&date=` | | Backup file |
| `GET /api/export?format=csv&project=&date=` | | CSV file |

`type` is `project`, `milestone`, `task` or `announcement`.

Members, announcements and milestones take `?id=`, and tasks are created through `/api/tasks`, so that the count stays at 12.

## Rules the server enforces

- **Archived projects** accept only unarchive, delete and export. Their tasks cannot be added, edited, deleted or restored. A task already in the trash can still be deleted forever.
- **Trashed projects and tasks**, including every task of a trashed project, are hidden everywhere except the trash and the full backup.
- The task list holds only tasks from active projects: not archived, not trashed. The client filters it for the to-do list, team view and search.
- Updates can be added only to a task that is not trashed, in an active project. They are never edited.
- A restored project returns as it was, including archived state. Tasks deleted on their own stay in the trash.
- **Delete forever** works only on items already in the trash.
- A person can change only their own color. This relies on the name picked in the app and is not real security.
- A task’s milestone must be in the same project and not in the trash.
- Trashing a milestone keeps its tasks and their link. While it is there, those tasks are returned with no milestone; restoring it brings the grouping back.
- Milestones of archived or trashed projects follow the same rules as their tasks.
- Anyone can post, edit, archive and delete any announcement. An archived one accepts only unarchive and delete.
- A change that alters nothing writes no history.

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

## Export

- **JSON:** members, projects, milestones, tasks, updates, announcements and history, including archived and trashed items, with a format version number.
- **CSV:** one project's tasks (trashed ones left out): Title, Responsible, Start date, Deadline, Progress, Notes, Link, Milestone.
- CSV starts with a UTF-8 marker for Excel and escapes cells that begin with `=`, `+`, `-`, `@`, tab or return.
- The client sends `date` so the file name matches the user's day.

## Steps

### 1. Infrastructure

- [ ] Create the Neon project in the region closest to the group, with a separate `dev` branch.
- [ ] Create the Vercel project, link the GitHub repository, and use the same region.
- [ ] Choose a hard-to-guess domain.
- [ ] Set `DATABASE_URL`: production branch for Production, `dev` branch for Preview and `.env.local`.
- [ ] Deploy a temporary `/api/health` route that imports from `server/` to confirm the setup, then remove it.
- [ ] Check that the production link opens without a Vercel sign-in.

### 2. Shared contract

- [x] Types, member ids, color palette and limits in `shared/` (also progress values, input checks and CSV, built with the frontend).
- [ ] TypeScript settings covering `api/`, `server/`, `shared/` and `scripts/`.

### 3. Database

- [ ] `db/schema.sql` and `db/seed.sql` (six members with default colors; safe to run twice).
- [ ] `npm run db:setup` script; run it on both branches.

### 4. Foundation

- [ ] Database client, request parsing, validation, error responses.
- [ ] History writer used by every change.

### 5. Routes

- [ ] Members.
- [ ] Projects, including archive.
- [ ] Tasks, including the list across projects.
- [ ] Task updates.
- [ ] Announcements.
- [ ] Milestones.
- [ ] History with filters and paging.
- [ ] Trash: list, restore, delete forever.
- [ ] Export.

### 6. Check

- [ ] Add Vitest; test validation, history differences and CSV escaping.
- [ ] Try every route and error code against the `dev` branch.
- [ ] Confirm a failed change leaves no history entry.
- [ ] `npm run build` and `npm run lint` pass.
- [ ] Update LOG.md and CODEMAP.md.

## Order with PLAN-A-01

Do steps 1 and 2 first. After that, frontend and backend can be built at the same time.

## Done when

Every route in the contract works on the deployed site, each change appears in history, and data survives a refresh.
