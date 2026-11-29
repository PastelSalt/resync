import { useQueryClient } from '@tanstack/react-query'
import type { Project, TrashType } from '../../shared/types.js'
import { errorMessage } from '../lib/api/errors.ts'
import { api } from '../lib/api/index.ts'
import { todayString } from '../lib/dates.ts'
import { downloadFile } from '../lib/download.ts'
import { useMessages } from './useMessages.ts'

/** Runs one-tap changes: shows the result, and offers Retry when one fails. */
export function useActions() {
  const client = useQueryClient()
  const showMessage = useMessages()

  async function run(change: () => Promise<unknown>, done?: { text: string; undo?: () => Promise<unknown> }) {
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

  return {
    run,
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
