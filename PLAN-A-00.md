# PLAN-A-00 — Concept

**Status:** Draft 11.

## Idea

One shared place for Syncra to see **who does what, by when, and what changed**.

## Priorities

1. **Easy to use.** Anyone in the group can use it without instructions.
2. **Equally good on phone and desktop.** Neither is an afterthought.
3. **Calm and professional.** Light with pastel green, rounded, uncluttered.

## Look and feel

Light theme only: a white page with a soft green dot pattern, outlined cards and controls, pastel green accents and the **Fredoka** font. Rounded but professional, and comfortable to look at.

Exact colors, outlines and sizes are in the **Look** section of [PLAN-A-01.md](PLAN-A-01.md#look).

## Who is using it

There is no login. The first screen asks **"Who are you?"** and shows the six names as large buttons. Picking one asks to confirm, then signs this device in.

- To use another name, **sign out** first (in the account menu or **More**). There is no other way to switch.
- Signing out asks to confirm and returns to **"Who are you?"**.
- The device remembers who is signed in.

The name is used to:

- preselect the responsible person on new tasks,
- decide whose color can be changed,
- put a name on history entries.

Signing in and out is **not security**: there is no password, so anyone with the link can sign out and pick any name. It only stops names being switched casually.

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
- All 12 are light enough for dark text, and each has a darker edge so it stands out on white.
- The name always appears with the color, so color is never the only cue.

## Screens

Each screen does **one job**.

| Screen | Route | Purpose |
|---|---|---|
| Who are you? | when signed out | Sign in with your name |
| Home | `/` | Announcements and your to-do |
| Announcements | `/announcements` | Active and archived announcements |
| Projects | `/projects` | Active and archived projects |
| Project | `/projects/:id` | Task list and Gantt chart |
| Team | `/team` | How each member is doing |
| More | `/more` | Account, tutorial, color, trash, backup, add to home screen |
| Tutorial | `/guide` | How to use each part |
| Search | `/search` | Find tasks by words, person, progress or due date |
| History | `/history` | What changed, by whom, when |
| Trash | `/trash` | Restore or permanently delete |

### Navigation

A **sidebar** on the left, in the style of chat apps:

```
+------------------------+
| Resync            [<<] |
|                        |
|  Home                  |
|  Projects              |
|  Team                  |
|  Announcements         |
|  Search                |
|  History          (3)  |
|                        |
|  Your projects         |
|   Capstone system      |
|   Group website        |
|                        |
|------------------------|
| (K) Kyle Zoleta     ^  |  <- account: More, Tutorial, Sign out
+------------------------+
```

- On desktop it is always there and can be folded to a narrow strip of icons. It starts folded on small laptops, and the device remembers the choice.
- Below 1200 px a project page folds it to give the chart room. Opening it there lasts until you leave that page, and the saved choice stays.
- On phones and tablets a menu button in a slim top bar opens it. A dot on the button shows there is new history.
- **More** lives in the account menu at the bottom, with **Tutorial** and **Sign out**.
- **Your projects** lists up to 8 active projects, then **All projects** when there are more.

### Page layout

Pages use the width of the screen instead of a narrow column at the top.

- Each main page opens with a **banner**: a soft green panel with the title, one line of context, the main buttons and a few large numbers.
- An underlined number opens the matching list. While loading, a placeholder stands where the number goes.
- Below it, content sits in **panels**, side by side on desktop and stacked on phones. A panel has its own heading.
- Each screen still does one job. The banner and side panels only summarize or filter it.

| Page | Under the banner |
|---|---|
| Home | Left: **Your to-do** with the next 7 days. Right: announcements and project progress |
| Projects | Cards with a progress bar, filling the row |
| Team | One card per member, with a band in their color |
| Announcements | Notes side by side |
| Search | The search fields in the banner, results below |
| History | Filters on the left, a timeline on the right |
| More | Cards in two columns |
| Tutorial | Topics on the left, steps on the right |
| Trash | Items in two columns |

### Home

Group announcements and what **you** need to do next.

```
+---------------------------------------------------------------------+
| Hi, Kyle                                        3       1       1   |
| Sunday, November 29. 2 tasks need attention.   to do  overdue  soon |
| [Announce]  [+ Add task]                                            |
+---------------------------------------------------------------------+
+-----------------------------------------+ +-------------------------+
| Your to-do                            3 | | Announcements   See all |
|  Su  Mo  Tu  We  Th  Fr  Sa             | |  Check-in this Friday : |
|  29  30  1   2   3   4   5              | |  Harry, yesterday       |
|      o                                  | +-------------------------+
|-----------------------------------------| +-------------------------+
| [ ] Review the project plan             | | Projects                |
|     Capstone system, Overdue, Nov 28    | |  Capstone system  2/8   |
| [ ] Set up the repository   In progress | |  [====--------]         |
|     Group website, Due tomorrow         | |  Group website    0/4   |
+-----------------------------------------+ +-------------------------+
```

- The banner counts your unfinished, overdue and due-soon tasks. Each number opens those tasks in Search.
- The week strip marks the days on which your tasks are due.
- **Projects** shows how far along each active project is.
- On phones the order is banner, announcements, to-do, projects, so the first task shows without scrolling:
  - The banner is the greeting, **Add task** beside it, and the counts on one line.
  - Announcements are one line with the newest title, which opens, and **See all**. **Announce** is inside it, or on the line when there are none.
  - The week strip sits under the list.
- With no projects, Home shows a welcome panel with the first steps, **Add a project** and **Open tutorial**. **Add task** explains that a project comes first and offers to add one.

- Lists unfinished tasks assigned to the name chosen on the device, from all active projects, soonest deadline first.
- Each row shows the title, project and due date. The date turns amber when due soon and red when overdue.
- Progress shows only once a task has been started.
- Tick a task to mark it done: it asks first, and the message offers **Undo**.
- Tap a task to see and edit it.
- **Add task** asks which project it belongs to.
- Shows 5 tasks, with **Show all** for the rest.
- When nothing is left it says you are all caught up.
- Switching your name switches the list.

- Active announcements sit above the to-do list (see **Announcements**).

### Projects

- Two tabs: **Active** and **Archived**.
- Cards showing name, done / total tasks, target date or latest deadline, overdue, due-soon and blocked counts, and the colors of the people involved.
- **Add project**: name (required), description and **target date** (optional).
- The target date is when the whole project is due. Cards show the days left or that it has passed, and the project warns when tasks end after it.
- Card menu: rename, archive, export, delete.

### Team

- One row per member with the number of open tasks.
- Overdue and blocked counts appear only when there are any.
- Tapping a member opens their tasks in Search.

### Project

Everything about one project sits in **one card**, read from top to bottom: what it is, how it is going, how to view it, the tasks.

Desktop:

```
+----------------------------------------------------------------------+
| (sidebar on the left)                                                |
+----------------------------------------------------------------------+
| <-  Project name                                    [+ Add task]  :  |
|     Description                                                      |
|     Target Dec 15, 16 days left   2 of 8 done   2 overdue  1 blocked |
|----------------------------------------------------------------------|
| [Everyone v]                                   [Today] [ Day | Week ]|
|----------------------------------------------------------------------|
| Task                 Due       | Dec 1   2   3   4   5   6   7   8   |
| (K) Wireframes  [v]  ! Dec 3   | (=========)     :                   |
| (Y) Database    [v]  Tomorrow  |         (=======:===)               |
| (C) Gantt UI    [v]  Dec 8     |                 :   (===========)   |
|----------------------------------------------------------------------|
|                          [ Show 2 done tasks ]                       |
+----------------------------------------------------------------------+
```

Phone: the same card, with two tabs, **Tasks** and **Chart**.

```
+------------------------+    +------------------------+
| <- Project name  (i) : |    | <- Project name  (i) : |
| 2 of 8 done  2 overdue |    | 2 of 8 done  2 overdue |
| [ Tasks ]   Chart      |    |   Tasks    [ Chart ]   |
| [Everyone v]           |    | [P] [Day|Wk] [T] [+]   |
| Wireframes         [v] |    |           3  4  5  6   |
|     Kyle  Overdue      |    | Wirefr.  ===)  :       |
| Database           [v] |    | Database (=====:==)    |
|     Yhvhan  Tomorrow   |    |                :       |
| [ Show 2 done tasks ]  |    | [ Show 2 done tasks ]  |
|          [+ Add task]  |    |                        |
|                        |    |                        |
+------------------------+    +------------------------+
```

- The header counts finished tasks and names only what needs attention: overdue, blocked and due soon.
- On phones the header is the name and those counts. **Details** (the (i) button, with a dot when there is a warning) shows the warnings, description, target date and next milestone.
- A long description shows two lines and **Read more**.
- **Done tasks are tucked away** under a button at the bottom, in the list and the chart. When everything shown is done, they appear without asking.
- The **person filter** shows everyone, only you, or one member. The device remembers it, and a message appears if that person has no tasks in the project.
- Filters sit on the left; view controls (**Today**, **Day / Week**) on the right.
- A phone remembers the open tab when the page reloads.
- In a project with milestones, tasks are grouped under them (see **Milestones**).

### History

A newest-first log of every change, grouped by day.

```
Today
  (o) Kyle moved the deadline of "Database": Dec 4 -> Dec 5      2:14 PM
  (o) Carlos marked "Wireframes" as done                        11:02 AM
Yesterday
  (o) Harry created the project "Website"                        8:30 PM
```

- Opened from **History** in the sidebar.
- Records: project created, renamed, edited, archived, unarchived; task created, edited, progress changed, marked done, reopened, update posted; project or task deleted, restored, permanently deleted; color changed.
- Tapping an entry opens its task or project. Entries new since your last visit are marked **New**.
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
| Progress | Yes | Not started |
| Notes | No | Empty; plain text, up to 2,000 characters |
| Link | No | Empty; one web address (`http` or `https`) |
| Milestone | No | None, or the milestone you added it from |

- A new task first asks only for **title, responsible person and deadline**. Start date, progress, notes and link sit under **More details**.
- An existing task also shows its progress up front. Its updates sit under **More details**, which is open when the task has notes, a link or updates, or is blocked.
- The list shows an icon when a task has notes or a link.
- Links open in a new tab.
- Tasks are sorted by start date, then deadline.
- A task opened anywhere names its project.
- In lists a title shows up to two lines, and in panels one, ending in "…". The task itself shows all of it.

### Progress

**Not started · In progress · Blocked · For review · Done**

- On a project, each task has a **progress dropdown** in the chart’s task column and in its task list. Picking another value asks first.
- Also changed in the task form. Home and Search show progress only once a task is started and not yet done.
- Home and Search rows have a checkbox: ticking sets the task to Done, unticking sets it to In progress. Project rows have only the dropdown.
- After a change, keyboard focus stays on the task, or moves to the next one if it left the list.
- Choosing **Blocked** asks for an update saying why, right below.

### Updates

- Short dated notes on a task, such as "Waiting for the logo", up to 1,000 characters.
- Newest first, each with the writer's name. They cannot be edited or removed.
- The list shows how many updates a task has.

## Milestones

Long-term goals, with the short-term tasks under them. Exactly two levels:

```
Project
  Milestone      long term: a goal with a due date
    Task         short term: one person, a start and a deadline
```

| Field | Required | Limit |
|---|---|---|
| Name | Yes | 100 characters |
| Due date | Yes | |

### How it looks

The list and the chart group tasks the same way. On the chart:

```
| Task                       Due      | Nov 30  1   2   3   4   5   6   7 |
| > (check) Planning    3/3  Nov 25   |                                   |
| v (flag)  Design      1/3  Dec 5    | [####-------------]<>             |
|     (K) Wireframes         Dec 3    | (=============)                   |
|     (Y) Database           Dec 5    |         (=============)           |
| v (flag)  Build       0/1  Dec 15   |                 [-----------------|
|     (C) Gantt UI           Dec 12   |                     (=============|
| v No milestone                      |                                   |
|     (B) Poster             Dec 20   |                                   |
```

- A **milestone row** shows its name, finished tasks out of all, and due date. Tapping the arrow opens or folds it.
- On the chart it has a thin bar from its first task's start to its due date, filled by the share of tasks done, with a diamond on the due date. With no tasks, only the diamond shows.
- Tasks sit indented under their milestone. Tasks without one come last, under **No milestone**.
- A project without milestones looks exactly as it does now.

### Order and progress

- Milestones are ordered by due date, and tasks inside them by start date, then deadline. Nothing is ordered by hand.
- Progress is worked out from the tasks and never set by hand: **done** when it has tasks and all are done, otherwise **overdue** or **due soon** by its due date, with the same rules as tasks.
- Finished milestones start folded; the others start open. The device remembers what you fold.
- Opening a finished milestone shows its tasks. In other milestones, **Show done tasks** works as before.
- The person filter hides milestones with none of that person's tasks. Counts still cover the whole milestone.
- A warning appears when tasks end after their milestone, or a milestone ends after the project's target date.

### Adding and changing

- **Add milestone** sits beside **Add task** (in the menu on phones).
- A milestone's menu has **Add task**, **Edit** and **Delete**.
- The task form has a **Milestone** field once the project has one. Change it to move a task.
- **Delete** asks first and offers **Undo**. Its tasks stay, under **No milestone**, and return to it if it is restored.
- Milestone bars cannot be dragged, and tasks cannot be dragged between milestones.
- In an archived project, milestones are view-only.

### Elsewhere

- Home and Search show **Project › Milestone** on a task.
- The project header names the next unfinished milestone.
- History records milestones added, edited, deleted and restored, and tasks moved between them.
- The CSV export gains a Milestone column, and the backup includes milestones.

## Announcements

Short messages for the whole group, shown at the top of Home.

| Field | Required | Limit |
|---|---|---|
| Title | Yes | 120 characters |
| Details | No | Plain text, 1,000 characters |

- **Announce** on Home posts one. Each shows who posted it, when, and whether it was edited.
- Its menu offers **Edit**, **Archive** and **Delete**. Anyone can use them.
- Newest first. Home shows 3, with **Show all** for the rest. Long details open with **Read more**.
- With no active announcements, Home shows only the button.
- A long title shows two lines and long details three, with **Read more**.
- **Archive** takes it off Home and keeps it under **Archived**. An archived announcement can be unarchived or deleted, not edited.
- **Delete** moves it to the trash, with **Undo**.
- **See all** and **More** open the Announcements page.
- Posting and every change appear in history, and count as new for the others.

## Search

- Finds tasks in active projects by words in the title, notes, project or milestone.
- Filters by person, progress and due date (any time, overdue or due soon); unfinished tasks show by default.
- Results show project, person, progress and deadline, soonest first, 30 at a time with **Show more**.

## Gantt chart

The only chart view of the schedule.

- One row per task, bar from start date to deadline, in the responsible person's color.
- Dashed **today** line and a **Today** button that scrolls to it.
- **Done:** faded bar with a check mark.
- Progress is picked in the task column, not shown beside the bar.
- On desktop the dates always get room, so the task column follows the space the chart really has: progress in words, then an icon with an arrow, then title and person only. At the narrowest, such as 900 px with the sidebar open, change progress by opening the task or folding the sidebar.
- A project's target date shows as a flagged line.
- The name on a bar stays visible when the bar starts off screen.
- **Due soon** (not done, deadline today or within 2 days): amber bar outline, with a clock icon and "Today", "Tomorrow" or "In 2 days" in the task column.
- **Overdue** (deadline passed, not done): red bar outline, with a warning icon and red date in the task column.
- Archived projects show no due-soon or overdue warnings.
- Day and week zoom.
- Date header and task names stay in place while scrolling.
- Tap or click a bar to see and edit the task.
- On desktop, drag a bar to change its dates (below).
- Built in-house with MUI components: no extra chart library, and full control on small screens.

### Dragging bars

With a mouse on a desktop screen:

| Drag | What changes |
|---|---|
| The middle of a bar | Start and deadline move together; the length stays |
| The left end | Start date only, never past the deadline |
| The right end | Deadline only, never before the start |

- Dates snap to whole days, in both zooms. A one-day bar in week zoom is too small to resize, so it only moves.
- While dragging, the new dates show beside the pointer.
- Letting go saves. A message names the new dates and offers **Undo**. If saving fails, the bar goes back and the message offers **Retry**.
- **Escape** cancels. A click without moving still opens the task.
- Near the left or right side, the chart scrolls by itself.
- **Done** tasks and archived projects cannot be dragged.
- Moving past the project's target date is allowed, and the usual warning appears.
- Phones and tablets do not drag, so swiping always scrolls. There, and with a keyboard, dates are changed in the task.

## Ease of use

- Adding a task takes a title and a deadline; the rest is prefilled.
- Mark a task done straight from the list.
- One outline per item: no box inside a box.
- Dates are picked from a calendar and shown as "Dec 3" (with the year if it is not the current one).
- Empty screens say what to do next and have the button right there.
- A loading placeholder appears while data loads.
- If saving fails, the typed input stays and a **Retry** button appears.
- A short message confirms each save.
- Deleting can always be undone from the message that follows or from the trash.
- **Save and add another** keeps the task form open for the next task.
- Leaving a form with typed changes (close, Escape, tapping outside, or going back) asks before discarding them.
- Going back closes an open form instead of leaving the page.
- Moving a start date past the deadline moves the deadline too, keeping the length.
- A **tutorial** explains each part, from **More** or the account menu.

## Asking before changes

**Nothing changes on a single click.** Every change first asks a plain question that names the item, says what will happen and offers **Cancel**.

| Change | Question |
|---|---|
| Add (task, project, milestone, announcement, update) | "Add task?" with its main details |
| Edit | "Save changes?" listing what changes, old to new |
| Tick or untick a task | "Mark as done?" or "Reopen task?" |
| Drag a bar | "Change dates?" with old and new dates; Cancel puts the bar back |
| Archive, unarchive, restore, color | A matching question |
| Delete, delete forever, reset | A red confirm button; **Cancel** is selected first |
| Sign in, sign out | A matching question |

- Saving a form with nothing changed closes it without asking.
- **Escape**, tapping outside or going back means **Cancel**.
- Only viewing choices never ask: filters, zoom, folding and the sidebar.
- **Undo** in the message after a change acts at once, as it only takes that change back.

## Undo and trash

- Every delete asks first, then offers **Undo** in the message.
- Deleted items go to the **Trash**, which shows what was deleted, by whom and when.
- **Restore** brings an item back. A restored project returns with its tasks.
- A task or milestone deleted on its own can be restored only while its project is not in the trash.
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
- Backups are downloaded by hand, and nightly once the backend exists. The app cannot load one back; a script can (see [PLAN-B-01.md](PLAN-B-01.md#export-and-backups)).

## Add to home screen

- The app can be installed on a phone or computer and opens in its own window, with its own icon and a white title bar.
- **More** shows short steps for installing on iPhone and Android.
- It still needs an internet connection and shows a message when offline.
- The installed app may ask "Who are you?" once more.

## Phone and desktop

| | Phone (< 600 px) | Tablet (600–899 px) | Desktop (900 px +) |
|---|---|---|---|
| Navigation | Menu button and sidebar drawer | Menu button and sidebar drawer | Sidebar, foldable |
| Project cards | 1 column | 2 columns | 3–4 columns |
| Project page | Tasks / Chart tabs | Tasks / Chart tabs | Side by side |
| Task form | Full screen | Dialog | Dialog |
| Add task | Floating button on a project; in the toolbar on the chart | Top button | Top button |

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
  target_date  date            (optional)
  created_at   timestamptz
  archived_at  timestamptz     (empty = active)
  deleted_at   timestamptz     (set = in trash)
  deleted_by   text, references members

milestones
  id           uuid, primary key
  project_id   uuid, references projects (delete cascades)
  name         text, required
  due_date     date, required
  created_at   timestamptz
  deleted_at   timestamptz     (set = in trash)
  deleted_by   text, references members

tasks
  id           uuid, primary key
  project_id   uuid, references projects (delete cascades)
  milestone_id uuid, references milestones (optional)
  title        text, required
  assignee_id  text, references members
  start_date   date, required
  deadline     date, required, >= start_date
  status       text, default 'todo'  (todo, in_progress, blocked, review, done)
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
  task_id      uuid            (no foreign key)
  project_name text            (name at the time)
  task_title   text            (title at the time)
  announcement_title text      (title at the time)
  milestone_name text          (name at the time)
  changes      jsonb           (old and new values)

announcements
  id           uuid, primary key
  title        text, required
  body         text
  author_id    text, references members
  created_at   timestamptz
  edited_at    timestamptz     (empty = never edited)
  archived_at  timestamptz     (empty = on Home)
  deleted_at   timestamptz     (set = in trash)
  deleted_by   text, references members

task_updates
  id           uuid, primary key
  task_id      uuid, references tasks (delete cascades)
  author_id    text, references members
  body         text, required
  created_at   timestamptz
```

The six members are added once when the database is set up.

## API

| Route | Methods |
|---|---|
| `/api/members` | GET |
| `/api/members?id=` | PATCH (color) |
| `/api/announcements` | GET (active or archived), POST |
| `/api/announcements?id=` | PATCH (edit, archive), DELETE (to trash) |
| `/api/projects` | GET (active or archived), POST |
| `/api/projects/[id]` | GET (with milestones and tasks), PATCH (edit, archive), DELETE (to trash) |
| `/api/milestones` | POST |
| `/api/milestones?id=` | PATCH, DELETE (to trash) |
| `/api/tasks` | GET (all tasks of active projects), POST |
| `/api/tasks/[id]` | PATCH, DELETE (to trash) |
| `/api/tasks/[id]/updates` | GET, POST |
| `/api/history` | GET (filter by project, person; paged) |
| `/api/trash` | GET |
| `/api/trash/[type]/[id]` | POST (restore), DELETE (forever) |
| `/api/export` | GET (full JSON, or one project as CSV) |

- Every change sends the selected member and writes its history entry in the same database transaction.
- All queries are parameterized and all input is validated on the server.

## Syncing

Data reloads when a page opens, after each change, and when the browser tab regains focus. No live updates. If two people edit the same task, the last save wins, and history shows both edits.
