import { describe, expect, it } from 'vitest'
import { dependsOn, pickPrerequisites, type LinkedTask } from '../../shared/prerequisites.js'
import type { AssignedTask, HistoryEntry } from '../../shared/types.js'
import { describeEntry } from './history.ts'
import { matchesPerson, teamSummary, teamTotals } from './overview.ts'
import { taskPatch } from './patch.ts'
import { bands, barLabel, shortList } from './people.ts'
import { waitingOn } from './status.ts'

const TODAY = '2026-11-29'

const task = (id: string, over: Partial<AssignedTask> = {}): AssignedTask => ({
  id,
  projectId: 'p1',
  projectName: 'Website',
  milestoneId: null,
  milestoneName: null,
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

describe('several people', () => {
  it('are shortened to fit', () => {
    expect(shortList(['Kyle', 'Mark'])).toBe('Kyle, Mark')
    expect(shortList(['Kyle', 'Harry', 'Mark', 'Bruce'])).toBe('Kyle, Harry +2')
    expect(barLabel(['Harry'])).toBe('Harry')
    expect(barLabel(['Harry', 'Mark', 'Bruce'])).toBe('Harry +2')
  })

  it('share a bar in equal bands', () => {
    expect(bands(['red'])).toBe('red')
    expect(bands(['red', 'blue'])).toBe('linear-gradient(to bottom, red 0.00% 50.00%, blue 50.00% 100.00%)')
  })

  it('each find the task, and the totals count it once', () => {
    const tasks = [task('shared', { assigneeIds: ['kyle', 'mark'], deadline: '2026-11-20' })]
    expect(matchesPerson(tasks[0].assigneeIds, 'mark', 'kyle')).toBe(true)
    expect(matchesPerson(tasks[0].assigneeIds, 'me', 'harry')).toBe(false)
    const rows = teamSummary(tasks, TODAY)
    expect(rows.filter((row) => row.overdue === 1).map((row) => row.id)).toEqual(['kyle', 'mark'])
    expect(teamTotals(tasks, TODAY)).toEqual({ open: 1, overdue: 1, blocked: 0 })
  })

  it('are sent only when who they are changed', () => {
    const opened = { assigneeIds: ['kyle', 'mark'], prerequisiteIds: ['a', 'b'], title: 'x' }
    const form = { ...opened, startDate: '', deadline: '', milestoneId: '' }
    expect(taskPatch(form, { ...form, assigneeIds: ['mark', 'kyle'], prerequisiteIds: ['b', 'a'] })).toEqual({})
    expect(taskPatch(form, { ...form, prerequisiteIds: ['a'] })).toEqual({ prerequisiteIds: ['a'] })
  })
})

describe('prerequisites', () => {
  const linked = (id: string, needs: string[] = [], deleted = false): LinkedTask => ({
    id,
    title: id.toUpperCase(),
    deleted,
    needs,
  })
  const tasks = [linked('a'), linked('b', ['a']), linked('c', ['b']), linked('gone', ['a'], true)]

  it('are followed through other tasks', () => {
    expect(dependsOn(tasks, 'c', 'a')).toBe(true)
    expect(dependsOn(tasks, 'a', 'c')).toBe(false)
    // A loop already in the data does not go round for ever.
    expect(dependsOn([linked('x', ['y']), linked('y', ['x'])], 'x', 'z')).toBe(false)
  })

  it('say why a choice is refused', () => {
    expect(pickPrerequisites(tasks, 'a', ['c'])).toEqual({
      error: '“C” already needs this task, so this would make a loop',
    })
    expect(pickPrerequisites(tasks, 'a', ['a'])).toEqual({ error: 'A task cannot need itself' })
    expect(pickPrerequisites(tasks, 'c', ['b', 'gone'])).toEqual({ error: 'Pick tasks from this project' })
    const many = Array.from({ length: 51 }, (_, index) => String(index))
    expect(pickPrerequisites(tasks, null, many)).toEqual({ error: 'Pick 50 tasks or fewer' })
  })

  it('keep links to the trash, and report only what shows', () => {
    const kept = [...tasks, linked('d', ['gone', 'a'])]
    expect(pickPrerequisites(kept, 'd', ['a'])).toEqual({ stored: ['gone', 'a'], change: null })
    expect(pickPrerequisites(kept, 'd', [])).toEqual({ stored: ['gone'], change: { from: 'A', to: null } })
  })

  it('mark tasks that wait for unfinished ones', () => {
    const list = [
      task('first', { status: 'done' }),
      task('second'),
      task('third', { prerequisiteIds: ['first', 'second', 'elsewhere'] }),
      task('finished', { status: 'done', prerequisiteIds: ['second'] }),
    ]
    expect([...waitingOn(list)]).toEqual([['third', ['second']]])
  })

  it('and people read well in history', () => {
    const entry: HistoryEntry = {
      id: '1',
      createdAt: '2026-11-29T00:00:00.000Z',
      actorId: 'kyle',
      action: 'task.edited',
      projectId: 'p1',
      projectName: 'Website',
      taskId: 't1',
      taskTitle: 'Poster',
      announcementTitle: null,
      milestoneName: null,
      changes: { assigneeIds: { from: 'kyle', to: 'kyle,mark' } },
    }
    expect(describeEntry(entry, TODAY).text).toBe('changed who is responsible for “Poster”: Kyle → Kyle, Mark')
    const needs = { prerequisites: { from: null, to: 'Draw; Plan' } }
    expect(describeEntry({ ...entry, changes: needs }, TODAY).text).toBe(
      'changed what “Poster” needs first: none → “Draw”, “Plan”',
    )
  })
})
