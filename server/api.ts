// The API on a database. It follows the same rules as the sample data
// (src/lib/api/mock.ts); the tests in tests/apiContract.ts hold both to them.
//
// Every change runs in one transaction that locks the project row first and then
// the item, checks the rules, writes the change and writes its history.
import type { ApiClient } from '../shared/api.js'
import { cleanTask, fieldChanges, statusAction, taskChanges } from '../shared/changes.js'
import { ApiError } from '../shared/errors.js'
import { backupFile, tasksFile } from '../shared/files.js'
import { LIMITS } from '../shared/limits.js'
import { isMemberId, MEMBERS, type MemberId } from '../shared/members.js'
import { isColorKey } from '../shared/palette.js'
import { pickPrerequisites, type LinkedTask } from '../shared/prerequisites.js'
import type {
  HistoryAction,
  HistoryChanges,
  TaskInput,
  TrashedAnnouncement,
  TrashedMilestone,
  TrashedProject,
  TrashedTask,
} from '../shared/types.js'
import {
  validateAnnouncement,
  validateMilestone,
  validateProject,
  validateTask,
  validateUpdate,
  type FieldErrors,
} from '../shared/validate.js'
import type { Database, Session } from './database.js'
import { isHistoryId, isUuid } from './ids.js'
import * as rows from './rows.js'

export interface ServerOptions {
  db: Database
  /** Who is making the request. Changes need a member. */
  getActorId: () => string | null
}

/** What a history entry names. */
interface Entry {
  action: HistoryAction
  project?: { id: string; name: string } | null
  task?: { id: string; title: string } | null
  milestoneName?: string
  announcementTitle?: string
  changes?: HistoryChanges | null
}

function check(errors: FieldErrors) {
  if (Object.keys(errors).length > 0) throw new ApiError('validation_failed', errors)
}

function found<T>(value: T | null | undefined): T {
  if (value === null || value === undefined) throw new ApiError('not_found')
  return value
}

/** Anything that is not an id cannot name an item, and must not reach the database. */
function knownId(id: string): string {
  if (!isUuid(id)) throw new ApiError('not_found')
  return id
}

async function one<Row>(session: Session, text: string, values?: unknown[]): Promise<Row | undefined> {
  return (await session.query<Row>(text, values))[0]
}

const lock = (wanted: boolean, table = '') => (wanted ? ` FOR UPDATE${table && ` OF ${table}`}` : '')

/* ---------- Reading single items ---------- */

const projectRow = (session: Session, id: string, locked = false) =>
  one<rows.ProjectRow>(
    session,
    `SELECT ${rows.PROJECT_COLUMNS} FROM projects WHERE id = $1${lock(locked)}`,
    [knownId(id)],
  )

const milestoneRow = (session: Session, id: string, locked = false) =>
  one<rows.MilestoneRow>(
    session,
    `SELECT ${rows.MILESTONE_COLUMNS} FROM milestones WHERE id = $1${lock(locked)}`,
    [knownId(id)],
  )

const taskRow = (session: Session, id: string, locked = false) =>
  one<rows.TaskRow>(
    session,
    `SELECT ${rows.TASK_COLUMNS} FROM ${rows.TASK_TABLES} WHERE t.id = $1${lock(locked, 't')}`,
    [knownId(id)],
  )

const announcementRow = (session: Session, id: string, locked = false) =>
  one<rows.AnnouncementRow>(
    session,
    `SELECT ${rows.ANNOUNCEMENT_COLUMNS} FROM announcements WHERE id = $1${lock(locked)}`,
    [knownId(id)],
  )

/** A project that is not in the trash. */
async function liveProject(session: Session, id: string, locked = false) {
  const project = found(await projectRow(session, id, locked))
  if (project.deletedAt) throw new ApiError('not_found')
  return project
}

/** A project that accepts changes to what is in it. */
async function editableProject(session: Session, id: string) {
  const project = await liveProject(session, id, true)
  if (project.archivedAt) throw new ApiError('project_archived')
  return project
}

