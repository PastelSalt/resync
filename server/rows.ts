// Reading rows: which columns are selected, and how they become the contract's shapes.
// Dates are selected as text so they never shift by time zone.
import type { MemberId } from '../shared/members.js'
import type { ColorKey } from '../shared/palette.js'
import type { Progress } from '../shared/progress.js'
import type {
  Announcement,
  HistoryAction,
  HistoryChanges,
  HistoryEntry,
  Member,
  Milestone,
  Project,
  Task,
  TaskUpdate,
} from '../shared/types.js'

interface Deletable {
  deletedAt: Date | null
  deletedBy: MemberId | null
}

export const MEMBER_COLUMNS = 'id, name, color'
export interface MemberRow {
  id: MemberId
  name: string
  color: ColorKey
}

export const PROJECT_COLUMNS = `
  id, name, description, target_date::text AS "targetDate", created_at AS "createdAt",
  archived_at AS "archivedAt", deleted_at AS "deletedAt", deleted_by AS "deletedBy"`
export interface ProjectRow extends Deletable {
  id: string
  name: string
  description: string
  targetDate: string | null
  createdAt: Date
  archivedAt: Date | null
}

export const MILESTONE_COLUMNS = `
  id, project_id AS "projectId", name, due_date::text AS "dueDate", created_at AS "createdAt",
  deleted_at AS "deletedAt", deleted_by AS "deletedBy"`
export interface MilestoneRow extends Deletable {
  id: string
  projectId: string
  name: string
  dueDate: string
  createdAt: Date
}

/**
 * A task with the milestone it is shown under (`m`, which leaves out one in the
 * trash), the number of its updates and the tasks it needs that are not in the
 * trash. `linkedMilestoneId` is what is stored.
 */
export const TASK_COLUMNS = `
  t.id, t.project_id AS "projectId", t.milestone_id AS "linkedMilestoneId",
  m.id AS "milestoneId", m.name AS "milestoneName", t.title,
  COALESCE(t.assignee_ids, ARRAY[t.assignee_id]) AS "assigneeIds",
  t.start_date::text AS "startDate", t.deadline::text AS "deadline", t.status, t.notes, t.link,
  t.created_at AS "createdAt", t.deleted_at AS "deletedAt", t.deleted_by AS "deletedBy",
  (SELECT count(*)::int FROM task_updates u WHERE u.task_id = t.id) AS "updateCount",
  ARRAY(
    SELECT n.id::text FROM task_prerequisites p JOIN tasks n ON n.id = p.prerequisite_id
    WHERE p.task_id = t.id AND n.deleted_at IS NULL
    ORDER BY n.start_date, n.deadline, n.created_at, n.id
  ) AS "prerequisiteIds"`
export const TASK_TABLES = 'tasks t LEFT JOIN milestones m ON m.id = t.milestone_id AND m.deleted_at IS NULL'
export interface TaskRow extends Deletable {
  id: string
  projectId: string
  linkedMilestoneId: string | null
  milestoneId: string | null
  milestoneName: string | null
  title: string
  assigneeIds: MemberId[]
  prerequisiteIds: string[]
  startDate: string
  deadline: string
  status: Progress
  notes: string
  link: string
  createdAt: Date
  updateCount: number
}

export const UPDATE_COLUMNS =
  'id, task_id AS "taskId", author_id AS "authorId", body, created_at AS "createdAt"'
export interface UpdateRow {
  id: string
  taskId: string
  authorId: MemberId
  body: string
  createdAt: Date
}

export const ANNOUNCEMENT_COLUMNS = `
  id, title, body, author_id AS "authorId", created_at AS "createdAt", edited_at AS "editedAt",
  archived_at AS "archivedAt", deleted_at AS "deletedAt", deleted_by AS "deletedBy"`
export interface AnnouncementRow extends Deletable {
  id: string
  title: string
  body: string
  authorId: MemberId
  createdAt: Date
  editedAt: Date | null
  archivedAt: Date | null
}

export const HISTORY_COLUMNS = `
  id::text AS id, created_at AS "createdAt", actor_id AS "actorId", action,
  project_id AS "projectId", project_name AS "projectName", task_id AS "taskId",
  task_title AS "taskTitle", announcement_title AS "announcementTitle",
  milestone_name AS "milestoneName", changes`
export interface HistoryRow extends Omit<HistoryEntry, 'createdAt' | 'action' | 'changes'> {
  createdAt: Date
  action: HistoryAction
  changes: HistoryChanges | null
}

export const time = (value: Date) => value.toISOString()
export const optionalTime = (value: Date | null) => value?.toISOString() ?? null

export const toMember = ({ id, name, color }: MemberRow): Member => ({ id, name, color })

export const toProject = (row: ProjectRow): Project => ({
  id: row.id,
  name: row.name,
  description: row.description,
  targetDate: row.targetDate,
  createdAt: time(row.createdAt),
  archivedAt: optionalTime(row.archivedAt),
})

export const toMilestone = (row: MilestoneRow): Milestone => ({
  id: row.id,
  projectId: row.projectId,
  name: row.name,
  dueDate: row.dueDate,
  createdAt: time(row.createdAt),
})

export const toTask = (row: TaskRow): Task => ({
  id: row.id,
  projectId: row.projectId,
  milestoneId: row.milestoneId,
  title: row.title,
  assigneeIds: row.assigneeIds,
  prerequisiteIds: row.prerequisiteIds,
  startDate: row.startDate,
  deadline: row.deadline,
  status: row.status,
  notes: row.notes,
  link: row.link,
  createdAt: time(row.createdAt),
  updateCount: row.updateCount,
})

export const toUpdate = (row: UpdateRow): TaskUpdate => ({ ...row, createdAt: time(row.createdAt) })

export const toAnnouncement = (row: AnnouncementRow): Announcement => ({
  id: row.id,
  title: row.title,
  body: row.body,
  authorId: row.authorId,
  createdAt: time(row.createdAt),
  editedAt: optionalTime(row.editedAt),
  archivedAt: optionalTime(row.archivedAt),
})

export const toHistory = (row: HistoryRow): HistoryEntry => ({ ...row, createdAt: time(row.createdAt) })

/** What a backup also keeps about an item: when it was trashed, and by whom. */
export const trashed = (row: Deletable) => ({
  deletedAt: optionalTime(row.deletedAt),
  deletedBy: row.deletedBy,
})
