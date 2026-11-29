// Date-to-position math for the Gantt chart, kept apart from drawing.
import type { Task } from '../../shared/types.js'
import { addDays, daysBetween, weekday } from './dates.ts'

/** A day or a week at a time, or the whole project fitted to the screen. */
export type Zoom = 'day' | 'week' | 'project'

export const DAY_WIDTH: Record<Exclude<Zoom, 'project'>, number> = { day: 44, week: 18 }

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

  // The whole project keeps only a little space at its ends.
  const whole = zoom === 'project'
  const lead = whole ? 3 : LEAD_DAYS
  const trail = whole ? 3 : TRAIL_DAYS
  let start = addDays(starts[0] ?? today, -lead)
  let end = addDays(ends.at(-1) ?? today, trail)
  if (today < start) start = addDays(today, -lead)
  if (today > end) end = addDays(today, trail)

  // Everything but the day view starts on a Monday and shows whole weeks.
  if (zoom !== 'day') start = addDays(start, -((weekday(start) + 6) % 7))

  const shortest = whole ? 14 : zoom === 'week' ? MIN_DAYS * 2 : MIN_DAYS
  let days = Math.max(daysBetween(start, end) + 1, shortest)
  if (zoom !== 'day') days = Math.ceil(days / 7) * 7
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

export type TaskDates = Pick<Task, 'startDate' | 'deadline'>
/** Moving the whole bar, or pulling one of its ends. */
export type DragMode = 'move' | 'start' | 'end'

/** How much of each end of a bar resizes it. */
export const RESIZE_END = 8
/** Narrower bars can only be moved. */
export const MIN_RESIZE_WIDTH = 32

/** What dragging does when it starts `x` pixels into a bar. */
export function dragModeAt(x: number, width: number): DragMode {
  if (width < MIN_RESIZE_WIDTH) return 'move'
  if (x <= RESIZE_END) return 'start'
  return x >= width - RESIZE_END ? 'end' : 'move'
}

export function sameDates(a: TaskDates, b: TaskDates): boolean {
  return a.startDate === b.startDate && a.deadline === b.deadline
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/**
 * The dates after dragging by `days`. They stay inside the chart's range, and the
 * start never passes the deadline.
 */
export function draggedDates(task: TaskDates, mode: DragMode, days: number, range: GanttRange): TaskDates {
  const toFirst = daysBetween(task.startDate, range.start)
  const toLast = daysBetween(task.deadline, addDays(range.start, range.days - 1))
  const length = daysBetween(task.startDate, task.deadline)
  const { startDate, deadline } = task

  if (mode === 'start') {
    return { startDate: addDays(startDate, clamp(days, toFirst, length)), deadline }
  }
  if (mode === 'end') {
    return { startDate, deadline: addDays(deadline, clamp(days, -length, toLast)) }
  }
  const shift = clamp(days, toFirst, toLast)
  return { startDate: addDays(startDate, shift), deadline: addDays(deadline, shift) }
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