/** Locks a task's project and then the task. Either may be in the trash. */
async function lockTask(session: Session, id: string) {
  const { projectId } = found(await taskRow(session, id))
  const project = found(await projectRow(session, projectId, true))
  // Read again: it may have changed while waiting for the lock.
  const task = found(await taskRow(session, id, true))
  return { task, project }
}

async function lockMilestone(session: Session, id: string) {
  const { projectId } = found(await milestoneRow(session, id))
  const project = found(await projectRow(session, projectId, true))
  const milestone = found(await milestoneRow(session, id, true))
  return { milestone, project }
}

/** A task that is not in the trash, in a project that accepts changes. */
async function changingTask(session: Session, id: string) {
  const { task, project } = await lockTask(session, id)
  if (task.deletedAt || project.deletedAt) throw new ApiError('not_found')
  if (project.archivedAt) throw new ApiError('project_archived')
  return { task, project }
}

async function changingMilestone(session: Session, id: string) {
  const { milestone, project } = await lockMilestone(session, id)
  if (milestone.deletedAt || project.deletedAt) throw new ApiError('not_found')
  if (project.archivedAt) throw new ApiError('project_archived')
  return { milestone, project }
}

async function liveAnnouncement(session: Session, id: string) {
  const item = found(await announcementRow(session, id, true))
  if (item.deletedAt) throw new ApiError('not_found')
  return item
}

/** A task may only go under a milestone of its own project. */
async function pickedMilestone(session: Session, projectId: string, id: string | null) {
  if (id === null) return null
  const milestone = isUuid(id)
    ? await one<{ id: string; name: string }>(
        session,
        'SELECT id, name FROM milestones WHERE id = $1 AND project_id = $2 AND deleted_at IS NULL',
        [id, projectId],
      )
    : undefined
  if (!milestone) {
    throw new ApiError('validation_failed', { milestoneId: 'Pick a milestone from this project' })
  }
  return milestone
}

function checkedTask(input: TaskInput) {
  const values = cleanTask(input)
  check(validateTask(values))
  return values
}

/**
 * The tasks a task asks to have first, checked against its project. The project's
 * row is locked, so two people cannot make a loop between them.
 */
async function pickedPrerequisites(session: Session, projectId: string, taskId: string | null, wanted: string[]) {
  const tasks = await session.query<LinkedTask>(
    `SELECT t.id, t.title, (t.deleted_at IS NOT NULL) AS deleted,
       ARRAY(SELECT prerequisite_id::text FROM task_prerequisites p WHERE p.task_id = t.id) AS needs
     FROM tasks t WHERE t.project_id = $1 ORDER BY t.start_date, t.deadline, t.created_at, t.id`,
    [projectId],
  )
  const picked = pickPrerequisites(tasks, taskId, wanted)
  if ('error' in picked) throw new ApiError('validation_failed', { prerequisiteIds: picked.error })
  return picked
}

async function storePrerequisites(session: Session, taskId: string, stored: string[]) {
  await session.query(
    'DELETE FROM task_prerequisites WHERE task_id = $1 AND NOT (prerequisite_id::text = ANY($2::text[]))',
    [taskId, stored],
  )
  await session.query(
    `INSERT INTO task_prerequisites (task_id, prerequisite_id)
     SELECT $1, needed::uuid FROM unnest($2::text[]) AS needed ON CONFLICT DO NOTHING`,
    [taskId, stored],
  )
}

/* ---------- Lists ---------- */

const milestonesOf = async (session: Session, projectId: string) =>
  (
    await session.query<rows.MilestoneRow>(
      `SELECT ${rows.MILESTONE_COLUMNS} FROM milestones
       WHERE project_id = $1 AND deleted_at IS NULL ORDER BY due_date, created_at`,
      [projectId],
    )
  ).map(rows.toMilestone)

const tasksOf = async (session: Session, projectId: string) =>
  (
    await session.query<rows.TaskRow>(
      `SELECT ${rows.TASK_COLUMNS} FROM ${rows.TASK_TABLES}
       WHERE t.project_id = $1 AND t.deleted_at IS NULL ORDER BY t.start_date, t.deadline, t.created_at`,
      [projectId],
    )
  ).map(rows.toTask)

