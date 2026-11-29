# PLAN-A-01 — First Build

**Status:** Not started. Based on [PLAN-A-00.md](PLAN-A-00.md); review that draft first.

## Goal

A deployed first version: add projects, add tasks, see them on the Gantt chart.

## Steps

### 1. Infrastructure

- [ ] Create the Neon project and copy the pooled connection string.
- [ ] Create and link the Vercel project to the GitHub repository.
- [ ] Set `DATABASE_URL` in Vercel and in `.env.local`.

### 2. Database

- [ ] Write `db/schema.sql` from the data model.
- [ ] Apply it to Neon.

### 3. API

- [ ] Database client and input validation shared by the functions.
- [ ] TypeScript config covering `api/`.
- [ ] Project and task routes.

### 4. Frontend

- [ ] Member list in `src/constants/`.
- [ ] Router and API client.
- [ ] Projects page.
- [ ] Project page with task list and task dialog.

### 5. Gantt chart

- [ ] Date-to-position logic.
- [ ] Rows, bars, today line, day/week zoom.
- [ ] Phone layout.

### 6. Check and ship

- [ ] `npm run build` and `npm run lint` pass.
- [ ] Test add, edit and delete on the deployed site, on desktop and phone.
- [ ] Update LOG.md and CODEMAP.md.

## Done when

A group member with the link can create a project, add a task with a responsible person and deadline, and see it on the chart after a refresh.
