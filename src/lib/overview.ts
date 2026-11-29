// Logic behind the team view, search and "new since your last visit".
import { MEMBERS, type MemberId } from '../../shared/members.js'
import type { Progress } from '../../shared/progress.js'
import type { AssignedTask, HistoryEntry } from '../../shared/types.js'
import { addDays } from './dates.ts'
import { dueState, sortByDeadline } from './status.ts'

/** Who the project page or search is showing: everyone, this device's person, or one member. */
export type PersonFilter = 'all' | 'me' | MemberId

export function matchesPerson(assigneeId: MemberId, filter: PersonFilter, me: MemberId): boolean {
  return filter === 'all' || assigneeId === (filter === 'me' ? me : filter)
}

export function teamSummary(tasks: AssignedTask[], today: string) {
  return MEMBERS.map(({ id }) => {
    const open = tasks.filter((task) => task.assigneeId === id && task.status !== 'done')
    return {
      id,
      open: open.length,
      overdue: open.filter((task) => dueState(task, today) === 'overdue').length,
      blocked: open.filter((task) => task.status === 'blocked').length,
    }
  })
}

/** Seven days starting today, with how many of the tasks are due on each. */
export function weekAhead(tasks: Pick<AssignedTask, 'deadline'>[], today: string) {
  return Array.from({ length: 7 }, (_, index) => {
    const date = addDays(today, index)
    return { date, count: tasks.filter((task) => task.deadline === date).length }
  })
}

/** "unfinished" is every progress except done. */
export type ProgressFilter = 'unfinished' | 'all' | Progress

export type DueFilter = 'any' | 'overdue' | 'soon'

export interface TaskSearch {
  query: string
  person: PersonFilter
  progress: ProgressFilter
  due?: DueFilter
}

export function searchTasks(
  tasks: AssignedTask[],
  search: TaskSearch,
  me: MemberId,
  today: string,
): AssignedTask[] {
  const words = search.query.toLowerCase().split(/\s+/).filter(Boolean)
  return sortByDeadline(
    tasks.filter((task) => {
      if (!matchesPerson(task.assigneeId, search.person, me)) return false
      if (search.due && search.due !== 'any' && dueState(task, today) !== search.due) return false
      if (search.progress === 'unfinished' && task.status === 'done') return false
      if (search.progress !== 'unfinished' && search.progress !== 'all' && task.status !== search.progress) {
        return false
      }
      const text = `${task.title} ${task.notes} ${task.projectName} ${task.milestoneName ?? ''}`.toLowerCase()
      return words.every((word) => text.includes(word))
    }),
  )
}

/** Changes by other people after the last entry this person has seen. */
export function newEntries(entries: HistoryEntry[], seenId: number, me: MemberId): HistoryEntry[] {
  return entries.filter((entry) => entry.actorId !== me && Number(entry.id) > seenId)
}

/** Where tapping a history entry leads, or null when there is nothing to open. */
export function entryTarget(entry: HistoryEntry): string | null {
  if (entry.action.startsWith('announcement.')) {
    if (entry.action.endsWith('.purged')) return null
    if (entry.action.endsWith('.deleted')) return '/trash'
    return entry.action.endsWith('.archived') ? '/announcements?view=archived' : '/announcements'
  }
  if (!entry.projectId) return null
  if (entry.action.endsWith('.purged')) return null
  if (entry.action.endsWith('.deleted')) return '/trash'
  const task = entry.taskId ? `?task=${encodeURIComponent(entry.taskId)}` : ''
  return `/projects/${entry.projectId}${task}`
}
