import { addDays, daysBetween } from './dates.ts'

/**
 * When the start moves past the deadline, the deadline moves too and the task
 * keeps its length. Returns null when the deadline can stay where it is.
 */
export function shiftedDeadline(previousStart: string, nextStart: string, deadline: string): string | null {
  if (!deadline || nextStart <= deadline) return null
  const length = previousStart ? Math.max(daysBetween(previousStart, deadline), 0) : 0
  return addDays(nextStart, length)
}
