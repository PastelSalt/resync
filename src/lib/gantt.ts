// Date-to-position math for the Gantt chart, kept apart from drawing.
import type { Task } from '../../shared/types.js'
import { addDays, daysBetween, weekday } from './dates.ts'

export type Zoom = 'day' | 'week'

export const DAY_WIDTH: Record<Zoom, number> = { day: 44, week: 18 }

const LEAD_DAYS = 7
const TRAIL_DAYS = 14
const MIN_DAYS = 42

export interface GanttRange {
  start: string
  days: number
}

export function ganttRange(
  tasks: Pick<Task, 'startDate' | 'deadline'>[],
  today: string,
  zoom: Zoom,
  targetDate: string | null = null,
): GanttRange {
  const starts = tasks.map((task) => task.startDate).sort()
  // The project's target date is part of the range, so its line can be reached.
  const ends = [...tasks.map((task) => task.deadline), ...(targetDate ? [targetDate] : [])].sort()

  let start = addDays(starts[0] ?? today, -LEAD_DAYS)
  let end = addDays(ends.at(-1) ?? today, TRAIL_DAYS)
  if (today < start) start = addDays(today, -LEAD_DAYS)
  if (today > end) end = addDays(today, TRAIL_DAYS)

  // Week view starts on a Monday and shows whole weeks.
  if (zoom === 'week') start = addDays(start, -((weekday(start) + 6) % 7))

  let days = Math.max(daysBetween(start, end) + 1, zoom === 'week' ? MIN_DAYS * 2 : MIN_DAYS)
  if (zoom === 'week') days = Math.ceil(days / 7) * 7
  return { start, days }
}

export function barPosition(
  task: Pick<Task, 'startDate' | 'deadline'>,
  rangeStart: string,
  dayWidth: number,
) {
  return {
    left: daysBetween(rangeStart, task.startDate) * dayWidth,
    width: (daysBetween(task.startDate, task.deadline) + 1) * dayWidth,
  }
}

/**
 * The date the chart shows when it opens: today, unless every task finished
 * before it or starts well after it. Then the first task is shown.
 */
export function openingDate(tasks: Pick<Task, 'startDate' | 'deadline'>[], today: string): string {
  if (tasks.length === 0) return today
  const first = tasks.map((task) => task.startDate).sort()[0]
  const allPast = tasks.every((task) => task.deadline < addDays(today, -2))
  const allAhead = first > addDays(today, 3)
  return allPast || allAhead ? first : today
}

/** Horizontal center of today's column. */
export function todayOffset(rangeStart: string, today: string, dayWidth: number): number {
  return daysBetween(rangeStart, today) * dayWidth + dayWidth / 2
}

export function rangeDates(range: GanttRange): string[] {
  return Array.from({ length: range.days }, (_, index) => addDays(range.start, index))
}

/** Consecutive dates grouped by month, for the top header line. */
export function monthSegments(dates: string[]) {
  const segments: { month: string; length: number }[] = []
  for (const date of dates) {
    const month = date.slice(0, 7)
    const last = segments.at(-1)
    if (last?.month === month) last.length += 1
    else segments.push({ month, length: 1 })
  }
  return segments
}
