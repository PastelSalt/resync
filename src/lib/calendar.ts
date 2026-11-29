// The month view's dates and what falls on them, kept apart from drawing.
import type { Milestone, Task } from '../../shared/types.js'
import { addDays, weekday } from './dates.ts'
import { sortMilestones } from './milestones.ts'
import { sortTasks } from './status.ts'

/** A month as YYYY-MM, this many months later (or earlier). */
export function shiftMonth(month: string, by: number): string {
  const count = Number(month.slice(0, 4)) * 12 + Number(month.slice(5, 7)) - 1 + by
  const year = String(Math.floor(count / 12)).padStart(4, '0')
  return `${year}-${String((count % 12) + 1).padStart(2, '0')}`
}

/**
 * The weeks that show a month, Sunday to Saturday. The first and last weeks are
 * whole, so they may hold days of the months beside it.
 */
export function monthWeeks(month: string): string[][] {
  const first = `${month}-01`
  const weeks: string[][] = []
  for (let day = addDays(first, -weekday(first)); day.slice(0, 7) <= month; ) {
    const week = Array.from({ length: 7 }, (_, index) => addDays(day, index))
    weeks.push(week)
    day = addDays(day, 7)
  }
  return weeks
}

export type CalendarItem =
  | { kind: 'target' }
  | { kind: 'milestone'; milestone: Milestone }
  | { kind: 'task'; task: Task }

/**
 * What is due on each date: the project's target, then milestones, then tasks,
 * unfinished ones first.
 */
export function itemsByDate(
  tasks: Task[],
  milestones: Milestone[],
  targetDate: string | null,
): Map<string, CalendarItem[]> {
  const dates = new Map<string, CalendarItem[]>()
  const add = (date: string, item: CalendarItem) => dates.set(date, [...(dates.get(date) ?? []), item])
  if (targetDate) add(targetDate, { kind: 'target' })
  for (const milestone of sortMilestones(milestones)) add(milestone.dueDate, { kind: 'milestone', milestone })
  const sorted = sortTasks(tasks)
  for (const task of [
    ...sorted.filter((item) => item.status !== 'done'),
    ...sorted.filter((item) => item.status === 'done'),
  ]) {
    add(task.deadline, { kind: 'task', task })
  }
  return dates
}
