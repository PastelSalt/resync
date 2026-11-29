# PLAN-A-00 — Concept

**Status:** Draft 3.

## Idea

One shared place for Syncra to see **who does what, by when, and what changed**.

## Priorities

1. **Easy to use.** Anyone in the group can use it without instructions.
2. **Equally good on phone and desktop.** Neither is an afterthought.
3. **Calm and professional.** Dark pastel green, rounded, uncluttered.

## Look and feel

### Colors

Dark theme only, built on deep green with soft pastel accents.

| Role | Hex |
|---|---|
| Page background | `#0F1A15` |
| Card / panel | `#16241D` |
| Raised (dialogs, menus, hover) | `#1E3027` |
| Divider | `#2E4538` |
| Input and button outline | `#5F8270` |
| Primary (pastel mint) | `#A8D5BA` |
| Primary hover | `#BFE3CC` |
| Text | `#E8F1EA` |
| Secondary text | `#A9BEB0` |
| Overdue / destructive | `#FF8A80` |
| Due soon | `#FFC857` |

Text on primary buttons and Gantt bars is `#0F1A15`.

### Font

**Fredoka**, bundled with the app (`@fontsource-variable/fredoka`).

| Use | Weight | Size |
|---|---|---|
| Headings | 600 | 20–28 px |
| Buttons, labels | 500 | 14–16 px |
| Body, inputs | 400 | 16 px |
| Chart labels, captions | 400 | 13 px minimum |

### Shape and style

| Element | Corner radius |
|---|---|
| Cards, dialogs, bottom sheets | 16 px |
| Buttons, inputs | 12 px |
| Gantt bars | 8 px |
| Chips, color swatches | Fully round |

What keeps it professional:

- Flat surfaces with thin borders; no gradients or heavy shadows.
- One main button per screen, labels in sentence case.
- Consistent 8 px spacing.
- Short, subtle motion (150–200 ms), turned off when the device asks for reduced motion.

## Who is using it

There is no login. On the first visit the app asks **"Who are you?"** and shows the six names as large buttons. The device remembers the choice, and it can be changed any time.

The choice is used to:

- preselect the responsible person on new tasks,
- decide whose color can be changed,
- put a name on history entries.

It is not a security check: anyone can pick any name.

## Member colors

Each person picks one color from 12 pastels. It is used for their bars, chips and history entries, and everyone sees the same colors.

| Color | Hex | Default for |
|---|---|---|
| Mint | `#A8D5BA` | Kyle Zoleta |
| Sky | `#A6D3EE` | Yhvhan Suba |
| Butter | `#F2DC94` | Carlos David Jamandre |
| Lavender | `#CBB8EC` | Harry Nielsen Lagto |
| Apricot | `#F5C49A` | Bruce Wilhem Cuevas |
| Rose | `#F0B3CE` | Mark Dwayne Dela Cruz |
| Sage | `#C3D59F` | |
| Coral | `#F2A7A0` | |
| Periwinkle | `#AFBDF0` | |
| Aqua | `#9DDCD6` | |
| Sand | `#D9C7A7` | |
| Mist | `#C2CCD3` | |

- A color belongs to one person at a time; taken colors show the owner's name and cannot be picked.
- All 12 are light enough for dark text.
- The name always appears with the color, so color is never the only cue.

## Screens

| Screen | Route | Purpose |
|---|---|---|
| Who are you? | first visit | Pick your name |
| Projects | `/` | Active and archived projects |
| Project | `/projects/:id` | Task list and Gantt chart |
| History | `/history` | What changed, by whom, when |
| More | `/more` | Switch name, pick color, trash, backup, add to home screen |
| Trash | `/trash` | Restore or permanently delete |

Navigation is a top bar on desktop and a bottom bar on phones, both with **Projects · History · More**.

### Projects

- Two tabs: **Active** and **Archived**.
- Cards showing name, done / total tasks, latest deadline, overdue and due-soon counts, and the colors of the people involved.
- **Add project**: name (required), description (optional).
- Card menu: rename, archive, export, delete.

### Project

Desktop: list and chart side by side, with rows lined up.

