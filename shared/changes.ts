// How a change is cleaned up and described, the same on sample data and the server.
import type { Progress } from './progress.js'
import type { HistoryAction, HistoryChanges, Task, TaskInput } from './types.js'

/** A task's own fields as they are saved: trimmed, with the optional ones filled in. */
export function cleanTask(input: TaskInput) {
  return {
    title: input.title.trim(),
    assigneeId: input.assigneeId,
    startDate: input.startDate,
    deadline: input.deadline,
    status: input.status ?? ('todo' as Progress),
    notes: input.notes?.trim() ?? '',
    link: input.link?.trim() ?? '',
  }
}

type EditedFields = Pick<Task, 'title' | 'assigneeId' | 'startDate' | 'deadline' | 'notes' | 'link'>

/** What differs between two versions of a task, apart from progress and milestone. */
export function taskChanges(before: EditedFields, after: EditedFields): HistoryChanges {
  const changes: HistoryChanges = {}
  for (const key of ['title', 'assigneeId', 'startDate', 'deadline', 'notes', 'link'] as const) {
    if (after[key] === before[key]) continue
    // History records that notes changed, not their text.
    changes[key] = key === 'notes' ? { from: null, to: null } : { from: before[key], to: after[key] }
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
