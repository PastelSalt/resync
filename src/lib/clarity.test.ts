import { describe, expect, it } from 'vitest'
import type { Milestone, Task } from '../../shared/types.js'
import { chartColumns, MIN_TIMELINE, rowHeight } from '../components/gantt/sizes.ts'
import { deadlines, openingView } from './calendar.ts'
import { daysBetween, weekday } from './dates.ts'
import { ganttRange } from './gantt.ts'
import { linksIn, splitLinks, withoutEmptyLines } from './links.ts'
import { trailProps } from './taskTrail.ts'

describe('web addresses in typed text', () => {
  it('are set apart from the words around them', () => {
    expect(splitLinks('Files: https://example.com/a?b=1&c=2. Done')).toEqual([
      { text: 'Files: ' },
      { text: 'https://example.com/a?b=1&c=2', href: 'https://example.com/a?b=1&c=2' },
      { text: '. Done' },
    ])
    expect(splitLinks('no address here')).toEqual([{ text: 'no address here' }])
  })

  it('leave the sentence its punctuation, and keep their own brackets', () => {
    expect(linksIn('(see https://example.com/page), then “https://example.com/b”!')).toEqual([
      'https://example.com/page',
      'https://example.com/b',
    ])
    expect(linksIn('https://en.wikipedia.org/wiki/Gantt_(chart)')).toEqual([
      'https://en.wikipedia.org/wiki/Gantt_(chart)',
    ])
  })

  it('are only web addresses, listed once', () => {
    expect(linksIn('javascript:alert(1) ftp://x www.example.com')).toEqual([])
    expect(linksIn('https://a.test http://b.test https://a.test')).toEqual(['https://a.test', 'http://b.test'])
  })

  it('show in previews without the empty lines above them', () => {
    expect(withoutEmptyLines('Hello\n\n\nFiles:\n \n- one')).toBe('Hello\nFiles:\n- one')
  })
})

const task = (id: string, deadline: string, over: Partial<Task> = {}) =>
  ({ id, title: id, deadline, startDate: deadline, status: 'todo', createdAt: id, milestoneId: null, ...over }) as Task
const milestone = (id: string, dueDate: string) => ({ id, name: id, dueDate, createdAt: id }) as Milestone

describe('what is due next', () => {
  it('lists unfinished work from the earliest, overdue first', () => {
    const tasks = [
      task('later', '2026-12-09'),
      task('late', '2026-11-20'),
      task('done', '2026-12-01', { status: 'done', milestoneId: 'finished' }),
    ]
    const list = deadlines(tasks, [milestone('open', '2026-12-09'), milestone('finished', '2026-12-02')])
    expect(list.map((item) => (item.kind === 'task' ? item.task.id : item.milestone.id))).toEqual([
      'late',
      'open',
      'later',
    ])
  })

  it('opens the following month late in one, with the next deadline still in view', () => {
    // November 29: December's grid begins on that Sunday, so the 30th shows in it.
    expect(openingView([task('a', '2026-11-30'), task('b', '2026-12-05')], [], '2026-11-29')).toEqual({
      month: '2026-12',
      date: '2026-11-30',
    })
    // A deadline that the following month would not show keeps this month.
    expect(openingView([task('a', '2026-11-26')], [], '2026-11-26').month).toBe('2026-11')
  })

  it('otherwise opens where the work is', () => {
    expect(openingView([task('a', '2026-11-12')], [], '2026-11-10').month).toBe('2026-11')
    expect(openingView([task('a', '2027-03-04')], [], '2026-11-10').month).toBe('2027-03')
    // Only overdue work: its month. Nothing at all: today's.
    expect(openingView([task('a', '2026-09-01')], [], '2026-11-10').month).toBe('2026-09')
    expect(openingView([], [], '2026-11-10')).toEqual({ month: '2026-11', date: '2026-11-10' })
  })
})

describe('going to a prerequisite and back', () => {
  const tasks = [
    { id: 'a', title: 'Plan' },
    { id: 'b', title: 'Draw' },
    { id: 'c', title: 'Build' },
  ]

  it('remembers each step', () => {
    let visit: { task?: (typeof tasks)[number]; trail?: string[] } = { task: tasks[2] }
    const show = (next: typeof visit) => (visit = next)
    trailProps(visit, tasks, show).onOpenTask('b')
    trailProps(visit, tasks, show).onOpenTask('a')
    expect(visit).toEqual({ task: tasks[0], trail: ['c', 'b'] })
    expect(trailProps(visit, tasks, show).backTo).toBe('Draw')
    trailProps(visit, tasks, show).onBack!()
    expect(visit).toEqual({ task: tasks[1], trail: ['c'] })
  })

  it('offers no way back to a task that is gone or was never saved', () => {
    expect(trailProps({ task: tasks[0], trail: ['deleted'] }, tasks, () => {}).onBack).toBeUndefined()
    let visit: object = {}
    trailProps({}, tasks, (next) => (visit = next)).onOpenTask('a')
    expect(visit).toEqual({ task: tasks[0], trail: [] })
  })
})

describe('the chart', () => {
  it('fits a whole project in whole weeks from a Monday', () => {
    const range = ganttRange([task('a', '2027-02-04', { startDate: '2026-11-10' })], '2026-11-29', 'project')
    expect(weekday(range.start)).toBe(1)
    expect(range.days % 7).toBe(0)
    expect(daysBetween(range.start, '2027-02-04')).toBeLessThan(range.days)
    expect(range.days).toBeLessThan(110)
  })

  it('gives phone names taller rows, and keeps room for the dates', () => {
    expect([rowHeight('phone'), rowHeight('desktop')]).toEqual([64, 48])
    expect(284 - chartColumns('phone', 284).nameWidth).toBeGreaterThan(150)
    expect(1000 - chartColumns('desktop', 1000).nameWidth).toBeGreaterThanOrEqual(MIN_TIMELINE)
  })
})
