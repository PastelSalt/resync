// The month view's dates and what falls on them, kept apart from drawing.
import type { Milestone, Task } from '../../shared/types.js'
import { addDays, weekday } from './dates.ts'
import { openingDate } from './gantt.ts'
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

export type Deadline = { date: string } & Extract<CalendarItem, { kind: 'milestone' | 'task' }>

/**
 * Everything unfinished with the date it is due, the earliest first, so that
 * overdue work leads. A milestone is finished when all of its tasks are.
 */
export function deadlines(tasks: Task[], milestones: Milestone[]): Deadline[] {
  const open: Deadline[] = []
  for (const milestone of sortMilestones(milestones)) {
    const own = tasks.filter((task) => task.milestoneId === milestone.id)
    if (own.length === 0 || own.some((task) => task.status !== 'done')) {
      open.push({ date: milestone.dueDate, kind: 'milestone', milestone })
    }
  }
  for (const task of sortTasks(tasks)) {
    if (task.status !== 'done') open.push({ date: task.deadline, kind: 'task', task })
  }
  // Sorting keeps milestones before tasks of the same day.
  return open.sort((a, b) => a.date.localeCompare(b.date))
}

/**
 * The month to open, and the day to choose in it: where the next deadline is. Late
 * in a month, the following month is opened when its first week still shows that day.
 */
export function openingView(tasks: Task[], milestones: Milestone[], today: string) {
  const open = deadlines(tasks, milestones)
  const next = open.find((item) => item.date >= today)?.date
  if (!next) {
    const date = open.at(-1)?.date ?? openingDate(tasks, today)
    return { month: date.slice(0, 7), date }
  }
  const soon = addDays(today, 7)
  const later = (next > soon ? next : soon).slice(0, 7)
  const month = monthWeeks(later)[0][0] <= next ? later : next.slice(0, 7)
  return { month, date: next }
}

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
