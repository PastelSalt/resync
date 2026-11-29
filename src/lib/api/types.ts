// The client side of the API contract in PLAN-B-01.md.
// Sample data implements it now; the real HTTP client will implement it later.
import type { MemberId } from '../../../shared/members.js'
import type { ColorKey } from '../../../shared/palette.js'
import type {
  Announcement,
  AnnouncementInput,
  AnnouncementPatch,
  AnnouncementView,
  AssignedTask,
  HistoryFilters,
  HistoryPage,
  Member,
  Milestone,
  MilestoneInput,
  MilestonePatch,
  Project,
  ProjectDetail,
  ProjectInput,
  ProjectPatch,
  ProjectSummary,
  ProjectView,
  Task,
  TaskInput,
  TaskPatch,
  TaskUpdate,
  Trash,
  TrashType,
} from '../../../shared/types.js'

export interface ExportFile {
  filename: string
  mime: string
  content: string
}

export interface ApiClient {
  getMembers(): Promise<Member[]>
  setMemberColor(id: MemberId, color: ColorKey): Promise<Member>
  listProjects(view: ProjectView): Promise<ProjectSummary[]>
  createProject(input: ProjectInput): Promise<Project>
  getProject(id: string): Promise<ProjectDetail>
  updateProject(id: string, patch: ProjectPatch): Promise<Project>
  deleteProject(id: string): Promise<void>
  createMilestone(projectId: string, input: MilestoneInput): Promise<Milestone>
  updateMilestone(id: string, patch: MilestonePatch): Promise<Milestone>
  deleteMilestone(id: string): Promise<void>
  /** Every task from active projects, soonest deadline first. */
  listTasks(): Promise<AssignedTask[]>
  createTask(projectId: string, input: TaskInput): Promise<Task>
  updateTask(id: string, patch: TaskPatch): Promise<Task>
  deleteTask(id: string): Promise<void>
  listUpdates(taskId: string): Promise<TaskUpdate[]>
  addUpdate(taskId: string, body: string): Promise<TaskUpdate>
  /** Newest first. */
  listAnnouncements(view: AnnouncementView): Promise<Announcement[]>
  createAnnouncement(input: AnnouncementInput): Promise<Announcement>
  updateAnnouncement(id: string, patch: AnnouncementPatch): Promise<Announcement>
  deleteAnnouncement(id: string): Promise<void>
  getHistory(filters: HistoryFilters, before?: string): Promise<HistoryPage>
  getTrash(): Promise<Trash>
  restore(type: TrashType, id: string): Promise<void>
  purge(type: TrashType, id: string): Promise<void>
  exportBackup(date: string): Promise<ExportFile>
  exportTasks(projectId: string, date: string): Promise<ExportFile>
}