/* ---------- History ---------- */

async function record(session: Session, actor: MemberId, entry: Entry) {
  const { action, project, task, milestoneName, announcementTitle, changes } = entry
  await session.query(
    `INSERT INTO history (actor_id, action, project_id, task_id, project_name, task_title,
       announcement_title, milestone_name, changes)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::text::jsonb)`,
    [
      actor,
      action,
      project?.id ?? null,
      task?.id ?? null,
      project?.name ?? null,
      task?.title ?? null,
      announcementTitle ?? null,
      milestoneName ?? null,
      changes ? JSON.stringify(changes) : null,
    ],
  )
}

/* ---------- The API ---------- */

export function createServerApi({ db, getActorId }: ServerOptions): ApiClient {
  /** Runs a change. It is saved only when every rule passed and its history was written. */
  async function write<T>(work: (session: Session, actor: MemberId) => Promise<T>): Promise<T> {
    const actor = getActorId()
    if (!isMemberId(actor)) throw new ApiError('actor_required')
    return db.transaction((session) => work(session, actor))
  }

  return {
    async getMembers() {
      const members = await db.query<rows.MemberRow>(`SELECT ${rows.MEMBER_COLUMNS} FROM members`)
      const place = (id: MemberId) => MEMBERS.findIndex((member) => member.id === id)
      return members.sort((a, b) => place(a.id) - place(b.id)).map(rows.toMember)
    },

    setMemberColor: (id, color) =>
      write(async (session, actor) => {
        if (actor !== id) throw new ApiError('forbidden')
        const member = found(
          await one<rows.MemberRow>(
            session,
            `SELECT ${rows.MEMBER_COLUMNS} FROM members WHERE id = $1 FOR UPDATE`,
            [id],
          ),
        )
        if (!isColorKey(color)) throw new ApiError('validation_failed', { color: 'Pick a color from the list' })
        if (member.color !== color) {
          try {
            await session.query('UPDATE members SET color = $2 WHERE id = $1', [id, color])
          } catch (error) {
            // The database allows each color once, even when two people ask together.
            if ((error as { code?: string }).code === '23505') throw new ApiError('color_taken')
            throw error
          }
          await record(session, actor, {
            action: 'member.color_changed',
            changes: { color: { from: member.color, to: color } },
          })
        }
        return rows.toMember({ ...member, color })
      }),

    async listProjects(view) {
      const wanted = `deleted_at IS NULL AND archived_at IS ${view === 'archived' ? 'NOT NULL' : 'NULL'}`
      const projects = await db.query<rows.ProjectRow>(
        `SELECT ${rows.PROJECT_COLUMNS} FROM projects WHERE ${wanted} ORDER BY created_at DESC`,
      )
      type Summary = Pick<rows.TaskRow, 'projectId' | 'assigneeIds' | 'deadline' | 'status'>
      const tasks = await db.query<Summary>(
        `SELECT project_id AS "projectId", COALESCE(assignee_ids, ARRAY[assignee_id]) AS "assigneeIds",
           deadline::text AS deadline, status
         FROM tasks
         WHERE deleted_at IS NULL AND project_id IN (SELECT id FROM projects WHERE ${wanted})
         ORDER BY start_date, deadline, created_at`,
      )
      return projects.map((project) => ({
        ...rows.toProject(project),
        tasks: tasks
          .filter((task) => task.projectId === project.id)
          .map(({ assigneeIds, deadline, status }) => ({ assigneeIds, deadline, status })),
      }))
    },

    createProject: (input) =>
      write(async (session, actor) => {
        const values = {
          name: input.name.trim(),
          description: input.description?.trim() ?? '',
          targetDate: input.targetDate ?? null,
        }
        check(validateProject(values))
        const project = found(
          await one<rows.ProjectRow>(
            session,
            `INSERT INTO projects (name, description, target_date) VALUES ($1, $2, $3)
             RETURNING ${rows.PROJECT_COLUMNS}`,
            [values.name, values.description, values.targetDate],
          ),
        )
        await record(session, actor, { action: 'project.created', project })
        return rows.toProject(project)
      }),

    async getProject(id) {
      const project = await liveProject(db, id)
      return {
        ...rows.toProject(project),
        milestones: await milestonesOf(db, project.id),
        tasks: await tasksOf(db, project.id),
      }
    },

    updateProject: (id, patch) =>
      write(async (session, actor) => {
        const project = await liveProject(session, id, true)
        const name = patch.name?.trim() ?? project.name
        const description = patch.description?.trim() ?? project.description
        const targetDate = patch.targetDate === undefined ? project.targetDate : patch.targetDate
        const renamed = name !== project.name
        const edits = fieldChanges(project, { ...project, description, targetDate }, ['description', 'targetDate'])
        const edited = Object.keys(edits).length > 0

        if ((renamed || edited) && project.archivedAt) throw new ApiError('project_archived')
        check(validateProject({ name, description, targetDate }))

        if (renamed || edited) {
          await session.query('UPDATE projects SET name = $2, description = $3, target_date = $4 WHERE id = $1', [
            project.id,
            name,
            description,
            targetDate,
          ])
        }
        const named = { id: project.id, name }
        if (renamed) {
          await record(session, actor, {
            action: 'project.renamed',
            project: named,
            changes: { name: { from: project.name, to: name } },
          })
        }
        if (edited) await record(session, actor, { action: 'project.edited', project: named, changes: edits })
        if (patch.archived !== undefined && patch.archived !== Boolean(project.archivedAt)) {
          await session.query(
            `UPDATE projects SET archived_at = CASE WHEN $2::boolean THEN clock_timestamp() END WHERE id = $1`,
            [project.id, patch.archived],
          )
          await record(session, actor, {
            action: patch.archived ? 'project.archived' : 'project.unarchived',
            project: named,
          })
        }
        return rows.toProject(found(await projectRow(session, project.id)))
      }),

    deleteProject: (id) =>
      write(async (session, actor) => {
        const project = await liveProject(session, id, true)
        await session.query('UPDATE projects SET deleted_at = clock_timestamp(), deleted_by = $2 WHERE id = $1', [
          project.id,
          actor,
        ])
        await record(session, actor, { action: 'project.deleted', project })
      }),

    createMilestone: (projectId, input) =>
      write(async (session, actor) => {
        const project = await editableProject(session, projectId)
        const values = { name: input.name.trim(), dueDate: input.dueDate }
        check(validateMilestone(values))
        const milestone = found(
          await one<rows.MilestoneRow>(
            session,
            `INSERT INTO milestones (project_id, name, due_date) VALUES ($1, $2, $3)
             RETURNING ${rows.MILESTONE_COLUMNS}`,
            [project.id, values.name, values.dueDate],
          ),
        )
        await record(session, actor, { action: 'milestone.created', project, milestoneName: milestone.name })
        return rows.toMilestone(milestone)
      }),

    updateMilestone: (id, patch) =>
      write(async (session, actor) => {
        const { milestone, project } = await changingMilestone(session, id)
        const next = {
          name: patch.name?.trim() ?? milestone.name,
          dueDate: patch.dueDate ?? milestone.dueDate,
        }
        check(validateMilestone(next))
        const changes = fieldChanges(milestone, next, ['name', 'dueDate'])
        if (Object.keys(changes).length > 0) {
          await session.query('UPDATE milestones SET name = $2, due_date = $3 WHERE id = $1', [
            milestone.id,
            next.name,
            next.dueDate,
          ])
          await record(session, actor, {
            action: 'milestone.edited',
            project,
            milestoneName: next.name,
            changes,
          })
        }
        return rows.toMilestone({ ...milestone, ...next })
      }),

    deleteMilestone: (id) =>
      write(async (session, actor) => {
        const { milestone, project } = await changingMilestone(session, id)
        // Its tasks keep the link, so restoring brings the grouping back.
        await session.query('UPDATE milestones SET deleted_at = clock_timestamp(), deleted_by = $2 WHERE id = $1', [
          milestone.id,
          actor,
        ])
        await record(session, actor, { action: 'milestone.deleted', project, milestoneName: milestone.name })
      }),

    async listTasks() {
      const listed = await db.query<rows.TaskRow & { projectName: string }>(
        `SELECT ${rows.TASK_COLUMNS}, p.name AS "projectName"
         FROM ${rows.TASK_TABLES} JOIN projects p ON p.id = t.project_id
         WHERE t.deleted_at IS NULL AND p.deleted_at IS NULL AND p.archived_at IS NULL
         ORDER BY t.deadline, t.start_date, t.created_at`,
      )
      return listed.map((row) => ({
        ...rows.toTask(row),
        projectName: row.projectName,
        milestoneName: row.milestoneName,
      }))
    },

    createTask: (projectId, input) =>
      write(async (session, actor) => {
        const project = await editableProject(session, projectId)
        const values = checkedTask(input)
        const milestone = await pickedMilestone(session, project.id, input.milestoneId ?? null)
        const needed = await pickedPrerequisites(session, project.id, null, input.prerequisiteIds ?? [])
        const { id } = found(
          await one<{ id: string }>(
            session,
            `INSERT INTO tasks (project_id, milestone_id, title, assignee_id, start_date, deadline,
               status, notes, link, assignee_ids)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::text[]) RETURNING id`,
            [
              project.id,
              milestone?.id ?? null,
              values.title,
              values.assigneeIds[0],
              values.startDate,
              values.deadline,
              values.status,
              values.notes,
              values.link,
              values.assigneeIds,
            ],
          ),
        )
        await storePrerequisites(session, id, needed.stored)
        await record(session, actor, { action: 'task.created', project, task: { id, title: values.title } })
        return rows.toTask(found(await taskRow(session, id)))
      }),

    updateTask: (id, patch) =>
      write(async (session, actor) => {
        const { task, project } = await changingTask(session, id)
        const next = checkedTask({ ...rows.toTask(task), ...patch })
        const changes = taskChanges(task, next)

        // Only a different choice moves a task, so a link to a trashed milestone survives saving.
        let linked = task.linkedMilestoneId
        if (patch.milestoneId !== undefined && patch.milestoneId !== task.milestoneId) {
          const after = await pickedMilestone(session, project.id, patch.milestoneId)
          changes.milestone = { from: task.milestoneName, to: after?.name ?? null }
          linked = after?.id ?? null
        }
        if (patch.prerequisiteIds !== undefined) {
          const needed = await pickedPrerequisites(session, project.id, task.id, patch.prerequisiteIds)
          await storePrerequisites(session, task.id, needed.stored)
          if (needed.change) changes.prerequisites = needed.change
        }

        const moved = next.status !== task.status
        if (moved || Object.keys(changes).length > 0) {
          await session.query(
            `UPDATE tasks SET milestone_id = $2, title = $3, assignee_id = $4, start_date = $5,
               deadline = $6, status = $7, notes = $8, link = $9, assignee_ids = $10::text[]
             WHERE id = $1`,
            [
              task.id,
              linked,
              next.title,
              next.assigneeIds[0],
              next.startDate,
              next.deadline,
              next.status,
              next.notes,
              next.link,
              next.assigneeIds,
            ],
          )
        }
        const named = { id: task.id, title: next.title }
        if (Object.keys(changes).length > 0) {
          await record(session, actor, { action: 'task.edited', project, task: named, changes })
        }
        if (moved) {
          await record(session, actor, {
            action: statusAction(task.status, next.status),
            project,
            task: named,
            changes: { status: { from: task.status, to: next.status } },
          })
        }
        return rows.toTask(found(await taskRow(session, task.id)))
      }),

    deleteTask: (id) =>
      write(async (session, actor) => {
        const { task, project } = await changingTask(session, id)
        await session.query('UPDATE tasks SET deleted_at = clock_timestamp(), deleted_by = $2 WHERE id = $1', [
          task.id,
          actor,
        ])
        await record(session, actor, { action: 'task.deleted', project, task })
      }),

    async listUpdates(taskId) {
      const task = found(await taskRow(db, taskId))
      if (task.deletedAt) throw new ApiError('not_found')
      await liveProject(db, task.projectId)
      const updates = await db.query<rows.UpdateRow>(
        `SELECT ${rows.UPDATE_COLUMNS} FROM task_updates WHERE task_id = $1 ORDER BY created_at DESC`,
        [task.id],
      )
      return updates.map(rows.toUpdate)
    },

    addUpdate: (taskId, body) =>
      write(async (session, actor) => {
        const { task, project } = await changingTask(session, taskId)
        check(validateUpdate(body))
        const update = found(
          await one<rows.UpdateRow>(
            session,
            `INSERT INTO task_updates (task_id, author_id, body) VALUES ($1, $2, $3)
             RETURNING ${rows.UPDATE_COLUMNS}`,
            [task.id, actor, body.trim()],
          ),
        )
        await record(session, actor, { action: 'task.update_added', project, task })
        return rows.toUpdate(update)
      }),

    async listAnnouncements(view) {
      const items = await db.query<rows.AnnouncementRow>(
        `SELECT ${rows.ANNOUNCEMENT_COLUMNS} FROM announcements
         WHERE deleted_at IS NULL AND archived_at IS ${view === 'archived' ? 'NOT NULL' : 'NULL'}
         ORDER BY created_at DESC`,
      )
      return items.map(rows.toAnnouncement)
    },

    createAnnouncement: (input) =>
      write(async (session, actor) => {
        const values = { title: input.title.trim(), body: input.body?.trim() ?? '' }
        check(validateAnnouncement(values))
        const item = found(
          await one<rows.AnnouncementRow>(
            session,
            `INSERT INTO announcements (title, body, author_id) VALUES ($1, $2, $3)
             RETURNING ${rows.ANNOUNCEMENT_COLUMNS}`,
            [values.title, values.body, actor],
          ),
        )
        await record(session, actor, { action: 'announcement.posted', announcementTitle: item.title })
        return rows.toAnnouncement(item)
      }),

    updateAnnouncement: (id, patch) =>
      write(async (session, actor) => {
        const item = await liveAnnouncement(session, id)
        const title = patch.title?.trim() ?? item.title
        const body = patch.body?.trim() ?? item.body
        const edited = title !== item.title || body !== item.body

        if (edited && item.archivedAt) throw new ApiError('announcement_archived')
        check(validateAnnouncement({ title, body }))

        if (edited) {
          await session.query(
            'UPDATE announcements SET title = $2, body = $3, edited_at = clock_timestamp() WHERE id = $1',
            [item.id, title, body],
          )
          await record(session, actor, { action: 'announcement.edited', announcementTitle: title })
        }
        if (patch.archived !== undefined && patch.archived !== Boolean(item.archivedAt)) {
          await session.query(
            `UPDATE announcements SET archived_at = CASE WHEN $2::boolean THEN clock_timestamp() END
             WHERE id = $1`,
            [item.id, patch.archived],
          )
          await record(session, actor, {
            action: patch.archived ? 'announcement.archived' : 'announcement.unarchived',
            announcementTitle: title,
          })
        }
        return rows.toAnnouncement(found(await announcementRow(session, item.id)))
      }),

    deleteAnnouncement: (id) =>
      write(async (session, actor) => {
        const item = await liveAnnouncement(session, id)
        await session.query(
          'UPDATE announcements SET deleted_at = clock_timestamp(), deleted_by = $2 WHERE id = $1',
          [item.id, actor],
        )
        await record(session, actor, { action: 'announcement.deleted', announcementTitle: item.title })
      }),

    async getHistory(filters, before) {
      const values: unknown[] = []
      const conditions: string[] = []
      const where = (condition: (place: string) => string, value: unknown) => {
        values.push(value)
        conditions.push(condition(`$${values.length}`))
      }
      // A filter that cannot match anything finds nothing.
      if (filters.project && !isUuid(filters.project)) return { entries: [], nextCursor: null }
      if (before && !isHistoryId(before)) return { entries: [], nextCursor: null }
      if (filters.project) where((place) => `project_id = ${place}`, filters.project)
      if (filters.member) where((place) => `actor_id = ${place}`, filters.member)
      if (before) where((place) => `history.id < ${place}::bigint`, before)

      const matching = await db.query<rows.HistoryRow>(
        `SELECT ${rows.HISTORY_COLUMNS} FROM history
         ${conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''}
         ORDER BY history.id DESC LIMIT ${LIMITS.historyPage + 1}`,
        values,
      )
      const entries = matching.slice(0, LIMITS.historyPage).map(rows.toHistory)
      return {
        entries,
        nextCursor: matching.length > entries.length ? (entries.at(-1)?.id ?? null) : null,
      }
    },

    async getTrash() {
      type Stored<Item> = Omit<Item, 'deletedAt'> & { deletedAt: Date }
      const dated = <Item extends { deletedAt: Date }>(item: Item) => ({
        ...item,
        deletedAt: rows.time(item.deletedAt),
      })
      /** Tasks and milestones can return only to a project that accepts changes. */
      const inProject = (table: string, name: string) =>
        `SELECT i.id, i.${name} AS ${name}, i.project_id AS "projectId", p.name AS "projectName",
           i.deleted_at AS "deletedAt", i.deleted_by AS "deletedBy",
           (p.deleted_at IS NULL AND p.archived_at IS NULL) AS "canRestore"
         FROM ${table} i JOIN projects p ON p.id = i.project_id
         WHERE i.deleted_at IS NOT NULL ORDER BY i.deleted_at DESC`

      const projects = await db.query<Stored<TrashedProject>>(
        `SELECT p.id, p.name, p.deleted_at AS "deletedAt", p.deleted_by AS "deletedBy",
           (SELECT count(*)::int FROM tasks t WHERE t.project_id = p.id AND t.deleted_at IS NULL) AS "taskCount"
         FROM projects p WHERE p.deleted_at IS NOT NULL ORDER BY p.deleted_at DESC`,
      )
      const milestones = await db.query<Stored<TrashedMilestone>>(inProject('milestones', 'name'))
      const tasks = await db.query<Stored<TrashedTask>>(inProject('tasks', 'title'))
      const announcements = await db.query<Stored<TrashedAnnouncement>>(
        `SELECT id, title, deleted_at AS "deletedAt", deleted_by AS "deletedBy"
         FROM announcements WHERE deleted_at IS NOT NULL ORDER BY deleted_at DESC`,
      )
      return {
        projects: projects.map(dated),
        milestones: milestones.map(dated),
        tasks: tasks.map(dated),
        announcements: announcements.map(dated),
      }
    },

    restore: (type, id) =>
      write(async (session, actor) => {
        const bringBack = (table: 'projects' | 'milestones' | 'tasks' | 'announcements') =>
          session.query(`UPDATE ${table} SET deleted_at = NULL, deleted_by = NULL WHERE id = $1`, [id])
        /** Where it would return to must accept it. */
        const accepting = (project: rows.ProjectRow) => {
          if (project.deletedAt) throw new ApiError('project_in_trash')
          if (project.archivedAt) throw new ApiError('project_archived')
        }

        if (type === 'announcement') {
          const item = found(await announcementRow(session, id, true))
          if (!item.deletedAt) throw new ApiError('not_found')
          await bringBack('announcements')
          await record(session, actor, { action: 'announcement.restored', announcementTitle: item.title })
        } else if (type === 'project') {
          const project = found(await projectRow(session, id, true))
          if (!project.deletedAt) throw new ApiError('not_found')
          await bringBack('projects')
          await record(session, actor, { action: 'project.restored', project })
        } else if (type === 'milestone') {
          const { milestone, project } = await lockMilestone(session, id)
          if (!milestone.deletedAt) throw new ApiError('not_found')
          accepting(project)
          await bringBack('milestones')
          await record(session, actor, { action: 'milestone.restored', project, milestoneName: milestone.name })
        } else {
          const { task, project } = await lockTask(session, id)
          if (!task.deletedAt) throw new ApiError('not_found')
          accepting(project)
          await bringBack('tasks')
          await record(session, actor, { action: 'task.restored', project, task })
        }
      }),

    purge: (type, id) =>
      write(async (session, actor) => {
        const remove = (table: 'projects' | 'milestones' | 'tasks' | 'announcements') =>
          session.query(`DELETE FROM ${table} WHERE id = $1`, [id])

        if (type === 'announcement') {
          const item = found(await announcementRow(session, id, true))
          if (!item.deletedAt) throw new ApiError('not_found')
          await record(session, actor, { action: 'announcement.purged', announcementTitle: item.title })
          await remove('announcements')
        } else if (type === 'project') {
          const project = found(await projectRow(session, id, true))
          if (!project.deletedAt) throw new ApiError('not_found')
          await record(session, actor, { action: 'project.purged', project })
          // Its milestones, tasks and updates go with it. History stays.
          await remove('projects')
        } else if (type === 'milestone') {
          const { milestone, project } = await lockMilestone(session, id)
          if (!milestone.deletedAt) throw new ApiError('not_found')
          await record(session, actor, { action: 'milestone.purged', project, milestoneName: milestone.name })
          await remove('milestones')
        } else {
          const { task, project } = await lockTask(session, id)
          if (!task.deletedAt) throw new ApiError('not_found')
          await record(session, actor, { action: 'task.purged', project, task })
          await remove('tasks')
        }
      }),

    exportBackup: (date) =>
      db.transaction(async (session) => {
        // One moment in time, so that the parts of the file agree with each other.
        await session.exec('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY')
        const all = <Row>(columns: string, tables: string, order: string) =>
          session.query<Row>(`SELECT ${columns} FROM ${tables} ORDER BY ${order}`)

        const members = await all<rows.MemberRow>(rows.MEMBER_COLUMNS, 'members', 'id')
        const projects = await all<rows.ProjectRow>(rows.PROJECT_COLUMNS, 'projects', 'created_at')
        const milestones = await all<rows.MilestoneRow>(rows.MILESTONE_COLUMNS, 'milestones', 'created_at')
        const tasks = await all<rows.TaskRow>(rows.TASK_COLUMNS, rows.TASK_TABLES, 't.created_at')
        const prerequisites = await all<{ taskId: string; prerequisiteId: string }>(
          'task_id AS "taskId", prerequisite_id AS "prerequisiteId"',
          'task_prerequisites',
          'task_id, prerequisite_id',
        )
        const updates = await all<rows.UpdateRow>(rows.UPDATE_COLUMNS, 'task_updates', 'created_at')
        const announcements = await all<rows.AnnouncementRow>(rows.ANNOUNCEMENT_COLUMNS, 'announcements', 'created_at')
        const history = await all<rows.HistoryRow>(rows.HISTORY_COLUMNS, 'history', 'history.id')

        return backupFile(
          {
            members,
            projects: projects.map((row) => ({ ...rows.toProject(row), ...rows.trashed(row) })),
            milestones: milestones.map((row) => ({ ...rows.toMilestone(row), ...rows.trashed(row) })),
            // The stored link, even to a milestone that is in the trash.
            tasks: tasks.map((row) => {
              const { updateCount: _counted, prerequisiteIds: _listed, ...task } = rows.toTask(row)
              // `assigneeId` fills the older column when the file is restored.
              const [assigneeId] = task.assigneeIds
              return { ...task, assigneeId, milestoneId: row.linkedMilestoneId, ...rows.trashed(row) }
            }),
            prerequisites,
            updates: updates.map(rows.toUpdate),
            announcements: announcements.map((row) => ({ ...rows.toAnnouncement(row), ...rows.trashed(row) })),
            history: history.map(rows.toHistory),
          },
          date,
        )
      }),

    async exportTasks(projectId, date) {
      const project = await liveProject(db, projectId)
      return tasksFile(project.name, await tasksOf(db, project.id), await milestonesOf(db, project.id), date)
    },
  }
}
