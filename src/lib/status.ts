import type { MemberId } from '../../shared/members.js'
import type { SummaryTask, Task } from '../../shared/types.js'
import { daysBetween } from './dates.ts'

export type TaskStatus = 'done' | 'overdue' | 'soon' | 'open'

export const SOON_DAYS = 2

export function taskStatus(
  task: Pick<Task, 'deadline' | 'isDone'>,
  today: string,
  archived = false,
): TaskStatus {
  if (task.isDone) return 'done'
  if (archived) return 'open'
  const left = daysBetween(today, task.deadline)
  if (left < 0) return 'overdue'
  return left <= SOON_DAYS ? 'soon' : 'open'
}

/** Warning text for a task, or null when there is nothing to warn about. */
export function dueText(
  task: Pick<Task, 'deadline' | 'isDone'>,
  today: string,
  archived = false,
): string | null {
  const status = taskStatus(task, today, archived)
  if (status === 'overdue') return 'Overdue'
  if (status !== 'soon') return null
  const left = daysBetween(today, task.deadline)
  if (left === 0) return 'Due today'
  return left === 1 ? 'Due tomorrow' : `Due in ${left} days`
}

export function sortTasks<T extends Pick<Task, 'startDate' | 'deadline' | 'createdAt'>>(tasks: T[]): T[] {
  return [...tasks].sort(
    (a, b) =>
      a.startDate.localeCompare(b.startDate) ||
      a.deadline.localeCompare(b.deadline) ||
      a.createdAt.localeCompare(b.createdAt),
  )
}

export function summarize(tasks: SummaryTask[], today: string, archived = false) {
  const statuses = tasks.map((task) => taskStatus(task, today, archived))
  const members: MemberId[] = [...new Set(tasks.map((task) => task.assigneeId))]
  return {
    total: tasks.length,
    done: statuses.filter((status) => status === 'done').length,
    overdue: statuses.filter((status) => status === 'overdue').length,
    soon: statuses.filter((status) => status === 'soon').length,
    latestDeadline: tasks.reduce<string | null>(
      (latest, task) => (!latest || task.deadline > latest ? task.deadline : latest),
      null,
    ),
    members,
  }
}
