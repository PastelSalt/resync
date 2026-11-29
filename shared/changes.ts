// How a change is cleaned up and described, the same on sample data and the server.
import { inTeamOrder } from './members.js'
import type { Progress } from './progress.js'
import type { HistoryAction, HistoryChanges, Task, TaskInput } from './types.js'

/** Whether two lists hold the same things, in any order. */
export function sameList(a: readonly unknown[], b: readonly unknown[]): boolean {
  return a.length === b.length && a.every((item) => b.includes(item))
}

/**
 * A task's own fields as they are saved: trimmed, with the optional ones filled
 * in. Its milestone and prerequisites are checked against the project instead.
 */
export function cleanTask(input: TaskInput) {
  return {
    title: input.title.trim(),
    assigneeIds: inTeamOrder(input.assigneeIds),
    startDate: input.startDate,
    deadline: input.deadline,
    status: input.status ?? ('todo' as Progress),
    notes: input.notes?.trim() ?? '',
    link: input.link?.trim() ?? '',
  }
}

type EditedFields = Pick<Task, 'title' | 'assigneeIds' | 'startDate' | 'deadline' | 'notes' | 'link'>

/** What differs between two versions of a task, apart from progress, milestone and prerequisites. */
export function taskChanges(before: EditedFields, after: EditedFields): HistoryChanges {
  const changes: HistoryChanges = {}
  for (const key of ['title', 'assigneeIds', 'startDate', 'deadline', 'notes', 'link'] as const) {
    if (key === 'assigneeIds') {
      const from = before.assigneeIds
      const to = after.assigneeIds
      if (!sameList(from, to)) changes[key] = { from: from.join(','), to: to.join(',') }
    } else if (after[key] !== before[key]) {
      // History records that notes changed, not their text.
      changes[key] = key === 'notes' ? { from: null, to: null } : { from: before[key], to: after[key] }
    }
  }
  return changes
}

/** What a change of progress is called in history. */
export function statusAction(before: Progress, after: Progress): HistoryAction {
  if (after === 'done') return 'task.done'
  return before === 'done' ? 'task.reopened' : 'task.status'
}

/** The listed fields that differ between two versions. */
export function fieldChanges<Key extends string>(
  before: Record<Key, string | null>,
  after: Record<Key, string | null>,
  keys: readonly Key[],
): HistoryChanges {
  const changes: HistoryChanges = {}
  for (const key of keys) {
    if (after[key] !== before[key]) changes[key] = { from: before[key], to: after[key] }
  }
  return changes
}
