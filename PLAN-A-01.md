# PLAN-A-01 — Client (Frontend)

**Status:** Not started. Based on [PLAN-A-00.md](PLAN-A-00.md). Backend plan: [PLAN-B-01.md](PLAN-B-01.md).

## Goal

The whole interface in the concept: easy to use, good on phone and desktop, dark pastel green with Fredoka.

## Scope

| In this plan | In PLAN-B-01 |
|---|---|
| Screens, theme, Gantt chart, device settings, install to home screen | Neon, Vercel, database, API, history, export files |

Data comes only through the [API contract](PLAN-B-01.md#api-contract). Types, member ids, the color palette and input limits come from `shared/`.

Look, wording, behavior and layouts are defined in the concept; this plan says how to build them.

## Folders

```
src/
  components/         Shared pieces (layout, chips, dialogs, states)
  components/gantt/   Chart
  pages/              One file per screen
  lib/                API client, queries, dates, chart math, device settings
  theme/              MUI theme
public/               Icons and app manifest
```

## Technical decisions

| Topic | Decision |
|---|---|
| Theme | Dark only; colors, type and radius from the concept |
| Font | `@fontsource-variable/fredoka` (to add), family `Fredoka Variable` |
| Loading data | TanStack Query (to add): reload on focus, retry, refresh after changes |
| Dates | Day.js and MUI X Date Pickers; "today" is the device date |
| Gantt | Own component using CSS grid, no chart library |
| Breakpoints | MUI defaults: phone below 600, tablet 600–899, desktop 900 and up |
| Install | Web app manifest and icons; no offline storage |

### Saved on the device

| Key | Value |
|---|---|
| `resync.memberId` | Chosen name; ask again if missing or unknown |
| `resync.onlyMine` | Filter on or off |
| `resync.zoom` | Day or week |

## Routes

| Route | Page |
|---|---|
| `/` | Projects (Active / Archived) |
| `/projects/:id` | Project |
| `/history` | History (`?project=` and `?member=` filters) |
| `/more` | Name, color, trash, backup, install steps |
| `/trash` | Trash |
| anything else | Not found, with a way back |

"Who are you?" appears before any page until a name is chosen.

## Behavior notes

| Situation | Behavior |
|---|---|
| Saving a form | Button shows progress and cannot be pressed twice; on failure the form stays open with **Retry** |
| Marking done | Changes at once, reverts with a message if saving fails |
| Deleting a task | No question; message with **Undo** (restores from trash) |
| Deleting a project | Confirm, then message with **Undo** |
| Archived project | Edit controls hidden; **Unarchive** shown |
| All tasks done | Offer to archive, once per visit |
| Error codes | Each has a plain-language message |
| Missing or trashed project | Not found, with a link to the trash |
| Offline | Banner; typed input is kept |

## Gantt chart

- One scrolling grid for names and bars, so rows always line up. The date header and name column stay fixed.
- Phone name column is about 110 px; desktop shows task, who and due date.
- Rows at least 44 px tall.
- Day columns about 40 px; week zoom about 16 px per day.
- Range: 7 days before the earliest start to 14 days after the latest deadline, always including today.
- Chart math (dates to positions, status) lives in `lib/`, separate from drawing, so it can be tested.
- Status order: done, otherwise overdue, otherwise due soon. Archived projects show none.
- Bars are buttons: reachable by keyboard, with a label giving title, person, dates and status.

## Steps

### 1. Foundation

Needs the `shared/` step of PLAN-B-01.

- [ ] Add the font and TanStack Query.
- [ ] Remove the unused `src/constants/` folder; fixed values live in `shared/`.
- [ ] Theme: colors, type, radius, component defaults, reduced motion.
- [ ] Router and layout: top bar, bottom bar, safe areas on phones.
- [ ] API client following the contract, with sample data until the API is ready.
- [ ] Device settings and the "Who are you?" screen.

### 2. Shared pieces

- [ ] Member chip, empty, loading and error states.
- [ ] Confirm dialog, message bar with Undo and Retry.
- [ ] Responsive form dialog (full screen on phones).

### 3. Projects

- [ ] Tabs, cards, counts and member colors.
- [ ] Add, rename, archive, unarchive, delete, export.

### 4. Project page

- [ ] Task list, done checkbox, due labels, notes and link icons.
- [ ] Task form with **More details** and checks matching the server.
- [ ] **Only mine** filter.
- [ ] Phone and tablet tabs; desktop side by side.

### 5. Gantt chart

- [ ] Date and layout logic.
- [ ] Header, rows, bars, today line.
- [ ] Day / week zoom and **Today** button.
- [ ] Done, due soon and overdue styles.

### 6. Other screens

- [ ] History with sentences, day groups, filters, **Load more**.
- [ ] More: name, color picker (taken colors disabled), backup download.
- [ ] Trash: restore, delete forever.

### 7. Add to home screen

- [ ] Manifest, icons (192, 512, maskable, Apple touch), theme color.
- [ ] Install steps for iPhone and Android; offline banner.

### 8. Check and ship

Needs PLAN-B-01 finished.

- [ ] Replace sample data with the real API.
- [ ] Add Vitest; test dates, chart math and status.
- [ ] Check 360, 390, 768, 1024 and 1440 px, plus a phone turned sideways.
- [ ] Check keyboard use, focus outlines, touch target sizes and contrast.
- [ ] Try on a real iPhone and Android phone, in the browser and installed.
- [ ] `npm run build` and `npm run lint` pass.
- [ ] Update LOG.md and CODEMAP.md.

## Done when

A group member can open the link on a phone, pick their name, create a project, add a task and see it on the chart, with no instructions.
