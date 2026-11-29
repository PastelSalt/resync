import { useQueryClient } from '@tanstack/react-query'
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
import { errorMessage } from '../lib/api/errors.ts'
import { api } from '../lib/api/index.ts'
import { formatRange, todayString } from '../lib/dates.ts'
import { downloadFile } from '../lib/download.ts'
import type { TaskDates } from '../lib/gantt.ts'
import { useMessages } from './useMessages.ts'

interface Done {
  text: string
  undo?: () => Promise<unknown>
}

/** Runs one-tap changes: shows the result, and offers Retry when one fails. */
export function useActions() {
  const client = useQueryClient()
  const showMessage = useMessages()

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

  /** Shows a change to one task before the server has answered. */
  function showNow(task: Task, change: Partial<Task>) {
    const apply = <T extends Task>(item: T): T => (item.id === task.id ? { ...item, ...change } : item)
    client.setQueryData<ProjectDetail>(['project', task.projectId], (project) =>
      project ? { ...project, tasks: project.tasks.map(apply) } : project,
    )
    client.setQueryData<AssignedTask[]>(['tasks'], (list) => list?.map(apply))
  }

  return {
    run,
    /** Changes a task's progress at once and puts it back if saving fails. */
    setStatus: (task: Task, status: Progress) => {
      showNow(task, { status })
      return run(() => api.updateTask(task.id, { status }), {
        text:
          status === 'done'
            ? `Marked “${task.title}” as done`
            : `“${task.title}” is now ${progressLabel(status)}`,
        undo: () => api.updateTask(task.id, { status: task.status }),
      })
    },
    /** Moves or resizes a task at once and puts it back if saving fails. */
    setDates: (task: Task, dates: TaskDates) => {
      showNow(task, dates)
      const range = formatRange(dates.startDate, dates.deadline, todayString())
      const oneDay = dates.startDate === dates.deadline
      return run(() => api.updateTask(task.id, dates), {
        text: `“${task.title}” ${oneDay ? 'is now on' : 'now runs'} ${range}`,
        undo: () => api.updateTask(task.id, { startDate: task.startDate, deadline: task.deadline }),
      })
    },
    setArchived: (project: Project, archived: boolean) =>
      run(() => api.updateProject(project.id, { archived }), {
        text: archived ? `Archived “${project.name}”` : `Unarchived “${project.name}”`,
        undo: () => api.updateProject(project.id, { archived: !archived }),
      }),
    deleteProject: (project: Project) =>
      run(() => api.deleteProject(project.id), {
        text: `Moved “${project.name}” to the trash`,
        undo: undoDelete('project', project.id),
      }),
    deleteMilestone: (milestone: Milestone) =>
      run(() => api.deleteMilestone(milestone.id), {
        text: `Moved “${milestone.name}” to the trash. Its tasks stay.`,
        undo: undoDelete('milestone', milestone.id),
      }),
    deleteTask: (task: { id: string; title: string }) =>
      run(() => api.deleteTask(task.id), {
        text: `Moved “${task.title}” to the trash`,
        undo: undoDelete('task', task.id),
      }),
    setAnnouncementArchived: (item: Announcement, archived: boolean) =>
      run(() => api.updateAnnouncement(item.id, { archived }), {
        text: archived ? `Archived “${item.title}”` : `Unarchived “${item.title}”`,
        undo: () => api.updateAnnouncement(item.id, { archived: !archived }),
      }),
    deleteAnnouncement: (item: Announcement) =>
      run(() => api.deleteAnnouncement(item.id), {
        text: `Moved “${item.title}” to the trash`,
        undo: undoDelete('announcement', item.id),
      }),
    exportTasks: (projectId: string) =>
      run(async () => downloadFile(await api.exportTasks(projectId, todayString())), {
        text: 'Task list downloaded',
      }),
  }
}
