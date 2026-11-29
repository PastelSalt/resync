// Sample-data implementation of the API. It stores everything on this device and
// follows the same rules the server will enforce (see PLAN-B-01.md).
import type { ApiClient } from '../../../shared/api.js'
import { cleanTask, fieldChanges, statusAction, taskChanges } from '../../../shared/changes.js'
import { ApiError } from '../../../shared/errors.js'
import { backupFile, tasksFile } from '../../../shared/files.js'
import { LIMITS } from '../../../shared/limits.js'
import { isMemberId, type MemberId } from '../../../shared/members.js'
import { isColorKey } from '../../../shared/palette.js'
import { pickPrerequisites } from '../../../shared/prerequisites.js'
import type {
  Announcement,
  HistoryAction,
  HistoryChanges,
  Milestone,
  Project,
  Task,
  TaskInput,
} from '../../../shared/types.js'
import {
  validateAnnouncement,
  validateMilestone,
  validateProject,
  validateTask,
  validateUpdate,
  type FieldErrors,
} from '../../../shared/validate.js'
import { sortByDeadline, sortTasks } from '../status.ts'
import {
  addSampleMilestones,
  sampleAnnouncements,
  sampleDatabase,
  type Database,
  type StoredAnnouncement,
  type StoredMilestone,
  type StoredProject,
  type StoredTask,
} from './sample.ts'

// The number changes whenever the shape does, so old sample data is replaced.
const STORAGE_KEY = 'resync.sample.v2'

export interface MockOptions {
  storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>
  getActorId: () => string | null
  now?: () => Date
  delayMs?: number
}

