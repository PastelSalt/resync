import { describe, expect, it } from 'vitest'
import type { Milestone, Task } from '../../shared/types.js'
import { describeEntry } from './history.ts'
import {
  groupByMilestone,
  groupKey,
  milestonesPastTarget,
  milestoneState,
  nextMilestone,
  NO_MILESTONE,
  tasksPastMilestone,
  withDropTargets,
  type Folds,
} from './milestones.ts'
import { moveQuestion } from './questions.ts'

const TODAY = '2026-11-29'

const milestone = (id: string, dueDate: string): Milestone => ({
  id,
  projectId: 'p1',
  name: id,
  dueDate,
  createdAt: '2026-11-01T00:00:00.000Z',
})

const task = (id: string, over: Partial<Task> = {}): Task => ({
  id,
  projectId: 'p1',
  milestoneId: null,
  title: id,
  assigneeIds: ['kyle'],
  prerequisiteIds: [],
  startDate: '2026-11-20',
  deadline: '2026-12-02',
  status: 'todo',
  notes: '',
  link: '',
  createdAt: '2026-11-01T00:00:00.000Z',
  updateCount: 0,
  ...over,
})

const milestones = [
  milestone('build', '2026-12-05'),
  milestone('plan', '2026-11-25'),
  milestone('empty', '2026-12-20'),
]
const tasks = [
  task('a', { milestoneId: 'plan', status: 'done', startDate: '2026-11-18' }),
  task('b', { milestoneId: 'build', status: 'done' }),
  task('c', { milestoneId: 'build', assigneeIds: ['mark'], deadline: '2026-12-08' }),
  task('d'),
]

function group(options: { showDone?: boolean; folds?: Folds; only?: string } = {}) {
  const { showDone = false, folds = {}, only } = options
  return groupByMilestone({
    milestones,
    tasks,
    filter: only ? (item) => item.assigneeIds.includes(only as never) : null,
    showDone,
    folds,
    today: TODAY,
    archived: false,
  })
}

const outline = (result: ReturnType<typeof group>) =>
  result.groups.map((item) => [item.key, item.folded, item.tasks.map((row) => row.id)])

describe('milestones', () => {
  it('orders by due date, folds finished ones and puts loose tasks last', () => {
    expect(outline(group())).toEqual([
      ['plan', true, ['a']],
      ['build', false, ['c']],
      ['empty', false, []],
      [NO_MILESTONE, false, ['d']],
    ])
    // Only the done task in an unfinished milestone is behind the button.
    expect(group().hideable).toBe(1)
  })

  it('shows done tasks when asked and remembers manual folding', () => {
    const result = group({ showDone: true, folds: { plan: false, build: true } })
    expect(outline(result)).toEqual([
      ['plan', false, ['a']],
      ['build', true, ['c', 'b']],
      ['empty', false, []],
      [NO_MILESTONE, false, ['d']],
    ])
  })

  it('keeps only groups with that person, with whole counts', () => {
    const result = group({ only: 'mark' })
    expect(result.groups.map((item) => [item.key, item.done, item.total])).toEqual([['build', 1, 2]])
    expect(result.groups[0].start).toBe('2026-11-20')
  })

  it('works out the state from the tasks and due date', () => {
    const goal = milestone('goal', '2026-11-28')
    expect(milestoneState(goal, [task('x', { status: 'done' })], TODAY)).toBe('done')
    expect(milestoneState(goal, [], TODAY)).toBe('overdue')
    expect(milestoneState(milestone('goal', '2026-12-01'), [task('x')], TODAY)).toBe('soon')
    expect(milestoneState(goal, [task('x')], TODAY, true)).toBe('open')
  })

  it('finds the next one and the dates that run late', () => {
    expect(nextMilestone(milestones, tasks, TODAY)?.id).toBe('build')
    expect(tasksPastMilestone(milestones, tasks)).toBe(1)
    expect(milestonesPastTarget(milestones, tasks, '2026-12-10')).toBe(1)
  })

  it('offers "No milestone" while a task is dragged, even when nothing is there', () => {
    const only = group({ only: 'mark' }).groups
    expect(withDropTargets(only).map((item) => item.key)).toEqual(['build', NO_MILESTONE])
    expect(withDropTargets(only).at(-1)).toMatchObject({ milestone: null, folded: false, tasks: [] })
    // Already listed: nothing is added.
    const all = group().groups
    expect(withDropTargets(all)).toBe(all)
    expect(tasks.map(groupKey)).toEqual(['plan', 'build', 'build', NO_MILESTONE])
  })

  it('asks before moving a task, and says when it ends too late', () => {
    expect(moveQuestion('Poster', 'Plan', 'Build', false).details).toEqual(['Milestone: Plan → Build'])
    expect(moveQuestion('Poster', 'Build', null, false).details).toEqual(['Milestone: Build → none'])
    expect(moveQuestion('Poster', null, 'Build', true).details).toHaveLength(2)
  })

  it('words milestone history', () => {
    const entry = {
      id: '1',
      createdAt: '2026-11-29T00:00:00.000Z',
      actorId: 'kyle' as const,
      projectId: 'p1',
      projectName: 'Capstone',
      taskId: null,
      taskTitle: null,
      announcementTitle: null,
      milestoneName: 'Build',
    }
    const moved = { dueDate: { from: '2026-12-01', to: '2026-12-05' } }
    expect(describeEntry({ ...entry, action: 'milestone.edited', changes: moved }, TODAY).text).toBe(
      'moved the milestone “Build”: Dec 1 → Dec 5',
    )
    const taskMove = {
      ...entry,
      action: 'task.edited' as const,
      taskId: 't1',
      taskTitle: 'Poster',
      milestoneName: null,
      changes: { milestone: { from: null, to: 'Build' } },
    }
    expect(describeEntry(taskMove, TODAY).text).toBe('moved “Poster” to the milestone “Build”')
  })
})
