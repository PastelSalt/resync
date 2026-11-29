// How urgent a task is, from its deadline and progress.
import type { MemberId } from '../../shared/members.js'
import type { SummaryTask, Task } from '../../shared/types.js'
import { daysBetween, formatDay } from './dates.ts'

export type DueState = 'done' | 'overdue' | 'soon' | 'open'

export const SOON_DAYS = 2

export function dueState(task: Pick<Task, 'deadline' | 'status'>, today: string, archived = false): DueState {
  if (task.status === 'done') return 'done'
  if (archived) return 'open'
  const left = daysBetween(today, task.deadline)
  if (left < 0) return 'overdue'
  return left <= SOON_DAYS ? 'soon' : 'open'
}

/** Warning text for a task, or null when there is nothing to warn about. */
export function dueText(task: Pick<Task, 'deadline' | 'status'>, today: string, archived = false): string | null {
  const state = dueState(task, today, archived)
  if (state === 'overdue') return 'Overdue'
  if (state !== 'soon') return null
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

export function sortByDeadline<T extends Pick<Task, 'startDate' | 'deadline' | 'createdAt'>>(tasks: T[]): T[] {
  return [...tasks].sort(
    (a, b) =>
      a.deadline.localeCompare(b.deadline) ||
      a.startDate.localeCompare(b.startDate) ||
      a.createdAt.localeCompare(b.createdAt),
  )
}

/** The due date in words, for a task row. */
export function dueLine(task: Pick<Task, 'deadline' | 'status'>, today: string, archived = false): string {
  const state = dueState(task, today, archived)
  const date = formatDay(task.deadline, today)
  if (state === 'overdue') return `Overdue, ${date}`
  return dueText(task, today, archived) ?? `Due ${date}`
}

/** One line about how urgent a to-do list is. */
export function attentionText(tasks: Pick<Task, 'deadline' | 'status'>[], today: string): string {
  if (tasks.length === 0) return 'Nothing to do right now'
  const urgent = tasks.filter((task) => dueState(task, today) !== 'open').length
  if (urgent === 0) return 'Nothing urgent'
  return `${urgent} ${urgent === 1 ? 'task needs' : 'tasks need'} attention`
}

/**
 * Separates finished tasks. They stay out of the way unless asked for, or when
 * there is nothing unfinished to show instead.
 */
export function splitDone<T extends Pick<Task, 'status'>>(tasks: T[], showDone: boolean) {
  const open = tasks.filter((task) => task.status !== 'done')
  const done = tasks.filter((task) => task.status === 'done')
  const visible = open.length === 0 ? done : showDone ? [...open, ...done] : open
  return { open, done, visible }
}

/** For each task that needs unfinished tasks first, their titles. */
export function waitingOn(tasks: Pick<Task, 'id' | 'title' | 'status' | 'prerequisiteIds'>[]) {
  const unfinished = new Map(tasks.filter((task) => task.status !== 'done').map((task) => [task.id, task.title]))
  return new Map(
    tasks.flatMap((task) => {
      const titles = task.prerequisiteIds.flatMap((id) => unfinished.get(id) ?? [])
      return titles.length > 0 && task.status !== 'done' ? [[task.id, titles] as const] : []
    }),
  )
}

/** A short due date for a narrow column: "Tomorrow" or "Dec 3". */
export function shortDue(task: Pick<Task, 'deadline' | 'status'>, today: string, archived = false): string {
  if (dueState(task, today, archived) !== 'soon') return formatDay(task.deadline, today)
  const left = daysBetween(today, task.deadline)
  if (left === 0) return 'Today'
  return left === 1 ? 'Tomorrow' : `In ${left} days`
}

/** What a project's target date means today. */
export function targetInfo(targetDate: string, tasks: Pick<Task, 'deadline' | 'status'>[], today: string) {
  const unfinished = tasks.filter((task) => task.status !== 'done')
  return {
    /** Days from today to the target; negative once it has passed. */
    daysLeft: daysBetween(today, targetDate),
    passed: targetDate < today && unfinished.length > 0,
    /** Unfinished tasks planned to end after the target. */
    lateTasks: unfinished.filter((task) => task.deadline > targetDate).length,
  }
}

export function targetText(daysLeft: number): string {
  if (daysLeft === 0) return 'Due today'
  const days = Math.abs(daysLeft)
  const unit = days === 1 ? 'day' : 'days'
  return daysLeft > 0 ? `${days} ${unit} left` : `${days} ${unit} ago`
}

export function summarize(tasks: SummaryTask[], today: string, archived = false) {
  const states = tasks.map((task) => dueState(task, today, archived))
  const members: MemberId[] = [...new Set(tasks.flatMap((task) => task.assigneeIds))]
  return {
    total: tasks.length,
    done: states.filter((state) => state === 'done').length,
    overdue: states.filter((state) => state === 'overdue').length,
    soon: states.filter((state) => state === 'soon').length,
    blocked: archived ? 0 : tasks.filter((task) => task.status === 'blocked').length,
    latestDeadline: tasks.reduce<string | null>(
      (latest, task) => (!latest || task.deadline > latest ? task.deadline : latest),
      null,
    ),
    members,
  }
}
