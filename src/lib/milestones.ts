// How a project's tasks are grouped under its milestones, kept apart from drawing.
import type { Milestone, Task } from '../../shared/types.js'
import { dueState, type DueState } from './status.ts'

/** Which milestones were opened or folded by hand: id to "is folded". */
export type Folds = Record<string, boolean>

/** The key of the group for tasks without a milestone. */
export const NO_MILESTONE = 'none'

export interface MilestoneGroup {
  key: string
  /** Null for the tasks without a milestone. */
  milestone: Milestone | null
  /** Counts cover the whole group, whatever is filtered or hidden. */
  total: number
  done: number
  state: DueState
  folded: boolean
  /** The rows to show when the group is open. */
  tasks: Task[]
  /** When its first task starts. */
  start: string | null
}

export function sortMilestones(milestones: Milestone[]): Milestone[] {
  return [...milestones].sort(
    (a, b) => a.dueDate.localeCompare(b.dueDate) || a.createdAt.localeCompare(b.createdAt),
  )
}

/** Done when it has tasks and all are done; otherwise judged by its due date, like a task. */
export function milestoneState(
  milestone: Milestone,
  tasks: Pick<Task, 'status'>[],
  today: string,
  archived = false,
): DueState {
  const done = tasks.length > 0 && tasks.every((task) => task.status === 'done')
  return dueState({ deadline: milestone.dueDate, status: done ? 'done' : 'todo' }, today, archived)
}

interface GroupOptions {
  milestones: Milestone[]
  /** Every task of the project. */
  tasks: Task[]
  /** The person filter, or null when everyone is shown. */
  filter: ((task: Task) => boolean) | null
  showDone: boolean
  folds: Folds
  today: string
  archived: boolean
}

export function groupByMilestone({ milestones, tasks, filter, showDone, folds, today, archived }: GroupOptions) {
  const matches = filter ?? (() => true)
  // With nothing unfinished to show, done tasks appear without asking.
  const nothingOpen = tasks.filter(matches).every((task) => task.status === 'done')
  const known = new Set(milestones.map((milestone) => milestone.id))
  const sections: (Milestone | null)[] = [...sortMilestones(milestones), null]
  const groups: MilestoneGroup[] = []
  /** Done tasks that the "Show done tasks" button controls. */
  let hideable = 0

  for (const milestone of sections) {
    const own = tasks.filter((task) =>
      milestone ? task.milestoneId === milestone.id : !task.milestoneId || !known.has(task.milestoneId),
    )
    const mine = own.filter(matches)
    // An empty milestone shows, unless a person is picked. The last group needs tasks.
    if (mine.length === 0 && (filter || !milestone)) continue

    const state = milestone ? milestoneState(milestone, own, today, archived) : 'open'
    const finished = milestone !== null && state === 'done'
    const open = mine.filter((task) => task.status !== 'done')
    const done = mine.filter((task) => task.status === 'done')
    // A finished milestone shows everything in it once opened.
    const rows = finished || nothingOpen || showDone ? [...open, ...done] : open
    if (!finished) hideable += done.length
    if (!milestone && rows.length === 0) continue

    const key = milestone?.id ?? NO_MILESTONE
    groups.push({
      key,
      milestone,
      total: own.length,
      done: own.filter((task) => task.status === 'done').length,
      state,
      folded: folds[key] ?? finished,
      tasks: rows,
      start: own.map((task) => task.startDate).sort()[0] ?? null,
    })
  }

  return { groups, hideable: nothingOpen ? 0 : hideable }
}

/** The key of the group a task is listed in. */
export const groupKey = (task: Pick<Task, 'milestoneId'>) => task.milestoneId ?? NO_MILESTONE

/**
 * The groups while a task is being dragged: "No milestone" is offered at the end
 * even when it has nothing to show, so a task can be taken out of its milestone.
 */
export function withDropTargets(groups: MilestoneGroup[]): MilestoneGroup[] {
  if (groups.some((group) => group.key === NO_MILESTONE)) return groups
  return [
    ...groups,
    { key: NO_MILESTONE, milestone: null, total: 0, done: 0, state: 'open', folded: false, tasks: [], start: null },
  ]
}

/** The earliest milestone still to be finished. */
export function nextMilestone(milestones: Milestone[], tasks: Task[], today: string) {
  return sortMilestones(milestones).find((milestone) => {
    const own = tasks.filter((task) => task.milestoneId === milestone.id)
    return milestoneState(milestone, own, today) !== 'done'
  })
}

/** Unfinished tasks planned to end after their own milestone. */
export function tasksPastMilestone(milestones: Milestone[], tasks: Task[]): number {
  const due = new Map(milestones.map((milestone) => [milestone.id, milestone.dueDate]))
  return tasks.filter((task) => {
    const date = task.milestoneId ? due.get(task.milestoneId) : undefined
    return date !== undefined && task.status !== 'done' && task.deadline > date
  }).length
}

/** Unfinished milestones due after the whole project is. */
export function milestonesPastTarget(milestones: Milestone[], tasks: Task[], targetDate: string): number {
  return milestones.filter((milestone) => {
    const own = tasks.filter((task) => task.milestoneId === milestone.id)
    const finished = own.length > 0 && own.every((task) => task.status === 'done')
    return !finished && milestone.dueDate > targetDate
  }).length
}
