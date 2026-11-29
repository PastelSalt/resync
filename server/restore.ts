// Loads a JSON backup into an empty database. Only types are imported from this
// project, so scripts/ can load this file with plain Node.
import type { Database } from './database.js'

/**
 * The backup formats this understands: the one written by shared/files.ts, and
 * the one before it, which had no prerequisites and one person for each task.
 */
const FORMATS = [3, 4]

/** A column, its type, and its name in the file when that differs. */
type Column = [column: string, type: string, key?: string]

const deleted: Column[] = [
  ['deleted_at', 'timestamptz', 'deletedAt'],
  ['deleted_by', 'text', 'deletedBy'],
]

/** Each list in a backup, in an order where everything referred to comes first. */
const LISTS: Record<string, { table: string; columns: Column[] }> = {
  members: {
    table: 'members',
    columns: [
      ['id', 'text'],
      ['name', 'text'],
      ['color', 'text'],
    ],
  },
  projects: {
    table: 'projects',
    columns: [
      ['id', 'uuid'],
      ['name', 'text'],
      ['description', 'text'],
      ['target_date', 'date', 'targetDate'],
      ['created_at', 'timestamptz', 'createdAt'],
      ['archived_at', 'timestamptz', 'archivedAt'],
      ...deleted,
    ],
  },
  milestones: {
    table: 'milestones',
    columns: [
      ['id', 'uuid'],
      ['project_id', 'uuid', 'projectId'],
      ['name', 'text'],
      ['due_date', 'date', 'dueDate'],
      ['created_at', 'timestamptz', 'createdAt'],
      ...deleted,
    ],
  },
  tasks: {
    table: 'tasks',
    columns: [
      ['id', 'uuid'],
      ['project_id', 'uuid', 'projectId'],
      ['milestone_id', 'uuid', 'milestoneId'],
      ['title', 'text'],
      ['assignee_id', 'text', 'assigneeId'],
      ['assignee_ids', 'text[]', 'assigneeIds'],
      ['start_date', 'date', 'startDate'],
      ['deadline', 'date'],
      ['status', 'text'],
      ['notes', 'text'],
      ['link', 'text'],
      ['created_at', 'timestamptz', 'createdAt'],
      ...deleted,
    ],
  },
  prerequisites: {
    table: 'task_prerequisites',
    columns: [
      ['task_id', 'uuid', 'taskId'],
      ['prerequisite_id', 'uuid', 'prerequisiteId'],
    ],
  },
  updates: {
    table: 'task_updates',
    columns: [
      ['id', 'uuid'],
      ['task_id', 'uuid', 'taskId'],
      ['author_id', 'text', 'authorId'],
      ['body', 'text'],
      ['created_at', 'timestamptz', 'createdAt'],
    ],
  },
  announcements: {
    table: 'announcements',
    columns: [
      ['id', 'uuid'],
      ['title', 'text'],
      ['body', 'text'],
      ['author_id', 'text', 'authorId'],
      ['created_at', 'timestamptz', 'createdAt'],
      ['edited_at', 'timestamptz', 'editedAt'],
      ['archived_at', 'timestamptz', 'archivedAt'],
      ...deleted,
    ],
  },
  history: {
    table: 'history',
    columns: [
      ['id', 'bigint'],
      ['created_at', 'timestamptz', 'createdAt'],
      ['actor_id', 'text', 'actorId'],
      ['action', 'text'],
      ['project_id', 'uuid', 'projectId'],
      ['task_id', 'uuid', 'taskId'],
      ['project_name', 'text', 'projectName'],
      ['task_title', 'text', 'taskTitle'],
      ['announcement_title', 'text', 'announcementTitle'],
      ['milestone_name', 'text', 'milestoneName'],
      ['changes', 'jsonb'],
    ],
  },
}

/** The lists of a backup file, or an error saying what is wrong with it. */
function readBackup(text: string): Record<string, unknown[]> {
  let file: unknown
  try {
    file = JSON.parse(text)
  } catch {
    throw new Error('This file is not a backup: it is not valid JSON.')
  }
  const backup = (file ?? {}) as Record<string, unknown>
  if (!FORMATS.includes(backup.formatVersion as number)) {
    throw new Error(`This file is not a backup in format ${FORMATS.join(' or ')}.`)
  }
  if (backup.formatVersion === 3) backup.prerequisites = []
  const missing = Object.keys(LISTS).filter((name) => !Array.isArray(backup[name]))
  if (missing.length > 0) throw new Error(`The backup has no list of ${missing.join(', ')}.`)
  if ((backup.members as unknown[]).length === 0) throw new Error('The backup has no members.')
  return backup as Record<string, unknown[]>
}

/**
 * Fills a database that has its tables but no data, keeping ids and history
 * numbers. All of it is saved, or none. Returns how many of each were loaded.
 */
export async function restore(db: Database, text: string): Promise<Record<string, number>> {
  const backup = readBackup(text)
  await db.transaction(async (session) => {
    // The members are there from the setup; everything else must be empty.
    const tables = Object.values(LISTS)
      .map(({ table }) => table)
      .filter((table) => table !== 'members')
    for (const table of tables) {
      const found = await session.query(`SELECT 1 FROM ${table} LIMIT 1`)
      if (found.length > 0) {
        throw new Error('This database already has data. A backup can only be loaded into an empty one.')
      }
    }
    await session.query('DELETE FROM members')

    for (const [name, { table, columns }] of Object.entries(LISTS)) {
      const into = columns.map(([column]) => column).join(', ')
      const keys = columns.map(([column, , key]) => `"${key ?? column}"`).join(', ')
      const shape = columns.map(([column, type, key]) => `"${key ?? column}" ${type}`).join(', ')
      await session.query(
        `INSERT INTO ${table} (${into}) SELECT ${keys} FROM jsonb_to_recordset($1::text::jsonb) AS item(${shape})`,
        [JSON.stringify(backup[name])],
      )
    }

    // New history continues after the highest number loaded.
    await session.query(`SELECT setval(pg_get_serial_sequence('history', 'id'), max(id)) FROM history`)
  })
  return Object.fromEntries(Object.keys(LISTS).map((name) => [name, backup[name].length]))
}
