// The rules for tasks that need other tasks first, the same on sample data and the
// server. The form uses them too, so that it never offers a choice that is refused.
import { LIMITS } from './limits.js'

/** One task of a project, as these rules see it. */
export interface LinkedTask {
  id: string
  title: string
  /** In the trash. */
  deleted: boolean
  /** Everything stored as needed first, including tasks in the trash. */
  needs: readonly string[]
}

/** Whether `from` needs `target`, directly or through other tasks. */
export function dependsOn(tasks: readonly Pick<LinkedTask, 'id' | 'needs'>[], from: string, target: string): boolean {
  const needs = new Map(tasks.map((task) => [task.id, task.needs]))
  const seen = new Set<string>()
  const waiting = [from]
  while (waiting.length > 0) {
    for (const id of needs.get(waiting.pop()!) ?? []) {
      if (id === target) return true
      if (!seen.has(id)) {
        seen.add(id)
        waiting.push(id)
      }
    }
  }
  return false
}

export type PickedPrerequisites =
  | {
      /** What to store now, including links to tasks in the trash. */
      stored: string[]
      /** The titles shown before and after, when what is shown changes. */
      change: { from: string | null; to: string | null } | null
    }
  | { error: string }

/**
 * Checks the prerequisites picked for a task and works out what is stored.
 * `tasks` is every task of the project, in the order they are listed. `taskId`
 * is null for a new task. A form only knows the tasks outside the trash, so links
 * to tasks in it are kept whatever was picked.
 */
export function pickPrerequisites(
  tasks: readonly LinkedTask[],
  taskId: string | null,
  wanted: readonly string[],
): PickedPrerequisites {
  const picked = [...new Set(wanted)]
  if (picked.length > LIMITS.prerequisites) return { error: `Pick ${LIMITS.prerequisites} tasks or fewer` }

  const byId = new Map(tasks.map((task) => [task.id, task]))
  const current = (taskId ? byId.get(taskId)?.needs : undefined) ?? []
  const added = picked.filter((id) => !current.includes(id))
  for (const id of added) {
    if (id === taskId) return { error: 'A task cannot need itself' }
    const other = byId.get(id)
    if (!other || other.deleted) return { error: 'Pick tasks from this project' }
    if (taskId && dependsOn(tasks, id, taskId)) {
      return { error: `“${other.title}” already needs this task, so this would make a loop` }
    }
  }

  const live = (id: string) => byId.get(id)?.deleted === false
  const stored = [...current.filter((id) => !live(id) || picked.includes(id)), ...added]
  const shown = (ids: readonly string[]) =>
    tasks.filter((task) => !task.deleted && ids.includes(task.id))
  const titles = (ids: readonly string[]) =>
    shown(ids)
      .map((task) => task.title)
      .join('; ') || null
  const before = shown(current)
  const after = shown(stored)
  const same = before.length === after.length && before.every((task, index) => task === after[index])
  return { stored, change: same ? null : { from: titles(current), to: titles(stored) } }
}
