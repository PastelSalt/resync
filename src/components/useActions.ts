import { useQueryClient } from '@tanstack/react-query'
import type { MemberId } from '../../shared/members.js'
import { colorOf, type ColorKey } from '../../shared/palette.js'
import { progressLabel, type Progress } from '../../shared/progress.js'
import type {
  Announcement,
  AssignedTask,
  Milestone,
  Project,
  ProjectDetail,
  Task,
  TrashType,
} from '../../shared/types.js'
import { errorMessage } from '../../shared/errors.js'
import { api } from '../lib/api/index.ts'
import { formatRange, todayString } from '../lib/dates.ts'
import { downloadFile } from '../lib/download.ts'
import { rememberPlace } from '../lib/focus.ts'
import type { TaskDates } from '../lib/gantt.ts'
import {
  archiveQuestion,
  colorQuestion,
  datesQuestion,
  deleteQuestion,
  moveQuestion,
  purgeQuestion,
  restoreQuestion,
  statusQuestion,
  type ItemKind,
  type Question,
} from '../lib/questions.ts'
import { useConfirm } from './useConfirm.ts'
import { useMessages } from './useMessages.ts'

interface Done {
  text: string
  undo?: () => Promise<unknown>
}

/**
 * Runs one-tap changes. Each asks first, then shows the result and offers Retry
 * when it fails. They resolve true only when the change was made.
 */
export function useActions() {
  const client = useQueryClient()
  const showMessage = useMessages()
  const ask = useConfirm()

  async function run(change: () => Promise<unknown>, done?: Done) {
    try {
      await change()
      if (done) {
        const { text, undo } = done
        showMessage({
          text,
          actionLabel: undo ? 'Undo' : undefined,
          onAction: undo ? () => void run(undo, { text: 'Undone' }) : undefined,
        })
      }
      return true
    } catch (error) {
      showMessage({
        text: errorMessage(error),
        severity: 'error',
        actionLabel: 'Retry',
        onAction: () => void run(change, done),
      })
      return false
    } finally {
      void client.invalidateQueries()
    }
  }

  const undoDelete = (type: TrashType, id: string) => () => api.restore(type, id)

  /** Asks, then makes the change. */
  async function confirmed(question: Question, change: () => Promise<unknown>, done?: Done) {
    return (await ask(question)) && run(change, done)
  }

  const remove = (kind: ItemKind, id: string, name: string, change: () => Promise<unknown>, note = '') =>
    confirmed(deleteQuestion(kind, name), change, {
      text: `Moved “${name}” to the trash${note}`,
      undo: undoDelete(kind, id),
    })

  /** Shows a change to one task before the server has answered. */
  function showNow(task: Task, change: Partial<Task>) {
    const apply = <T extends Task>(item: T): T => (item.id === task.id ? { ...item, ...change } : item)
    client.setQueryData<ProjectDetail>(['project', task.projectId], (project) =>
      project ? { ...project, tasks: project.tasks.map(apply) } : project,
    )
    client.setQueryData<AssignedTask[]>(['tasks'], (list) => list?.map(apply))
  }

  return {
    /** Makes a change without asking, for Undo, Retry and downloads. */
    run,
    /** Changes a task's progress and puts it back if saving fails. */
    setStatus: async (task: Task, status: Progress) => {
      const keepPlace = rememberPlace(task.id)
      if (!(await ask(statusQuestion(task.title, task.status, status)))) return false
      showNow(task, { status })
      const saved = await run(() => api.updateTask(task.id, { status }), {
        text:
          status === 'done'
            ? `Marked “${task.title}” as done`
            : `“${task.title}” is now ${progressLabel(status)}`,
        undo: () => api.updateTask(task.id, { status: task.status }),
      })
      keepPlace()
      return saved
    },
    /** Moves or resizes a task and puts it back if saving fails. */
    setDates: async (task: Task, dates: TaskDates) => {
      const today = todayString()
      const range = formatRange(dates.startDate, dates.deadline, today)
      const before = formatRange(task.startDate, task.deadline, today)
      if (!(await ask(datesQuestion(task.title, before, range)))) return false
      showNow(task, dates)
      const oneDay = dates.startDate === dates.deadline
      return run(() => api.updateTask(task.id, dates), {
        text: `“${task.title}” ${oneDay ? 'is now on' : 'now runs'} ${range}`,
        undo: () => api.updateTask(task.id, { startDate: task.startDate, deadline: task.deadline }),
      })
    },
    /** Puts a task under another milestone, or under none, and back if saving fails. */
    setMilestone: async (task: Task, from: Milestone | null, to: Milestone | null) => {
      const late = to !== null && task.status !== 'done' && task.deadline > to.dueDate
      if (!(await ask(moveQuestion(task.title, from?.name ?? null, to?.name ?? null, late)))) return false
      const milestoneId = to?.id ?? null
      showNow(task, { milestoneId })
      return run(() => api.updateTask(task.id, { milestoneId }), {
        text: to ? `Moved “${task.title}” to “${to.name}”` : `“${task.title}” is now under no milestone`,
        undo: () => api.updateTask(task.id, { milestoneId: task.milestoneId }),
      })
    },
    setArchived: (project: Project, archived: boolean) =>
      confirmed(
        archiveQuestion('project', project.name, archived),
        () => api.updateProject(project.id, { archived }),
        {
          text: archived ? `Archived “${project.name}”` : `Unarchived “${project.name}”`,
          undo: () => api.updateProject(project.id, { archived: !archived }),
        },
      ),
    setAnnouncementArchived: (item: Announcement, archived: boolean) =>
      confirmed(
        archiveQuestion('announcement', item.title, archived),
        () => api.updateAnnouncement(item.id, { archived }),
        {
          text: archived ? `Archived “${item.title}”` : `Unarchived “${item.title}”`,
          undo: () => api.updateAnnouncement(item.id, { archived: !archived }),
        },
      ),
    deleteProject: (project: Project) =>
      remove('project', project.id, project.name, () => api.deleteProject(project.id)),
    deleteMilestone: (milestone: Milestone) =>
      remove('milestone', milestone.id, milestone.name, () => api.deleteMilestone(milestone.id), '. Its tasks stay.'),
    deleteTask: async (task: { id: string; title: string }) => {
      const keepPlace = rememberPlace(task.id)
      const removed = await remove('task', task.id, task.title, () => api.deleteTask(task.id))
      if (removed) keepPlace()
      return removed
    },
    deleteAnnouncement: (item: Announcement) =>
      remove('announcement', item.id, item.title, () => api.deleteAnnouncement(item.id)),
    restore: (type: TrashType, id: string, name: string) =>
      confirmed(restoreQuestion(type, name), () => api.restore(type, id), { text: `Restored “${name}”` }),
    purge: (type: TrashType, id: string, name: string) =>
      confirmed(purgeQuestion(type, name), () => api.purge(type, id), { text: 'Deleted forever' }),
    setColor: (member: MemberId, color: ColorKey) =>
      confirmed(colorQuestion(colorOf(color).label), () => api.setMemberColor(member, color), {
        text: `Your color is now ${colorOf(color).label}`,
      }),
    exportTasks: (projectId: string) =>
      run(async () => downloadFile(await api.exportTasks(projectId, todayString())), {
        text: 'Task list downloaded',
      }),
  }
}
