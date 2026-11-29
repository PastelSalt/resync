import { useQueryClient } from '@tanstack/react-query'
import { progressLabel, type Progress } from '../../shared/progress.js'
import type { AssignedTask, Project, ProjectDetail, Task, TrashType } from '../../shared/types.js'
import { errorMessage } from '../lib/api/errors.ts'
import { api } from '../lib/api/index.ts'
import { todayString } from '../lib/dates.ts'
import { downloadFile } from '../lib/download.ts'
import { useMessages } from './useMessages.ts'

interface Done {
  text: string
  undo?: () => Promise<unknown>
  /** Replaces the Undo button with something else. */
  action?: { label: string; onClick: () => void }
}

/** Runs one-tap changes: shows the result, and offers Retry when one fails. */
export function useActions() {
  const client = useQueryClient()
  const showMessage = useMessages()

  async function run(change: () => Promise<unknown>, done?: Done) {
    try {
      await change()
      if (done) {
        const { text, undo, action } = done
        const button =
          action ?? (undo ? { label: 'Undo', onClick: () => void run(undo, { text: 'Undone' }) } : undefined)
        showMessage({ text, actionLabel: button?.label, onAction: button?.onClick })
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

  return {
    run,
    /** Changes a task's progress at once and puts it back if saving fails. */
    setStatus: (task: Task, status: Progress, onSayWhy?: () => void) => {
      const apply = <T extends Task>(item: T): T => (item.id === task.id ? { ...item, status } : item)
      client.setQueryData<ProjectDetail>(['project', task.projectId], (project) =>
        project ? { ...project, tasks: project.tasks.map(apply) } : project,
      )
      client.setQueryData<AssignedTask[]>(['tasks'], (list) => list?.map(apply))

      const sayWhy = status === 'blocked' && onSayWhy ? { label: 'Say why', onClick: onSayWhy } : undefined
      return run(() => api.updateTask(task.id, { status }), {
        text:
          status === 'done'
            ? `Marked “${task.title}” as done`
            : `“${task.title}” is now ${progressLabel(status)}`,
        undo: () => api.updateTask(task.id, { status: task.status }),
        action: sayWhy,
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
    deleteTask: (task: { id: string; title: string }) =>
      run(() => api.deleteTask(task.id), {
        text: `Moved “${task.title}” to the trash`,
        undo: undoDelete('task', task.id),
      }),
    exportTasks: (projectId: string) =>
      run(async () => downloadFile(await api.exportTasks(projectId, todayString())), {
        text: 'Task list downloaded',
      }),
  }
}