```
+----------------------------------------------------------------------+
| Resync     Projects   History   More                    (o) Kyle     |
+----------------------------------------------------------------------+
| < Projects  Project name  [Only mine] [Day|Week] [Today] [+ Add task]|
+--------------------------------+-------------------------------------+
|     Task        Who     Due    | Dec 1   2   3   4   5   6   7   8   |
| [ ] Wireframes  Kyle    Dec 3  | (=========)     :                   |
| [ ] Database    Yhvhan  Dec 5  |         (=======:===)               |
| [ ] Gantt UI    Carlos  Dec 8  |                 :   (===========)   |
+--------------------------------+-----------------:-------------------+
                                                 today
```

Phone: two tabs, **Tasks** and **Chart**.

```
+------------------------+    +------------------------+
| <  Project name        |    | <  Project name        |
| [ Tasks ]   Chart      |    |   Tasks    [ Chart ]   |
| [Only mine]            |    | [Mine] [Day|Wk] [Today]|
| +--------------------+ |    |           3  4  5  6   |
| |[ ] Wireframes      | |    | Wirefr.  ===)  :       |
| |    (Kyle)  Dec 3   | |    | Database (=====:==)    |
| +--------------------+ |    | Gantt UI       :  (=== |
| +--------------------+ |    |                :       |
| |[ ] Database        | |    |   swipe sideways ->    |
| |    (Yhvhan) Dec 5  | |    |                        |
| +--------------------+ |    |                        |
|          [+ Add task]  |    |          [+ Add task]  |
| Projects  History  More|    | Projects  History  More|
+------------------------+    +------------------------+
```

**Only mine** shows just your tasks, in both the list and the chart. It is off by default, the device remembers it, and a message appears if you have no tasks in the project.

### History

A newest-first log of every change, grouped by day.

```
Today
  (o) Kyle moved the deadline of "Database": Dec 4 -> Dec 5      2:14 PM
  (o) Carlos marked "Wireframes" as done                        11:02 AM
Yesterday
  (o) Harry created the project "Website"                        8:30 PM
```

- Records: project created, renamed, edited, archived, unarchived; task created, edited, marked done, reopened; project or task deleted, restored, permanently deleted; color changed.
- Edits show the old and new value. For notes, it only says they were edited.
- Filter by project and by person. Each project page links to its own history.
- Loads 50 entries at a time, with **Load more**.
- Read-only, and entries stay after the project or task is permanently deleted.

## Tasks

| Field | Required | Starts as |
|---|---|---|
| Title | Yes | Empty |
| Responsible (one person) | Yes | You |
| Start date | Yes | Today |
| Deadline | Yes, on or after the start | Empty |
| Done | — | Off |
| Notes | No | Empty; plain text, up to 2,000 characters |
| Link | No | Empty; one web address (`http` or `https`) |

- Notes and link sit under **More details**, so adding a task stays quick.
- The list shows an icon when a task has notes or a link.
- Links open in a new tab.
- Tasks are sorted by start date, then deadline.

## Gantt chart

The only chart view of the schedule.

- One row per task, bar from start date to deadline, in the responsible person's color.
- Dashed **today** line and a **Today** button that scrolls to it.
- **Done:** faded bar with a check mark.
- **Due soon** (not done, deadline today or within 2 days): amber outline and clock icon, with "Due today", "Due tomorrow" or "Due in 2 days" in the list.
- **Overdue** (deadline passed, not done): red outline and warning icon, also shown in the list.
- Archived projects show no due-soon or overdue warnings.
- Day and week zoom.
- Date header and task names stay in place while scrolling.
- Tap or click a bar to see and edit the task. No drag-and-drop in the first version.
- Built in-house with MUI components: no extra chart library, and full control on small screens.

## Ease of use

- Adding a task takes a title and a deadline; the rest is prefilled.
- Mark a task done straight from the list.
- Dates are picked from a calendar and shown as "Dec 3" (with the year if it is not the current one).
- Empty screens say what to do next and have the button right there.
- A loading placeholder appears while data loads.
- If saving fails, the typed input stays and a **Retry** button appears.
- A short message confirms each save.
- Deleting can always be undone from the message that follows or from the trash.

