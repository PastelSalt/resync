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

/** A long-term goal inside a project, with the tasks that lead to it. */
export interface Milestone {
  id: string
  projectId: string
  name: string
  /** YYYY-MM-DD */
  dueDate: string
  createdAt: string
}

export interface MilestoneInput {
  name: string
  dueDate: string
}

export type MilestonePatch = Partial<MilestoneInput>

export interface Task {
  id: string
  projectId: string
  /** The milestone this task is under, if any. */
  milestoneId: string | null
  title: string
  /** Who is responsible: at least one, in the team's order. */
  assigneeIds: MemberId[]
  /** Tasks of the same project to finish first. Ones in the trash are left out. */
  prerequisiteIds: string[]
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

/** A message for the whole group, shown on Home. */
export interface Announcement {
  id: string
  title: string
  body: string
  authorId: MemberId
  createdAt: string
  /** When the title or details last changed. */
  editedAt: string | null
  archivedAt: string | null
}

export interface AnnouncementInput {
  title: string
  body?: string
}

export interface AnnouncementPatch {
  title?: string
  body?: string
  archived?: boolean
}

export type AnnouncementView = 'active' | 'archived'

export type SummaryTask = Pick<Task, 'assigneeIds' | 'deadline' | 'status'>
export type ProjectSummary = Project & { tasks: SummaryTask[] }
export type ProjectDetail = Project & { milestones: Milestone[]; tasks: Task[] }
/** A task listed outside its project, so it carries the project's name. */
export type AssignedTask = Task & { projectName: string; milestoneName: string | null }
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
  assigneeIds: MemberId[]
  prerequisiteIds?: string[]
  startDate: string
  deadline: string
  milestoneId?: string | null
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
  | 'milestone.created'
  | 'milestone.edited'
  | 'milestone.deleted'
  | 'milestone.restored'
  | 'milestone.purged'
  | 'announcement.posted'
  | 'announcement.edited'
  | 'announcement.archived'
  | 'announcement.unarchived'
  | 'announcement.deleted'
  | 'announcement.restored'
  | 'announcement.purged'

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
  announcementTitle: string | null
  milestoneName: string | null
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

export type TrashType = 'project' | 'milestone' | 'task' | 'announcement'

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

export interface TrashedMilestone {
  id: string
  name: string
  projectId: string
  projectName: string
  deletedAt: string
  deletedBy: MemberId
  canRestore: boolean
}

export interface TrashedAnnouncement {
  id: string
  title: string
  deletedAt: string
  deletedBy: MemberId
}

export interface Trash {
  projects: TrashedProject[]
  milestones: TrashedMilestone[]
  tasks: TrashedTask[]
  announcements: TrashedAnnouncement[]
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
  | 'announcement_archived'
  | 'server_error'
