// Shapes of the API contract in PLAN-B-01.md.
import type { MemberId } from './members.js'
import type { ColorKey } from './palette.js'
import type { Progress } from './progress.js'

export interface Member {
  id: MemberId
  name: string
  color: ColorKey
}

export interface Project {
  id: string
  name: string
  description: string
  /** YYYY-MM-DD, when the whole project is due. */
  targetDate: string | null
  createdAt: string
  archivedAt: string | null
}

export interface Task {
  id: string
  projectId: string
  title: string
  assigneeId: MemberId
  /** YYYY-MM-DD */
  startDate: string
  /** YYYY-MM-DD */
  deadline: string
  status: Progress
  notes: string
  link: string
  createdAt: string
  updateCount: number
}

/** A short dated note on a task. */
export interface TaskUpdate {
  id: string
  taskId: string
  authorId: MemberId
  body: string
  createdAt: string
}

export type SummaryTask = Pick<Task, 'assigneeId' | 'deadline' | 'status'>
export type ProjectSummary = Project & { tasks: SummaryTask[] }
export type ProjectDetail = Project & { tasks: Task[] }
/** A task listed outside its project, so it carries the project's name. */
export type AssignedTask = Task & { projectName: string }
export type ProjectView = 'active' | 'archived'

export interface ProjectInput {
  name: string
  description?: string
  targetDate?: string | null
}

export interface ProjectPatch {
  name?: string
  description?: string
  targetDate?: string | null
  archived?: boolean
}

export interface TaskInput {
  title: string
  assigneeId: MemberId
  startDate: string
  deadline: string
  status?: Progress
  notes?: string
  link?: string
}

export type TaskPatch = Partial<TaskInput>

export type HistoryAction =
  | 'project.created'
  | 'project.renamed'
  | 'project.edited'
  | 'project.archived'
  | 'project.unarchived'
  | 'project.deleted'
  | 'project.restored'
  | 'project.purged'
  | 'task.created'
  | 'task.edited'
  | 'task.status'
  | 'task.done'
  | 'task.reopened'
  | 'task.update_added'
  | 'task.deleted'
  | 'task.restored'
  | 'task.purged'
  | 'member.color_changed'

export type HistoryChanges = Record<string, { from: string | null; to: string | null }>

export interface HistoryEntry {
  id: string
  createdAt: string
  actorId: MemberId
  action: HistoryAction
  projectId: string | null
  projectName: string | null
  taskId: string | null
  taskTitle: string | null
  changes: HistoryChanges | null
}

export interface HistoryFilters {
  project?: string
  member?: MemberId
}

export interface HistoryPage {
  entries: HistoryEntry[]
  nextCursor: string | null
}

export type TrashType = 'project' | 'task'

export interface TrashedProject {
  id: string
  name: string
  deletedAt: string
  deletedBy: MemberId
  taskCount: number
}

export interface TrashedTask {
  id: string
  title: string
  projectId: string
  projectName: string
  deletedAt: string
  deletedBy: MemberId
  canRestore: boolean
}

export interface Trash {
  projects: TrashedProject[]
  tasks: TrashedTask[]
}

export type ErrorCode =
  | 'validation_failed'
  | 'actor_required'
  | 'forbidden'
  | 'not_found'
  | 'method_not_allowed'
  | 'color_taken'
  | 'project_archived'
  | 'project_in_trash'
  | 'server_error'