## Undo and trash

- Deleting a **task** happens right away, with an **Undo** button in the message.
- Deleting a **project** asks for confirmation first, then also offers **Undo**.
- Deleted items go to the **Trash**, which shows what was deleted, by whom and when.
- **Restore** brings an item back. A restored project returns with its tasks.
- A task deleted on its own can be restored only while its project is not in the trash.
- **Delete forever** asks for confirmation and cannot be undone.
- Nothing is removed from the trash automatically.

## Archive

- **Archive** moves a finished project to the **Archived** tab.
- Archived projects can be viewed and exported but not edited.
- **Unarchive** brings a project back.
- When every task in a project is done, the app suggests archiving it. It never archives on its own.

## Backup and export

| Export | Where | Contains |
|---|---|---|
| **Download backup** (JSON) | More | Everything: members, projects, tasks, history, including archived and trashed items |
| **Export tasks** (CSV) | Project menu | One project's tasks, for Excel or Google Sheets |

- File names include the date.
- CSV text is escaped so a spreadsheet never runs it as a formula.
- Backups are downloaded by hand. This version cannot load a backup back into the app.

## Add to home screen

- The app can be installed on a phone or computer and opens in its own window, with its own icon and a dark green title bar.
- **More** shows short steps for installing on iPhone and Android.
- It still needs an internet connection and shows a message when offline.
- The installed app may ask "Who are you?" once more.

## Phone and desktop

| | Phone (< 600 px) | Tablet (600–899 px) | Desktop (900 px +) |
|---|---|---|---|
| Navigation | Bottom bar | Top bar | Top bar |
| Project cards | 1 column | 2 columns | 3–4 columns |
| Project page | Tasks / Chart tabs | Tasks / Chart tabs | Side by side |
| Task form | Full screen | Dialog | Dialog |
| Add task | Floating button | Top button | Top button |

- Touch targets at least 44 px.
- Nothing depends on hover.
- The page never scrolls sideways; only the chart does.
- Inputs use 16 px text so phones do not zoom in.
- Works with a keyboard on desktop, with visible focus outlines.
- Tested at 360, 390, 768, 1024 and 1440 px wide, and with a phone turned sideways.

## Data model

```
members
  id           text, primary key
  name         text, required
  color        text, required, unique

projects
  id           uuid, primary key
  name         text, required
  description  text
  created_at   timestamptz
  archived_at  timestamptz     (empty = active)
  deleted_at   timestamptz     (set = in trash)
  deleted_by   text, references members

tasks
  id           uuid, primary key
  project_id   uuid, references projects (delete cascades)
  title        text, required
  assignee_id  text, references members
  start_date   date, required
  deadline     date, required, >= start_date
  is_done      boolean, default false
  notes        text
  link         text
  created_at   timestamptz
  deleted_at   timestamptz     (set = in trash)
  deleted_by   text, references members

history
  id           bigint, primary key
  created_at   timestamptz
  actor_id     text, references members
  action       text, required
  project_id   uuid            (no foreign key, so entries survive deletion)
  project_name text            (name at the time)
  task_title   text            (title at the time)
  changes      jsonb           (old and new values)
```

The six members are added once when the database is set up.

## API

| Route | Methods |
|---|---|
| `/api/members` | GET |
| `/api/members/[id]` | PATCH (color) |
| `/api/projects` | GET (active or archived), POST |
| `/api/projects/[id]` | GET (with tasks), PATCH (edit, archive), DELETE (to trash) |
| `/api/projects/[id]/tasks` | POST |
| `/api/tasks/[id]` | PATCH, DELETE (to trash) |
| `/api/history` | GET (filter by project, person; paged) |
| `/api/trash` | GET |
| `/api/trash/[type]/[id]` | POST (restore), DELETE (forever) |
| `/api/export` | GET (full JSON, or one project as CSV) |

- Every change sends the selected member and writes its history entry in the same database transaction.
- All queries are parameterized and all input is validated on the server.

## Syncing

Data reloads when a page opens, after each change, and when the browser tab regains focus. No live updates. If two people edit the same task, the last save wins, and history shows both edits.