function newId(): string {
  // randomUUID is missing on plain-http addresses, such as a phone on the local network.
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

const toProject = ({ deletedAt: _deletedAt, deletedBy: _deletedBy, ...project }: StoredProject): Project => project

const toMilestone = ({ deletedAt: _deletedAt, deletedBy: _deletedBy, ...milestone }: StoredMilestone): Milestone =>
  milestone

/** The milestone a task is shown under. One in the trash counts as none. */
const shownMilestone = (data: Database, task: StoredTask) =>
  data.milestones.find((item) => item.id === task.milestoneId && !item.deletedAt) ?? null

/** Data saved when a task had one person and no prerequisites. */
function upgradeTasks(tasks: (StoredTask & { assigneeId?: MemberId })[]) {
  for (const task of tasks) {
    task.assigneeIds ??= [task.assigneeId!]
    delete task.assigneeId
    task.prerequisiteIds ??= []
  }
}

const toTask = (data: Database, stored: StoredTask): Task => {
  const { deletedAt: _deletedAt, deletedBy: _deletedBy, ...task } = stored
  const needed = data.tasks.filter((item) => stored.prerequisiteIds.includes(item.id) && !item.deletedAt)
  return {
    ...task,
    assigneeIds: [...task.assigneeIds],
    prerequisiteIds: sortTasks(needed).map((item) => item.id),
    milestoneId: shownMilestone(data, stored)?.id ?? null,
    updateCount: data.updates.filter((update) => update.taskId === task.id).length,
  }
}

const toAnnouncement = ({ deletedAt: _deletedAt, deletedBy: _deletedBy, ...item }: StoredAnnouncement): Announcement =>
  item

function check(errors: FieldErrors) {
  if (Object.keys(errors).length > 0) throw new ApiError('validation_failed', errors)
}

export function createMockApi({ storage, getActorId, now = () => new Date(), delayMs = 150 }: MockOptions) {
  let memory: Database | null = null

  function load(): Database {
    try {
      const raw = storage.getItem(STORAGE_KEY)
      if (raw) {
        const data = JSON.parse(raw) as Database
        if (data.version === 2) {
          // Saved before announcements existed: add them and keep everything else.
          data.announcements ??= sampleAnnouncements(now())
          // The same for milestones.
          if (!data.milestones) {
            for (const task of data.tasks) task.milestoneId = null
            data.milestones = addSampleMilestones(data.tasks, now())
          }
          upgradeTasks(data.tasks)
          return data
        }
      }
    } catch {
      // Unreadable storage: fall through to the copy in memory.
      if (memory) return structuredClone(memory)
    }
    const fresh = sampleDatabase(now())
    save(fresh)
    return fresh
  }

  function save(data: Database) {
    memory = structuredClone(data)
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(data))
    } catch {
      // Private browsing or full storage: keep working from memory.
    }
  }

  const wait = () => new Promise<void>((resolve) => setTimeout(resolve, delayMs))

  async function read<T>(action: (data: Database) => T): Promise<T> {
    await wait()
    return action(load())
  }

  /** Runs a change and saves it only when every rule passed. */
  async function write<T>(action: (data: Database, actor: MemberId) => T): Promise<T> {
    await wait()
    const actor = getActorId()
    if (!isMemberId(actor)) throw new ApiError('actor_required')
    const data = load()
    const result = action(data, actor)
    save(data)
    return result
  }

  function record(
    data: Database,
    actor: MemberId,
    action: HistoryAction,
    project: StoredProject | null,
    task: StoredTask | null = null,
    changes: HistoryChanges | null = null,
  ) {
    data.history.push({
      id: String(data.nextHistoryId++),
      createdAt: now().toISOString(),
      actorId: actor,
      action,
      projectId: project?.id ?? null,
      projectName: project?.name ?? null,
      taskId: task?.id ?? null,
      taskTitle: task?.title ?? null,
      announcementTitle: null,
      milestoneName: null,
      changes,
    })
  }

  function recordMilestone(
    data: Database,
    actor: MemberId,
    action: HistoryAction,
    project: StoredProject | null,
    milestone: StoredMilestone,
    changes: HistoryChanges | null = null,
  ) {
    record(data, actor, action, project, null, changes)
    data.history.at(-1)!.milestoneName = milestone.name
  }

  function liveMilestone(data: Database, id: string): StoredMilestone {
    const milestone = data.milestones.find((item) => item.id === id && !item.deletedAt)
    if (!milestone) throw new ApiError('not_found')
    return milestone
  }

  const milestonesOf = (data: Database, projectId: string) =>
    data.milestones
      .filter((item) => item.projectId === projectId && !item.deletedAt)
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate) || a.createdAt.localeCompare(b.createdAt))
      .map(toMilestone)

  /** A task may only go under a milestone of its own project. */
  function pickedMilestone(data: Database, projectId: string, id: string | null): StoredMilestone | null {
    if (id === null) return null
    const milestone = data.milestones.find(
      (item) => item.id === id && item.projectId === projectId && !item.deletedAt,
    )
    if (!milestone) {
      throw new ApiError('validation_failed', { milestoneId: 'Pick a milestone from this project' })
    }
    return milestone
  }

  function recordNews(data: Database, actor: MemberId, action: HistoryAction, item: StoredAnnouncement) {
    record(data, actor, action, null)
    data.history.at(-1)!.announcementTitle = item.title
  }

  function liveAnnouncement(data: Database, id: string): StoredAnnouncement {
    const item = data.announcements.find((entry) => entry.id === id && !entry.deletedAt)
    if (!item) throw new ApiError('not_found')
    return item
  }

  function liveProject(data: Database, id: string): StoredProject {
    const project = data.projects.find((item) => item.id === id && !item.deletedAt)
    if (!project) throw new ApiError('not_found')
    return project
  }

  function editableProject(data: Database, id: string): StoredProject {
    const project = liveProject(data, id)
    if (project.archivedAt) throw new ApiError('project_archived')
    return project
  }

  function liveTask(data: Database, id: string): StoredTask {
    const task = data.tasks.find((item) => item.id === id && !item.deletedAt)
    if (!task) throw new ApiError('not_found')
    return task
  }

  const storedTasksOf = (data: Database, projectId: string) =>
    sortTasks(data.tasks.filter((task) => task.projectId === projectId && !task.deletedAt))

  const tasksOf = (data: Database, projectId: string) =>
    storedTasksOf(data, projectId).map((task) => toTask(data, task))

  function checkedTask(input: TaskInput) {
    const values = cleanTask(input)
    check(validateTask(values))
    return values
  }

  /** The tasks a task asks to have first, checked against its project. */
  function pickedPrerequisites(data: Database, projectId: string, taskId: string | null, wanted: string[]) {
    const tasks = sortTasks(data.tasks.filter((task) => task.projectId === projectId)).map((task) => ({
      id: task.id,
      title: task.title,
      deleted: Boolean(task.deletedAt),
      needs: task.prerequisiteIds,
    }))
    const picked = pickPrerequisites(tasks, taskId, wanted)
    if ('error' in picked) throw new ApiError('validation_failed', { prerequisiteIds: picked.error })
    return picked
  }

  /** Removes tasks together with their updates and the links to them. */
  function dropTasks(data: Database, keep: (task: StoredTask) => boolean) {
    data.tasks = data.tasks.filter(keep)
    const ids = new Set(data.tasks.map((task) => task.id))
    data.updates = data.updates.filter((update) => ids.has(update.taskId))
    for (const task of data.tasks) task.prerequisiteIds = task.prerequisiteIds.filter((id) => ids.has(id))
  }

  const api: ApiClient = {
    getMembers: () => read((data) => data.members),

    setMemberColor: (id, color) =>
      write((data, actor) => {
        if (actor !== id) throw new ApiError('forbidden')
        const member = data.members.find((item) => item.id === id)
        if (!member) throw new ApiError('not_found')
        if (!isColorKey(color)) throw new ApiError('validation_failed', { color: 'Pick a color from the list' })
        if (data.members.some((item) => item.id !== id && item.color === color)) {
          throw new ApiError('color_taken')
        }
        if (member.color !== color) {
          record(data, actor, 'member.color_changed', null, null, {
            color: { from: member.color, to: color },
          })
          member.color = color
        }
        return member
      }),

    listProjects: (view) =>
      read((data) =>
        data.projects
          .filter((project) => !project.deletedAt && Boolean(project.archivedAt) === (view === 'archived'))
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
          .map((project) => ({
            ...toProject(project),
            tasks: storedTasksOf(data, project.id).map(({ assigneeIds, deadline, status }) => ({
              assigneeIds,
              deadline,
              status,
            })),
          })),
      ),

    createProject: (input) =>
      write((data, actor) => {
        const values = {
          name: input.name.trim(),
          description: input.description?.trim() ?? '',
          targetDate: input.targetDate ?? null,
        }
        check(validateProject(values))
        const project: StoredProject = {
          id: newId(),
          ...values,
          createdAt: now().toISOString(),
          archivedAt: null,
          deletedAt: null,
          deletedBy: null,
        }
        data.projects.push(project)
        record(data, actor, 'project.created', project)
        return toProject(project)
      }),

    getProject: (id) =>
      read((data) => {
        const project = liveProject(data, id)
        return { ...toProject(project), milestones: milestonesOf(data, id), tasks: tasksOf(data, id) }
      }),

    updateProject: (id, patch) =>
      write((data, actor) => {
        const project = liveProject(data, id)
        const name = patch.name?.trim() ?? project.name
        const description = patch.description?.trim() ?? project.description
        const targetDate = patch.targetDate === undefined ? project.targetDate : patch.targetDate
        const renamed = name !== project.name

        const edits = fieldChanges(project, { ...project, description, targetDate }, ['description', 'targetDate'])
        const edited = Object.keys(edits).length > 0

        if ((renamed || edited) && project.archivedAt) throw new ApiError('project_archived')
        check(validateProject({ name, description, targetDate }))

        if (renamed) {
          const from = project.name
          project.name = name
          record(data, actor, 'project.renamed', project, null, { name: { from, to: name } })
        }
        if (edited) {
          Object.assign(project, { description, targetDate })
          record(data, actor, 'project.edited', project, null, edits)
        }
        if (patch.archived !== undefined && patch.archived !== Boolean(project.archivedAt)) {
          project.archivedAt = patch.archived ? now().toISOString() : null
          record(data, actor, patch.archived ? 'project.archived' : 'project.unarchived', project)
        }
        return toProject(project)
      }),

    deleteProject: (id) =>
      write((data, actor) => {
        const project = liveProject(data, id)
        project.deletedAt = now().toISOString()
        project.deletedBy = actor
        record(data, actor, 'project.deleted', project)
      }),

    createMilestone: (projectId, input) =>
      write((data, actor) => {
        const project = editableProject(data, projectId)
        const values = { name: input.name.trim(), dueDate: input.dueDate }
        check(validateMilestone(values))
        const milestone: StoredMilestone = {
          id: newId(),
          projectId,
          ...values,
          createdAt: now().toISOString(),
          deletedAt: null,
          deletedBy: null,
        }
        data.milestones.push(milestone)
        recordMilestone(data, actor, 'milestone.created', project, milestone)
        return toMilestone(milestone)
      }),

    updateMilestone: (id, patch) =>
      write((data, actor) => {
        const milestone = liveMilestone(data, id)
        const project = editableProject(data, milestone.projectId)
        const next = {
          name: patch.name?.trim() ?? milestone.name,
          dueDate: patch.dueDate ?? milestone.dueDate,
        }
        check(validateMilestone(next))
        const changes = fieldChanges(milestone, next, ['name', 'dueDate'])
        Object.assign(milestone, next)
        if (Object.keys(changes).length > 0) {
          recordMilestone(data, actor, 'milestone.edited', project, milestone, changes)
        }
        return toMilestone(milestone)
      }),

    deleteMilestone: (id) =>
      write((data, actor) => {
        const milestone = liveMilestone(data, id)
        const project = editableProject(data, milestone.projectId)
        // Its tasks keep the link, so restoring brings the grouping back.
        milestone.deletedAt = now().toISOString()
        milestone.deletedBy = actor
        recordMilestone(data, actor, 'milestone.deleted', project, milestone)
      }),

    listTasks: () =>
      read((data) => {
        const names = new Map(
          data.projects
            .filter((project) => !project.deletedAt && !project.archivedAt)
            .map((project) => [project.id, project.name]),
        )
        const listed = data.tasks.filter((task) => !task.deletedAt && names.has(task.projectId))
        return sortByDeadline(listed).map((task) => ({
          ...toTask(data, task),
          projectName: names.get(task.projectId)!,
          milestoneName: shownMilestone(data, task)?.name ?? null,
        }))
      }),

    createTask: (projectId, input) =>
      write((data, actor) => {
        const project = editableProject(data, projectId)
        const task: StoredTask = {
          id: newId(),
          projectId,
          ...checkedTask(input),
          milestoneId: pickedMilestone(data, projectId, input.milestoneId ?? null)?.id ?? null,
          prerequisiteIds: pickedPrerequisites(data, projectId, null, input.prerequisiteIds ?? []).stored,
          createdAt: now().toISOString(),
          deletedAt: null,
          deletedBy: null,
        }
        data.tasks.push(task)
        record(data, actor, 'task.created', project, task)
        return toTask(data, task)
      }),

    updateTask: (id, patch) =>
      write((data, actor) => {
        const task = liveTask(data, id)
        const project = editableProject(data, task.projectId)
        const next = checkedTask({ ...task, ...patch })
        const previous = task.status

        const changes = taskChanges(task, next)
        // Only a different choice moves a task, so a link to a trashed milestone survives saving.
        const before = shownMilestone(data, task)
        if (patch.milestoneId !== undefined && patch.milestoneId !== (before?.id ?? null)) {
          const after = pickedMilestone(data, task.projectId, patch.milestoneId)
          changes.milestone = { from: before?.name ?? null, to: after?.name ?? null }
          task.milestoneId = after?.id ?? null
        }
        if (patch.prerequisiteIds !== undefined) {
          const needed = pickedPrerequisites(data, task.projectId, task.id, patch.prerequisiteIds)
          task.prerequisiteIds = needed.stored
          if (needed.change) changes.prerequisites = needed.change
        }
        Object.assign(task, next)
        if (Object.keys(changes).length > 0) {
          record(data, actor, 'task.edited', project, task, changes)
        }
        if (task.status !== previous) {
          record(data, actor, statusAction(previous, task.status), project, task, {
            status: { from: previous, to: task.status },
          })
        }
        return toTask(data, task)
      }),

    deleteTask: (id) =>
      write((data, actor) => {
        const task = liveTask(data, id)
        const project = editableProject(data, task.projectId)
        task.deletedAt = now().toISOString()
        task.deletedBy = actor
        record(data, actor, 'task.deleted', project, task)
      }),

    listUpdates: (taskId) =>
      read((data) => {
        liveProject(data, liveTask(data, taskId).projectId)
        // Stored oldest first, shown newest first.
        return data.updates.filter((update) => update.taskId === taskId).reverse()
      }),

    addUpdate: (taskId, body) =>
      write((data, actor) => {
        const task = liveTask(data, taskId)
        const project = editableProject(data, task.projectId)
        check(validateUpdate(body))
        const update = {
          id: newId(),
          taskId,
          authorId: actor,
          body: body.trim(),
          createdAt: now().toISOString(),
        }
        data.updates.push(update)
        record(data, actor, 'task.update_added', project, task)
        return update
      }),

    listAnnouncements: (view) =>
      read((data) =>
        data.announcements
          .filter((item) => !item.deletedAt && Boolean(item.archivedAt) === (view === 'archived'))
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
          .map(toAnnouncement),
      ),

    createAnnouncement: (input) =>
      write((data, actor) => {
        const values = { title: input.title.trim(), body: input.body?.trim() ?? '' }
        check(validateAnnouncement(values))
        const item: StoredAnnouncement = {
          id: newId(),
          ...values,
          authorId: actor,
          createdAt: now().toISOString(),
          editedAt: null,
          archivedAt: null,
          deletedAt: null,
          deletedBy: null,
        }
        data.announcements.push(item)
        recordNews(data, actor, 'announcement.posted', item)
        return toAnnouncement(item)
      }),

    updateAnnouncement: (id, patch) =>
      write((data, actor) => {
        const item = liveAnnouncement(data, id)
        const title = patch.title?.trim() ?? item.title
        const body = patch.body?.trim() ?? item.body
        const edited = title !== item.title || body !== item.body

        if (edited && item.archivedAt) throw new ApiError('announcement_archived')
        check(validateAnnouncement({ title, body }))

        if (edited) {
          Object.assign(item, { title, body, editedAt: now().toISOString() })
          recordNews(data, actor, 'announcement.edited', item)
        }
        if (patch.archived !== undefined && patch.archived !== Boolean(item.archivedAt)) {
          item.archivedAt = patch.archived ? now().toISOString() : null
          recordNews(data, actor, patch.archived ? 'announcement.archived' : 'announcement.unarchived', item)
        }
        return toAnnouncement(item)
      }),

    deleteAnnouncement: (id) =>
      write((data, actor) => {
        const item = liveAnnouncement(data, id)
        item.deletedAt = now().toISOString()
        item.deletedBy = actor
        recordNews(data, actor, 'announcement.deleted', item)
      }),

    getHistory: (filters, before) =>
      read((data) => {
        const matching = data.history
          .filter(
            (entry) =>
              (!filters.project || entry.projectId === filters.project) &&
              (!filters.member || entry.actorId === filters.member) &&
              (!before || Number(entry.id) < Number(before)),
          )
          .sort((a, b) => Number(b.id) - Number(a.id))
        const entries = matching.slice(0, LIMITS.historyPage)
        return {
          entries,
          nextCursor: matching.length > entries.length ? (entries.at(-1)?.id ?? null) : null,
        }
      }),

    getTrash: () =>
      read((data) => ({
        milestones: data.milestones
          .filter((milestone) => milestone.deletedAt)
          .map((milestone) => {
            const project = data.projects.find((item) => item.id === milestone.projectId)
            return {
              id: milestone.id,
              name: milestone.name,
              projectId: milestone.projectId,
              projectName: project?.name ?? 'Unknown project',
              deletedAt: milestone.deletedAt!,
              deletedBy: milestone.deletedBy!,
              canRestore: Boolean(project && !project.deletedAt && !project.archivedAt),
            }
          })
          .sort((a, b) => b.deletedAt.localeCompare(a.deletedAt)),
        projects: data.projects
          .filter((project) => project.deletedAt)
          .map((project) => ({
            id: project.id,
            name: project.name,
            deletedAt: project.deletedAt!,
            deletedBy: project.deletedBy!,
            taskCount: storedTasksOf(data, project.id).length,
          }))
          .sort((a, b) => b.deletedAt.localeCompare(a.deletedAt)),
        tasks: data.tasks
          .filter((task) => task.deletedAt)
          .map((task) => {
            const project = data.projects.find((item) => item.id === task.projectId)
            return {
              id: task.id,
              title: task.title,
              projectId: task.projectId,
              projectName: project?.name ?? 'Unknown project',
              deletedAt: task.deletedAt!,
              deletedBy: task.deletedBy!,
              canRestore: Boolean(project && !project.deletedAt && !project.archivedAt),
            }
          })
          .sort((a, b) => b.deletedAt.localeCompare(a.deletedAt)),
        announcements: data.announcements
          .filter((item) => item.deletedAt)
          .map((item) => ({
            id: item.id,
            title: item.title,
            deletedAt: item.deletedAt!,
            deletedBy: item.deletedBy!,
          }))
          .sort((a, b) => b.deletedAt.localeCompare(a.deletedAt)),
      })),

    restore: (type, id) =>
      write((data, actor) => {
        if (type === 'announcement') {
          const item = data.announcements.find((entry) => entry.id === id && entry.deletedAt)
          if (!item) throw new ApiError('not_found')
          item.deletedAt = null
          item.deletedBy = null
          recordNews(data, actor, 'announcement.restored', item)
          return
        }
        if (type === 'project') {
          const project = data.projects.find((item) => item.id === id && item.deletedAt)
          if (!project) throw new ApiError('not_found')
          project.deletedAt = null
          project.deletedBy = null
          record(data, actor, 'project.restored', project)
          return
        }
        if (type === 'milestone') {
          const milestone = data.milestones.find((item) => item.id === id && item.deletedAt)
          const owner = data.projects.find((item) => item.id === milestone?.projectId)
          if (!milestone || !owner) throw new ApiError('not_found')
          if (owner.deletedAt) throw new ApiError('project_in_trash')
          if (owner.archivedAt) throw new ApiError('project_archived')
          milestone.deletedAt = null
          milestone.deletedBy = null
          recordMilestone(data, actor, 'milestone.restored', owner, milestone)
          return
        }
        const task = data.tasks.find((item) => item.id === id && item.deletedAt)
        const project = data.projects.find((item) => item.id === task?.projectId)
        if (!task || !project) throw new ApiError('not_found')
        if (project.deletedAt) throw new ApiError('project_in_trash')
        if (project.archivedAt) throw new ApiError('project_archived')
        task.deletedAt = null
        task.deletedBy = null
        record(data, actor, 'task.restored', project, task)
      }),

    purge: (type, id) =>
      write((data, actor) => {
        if (type === 'announcement') {
          const item = data.announcements.find((entry) => entry.id === id && entry.deletedAt)
          if (!item) throw new ApiError('not_found')
          recordNews(data, actor, 'announcement.purged', item)
          data.announcements = data.announcements.filter((entry) => entry.id !== id)
          return
        }
        if (type === 'project') {
          const project = data.projects.find((item) => item.id === id && item.deletedAt)
          if (!project) throw new ApiError('not_found')
          record(data, actor, 'project.purged', project)
          data.projects = data.projects.filter((item) => item.id !== id)
          data.milestones = data.milestones.filter((item) => item.projectId !== id)
          dropTasks(data, (item) => item.projectId !== id)
          return
        }
        if (type === 'milestone') {
          const milestone = data.milestones.find((item) => item.id === id && item.deletedAt)
          if (!milestone) throw new ApiError('not_found')
          const owner = data.projects.find((item) => item.id === milestone.projectId) ?? null
          recordMilestone(data, actor, 'milestone.purged', owner, milestone)
          data.milestones = data.milestones.filter((item) => item.id !== id)
          for (const item of data.tasks) if (item.milestoneId === id) item.milestoneId = null
          return
        }
        const task = data.tasks.find((item) => item.id === id && item.deletedAt)
        if (!task) throw new ApiError('not_found')
        const project = data.projects.find((item) => item.id === task.projectId) ?? null
        record(data, actor, 'task.purged', project, task)
        dropTasks(data, (item) => item.id !== id)
      }),

    exportBackup: (date) =>
      read(({ members, projects, milestones, tasks, updates, announcements, history }) => {
        // The same shape as the server's: links listed apart, and the first person on their own.
        const content = {
          members,
          projects,
          milestones,
          tasks: tasks.map(({ prerequisiteIds: _listed, ...task }) => ({ ...task, assigneeId: task.assigneeIds[0] })),
          prerequisites: tasks.flatMap((task) =>
            task.prerequisiteIds.map((prerequisiteId) => ({ taskId: task.id, prerequisiteId })),
          ),
          updates,
          announcements,
          history,
        }
        return backupFile(content, date, 2)
      }),

    exportTasks: (projectId, date) =>
      read((data) => {
        const project = liveProject(data, projectId)
        return tasksFile(project.name, tasksOf(data, projectId), milestonesOf(data, projectId), date)
      }),
  }

  return {
    ...api,
    reset() {
      memory = null
      storage.removeItem(STORAGE_KEY)
    },
  }
}
