import { describe, expect, it } from 'vitest'
import type { Milestone, Task } from '../../shared/types.js'
import { itemsByDate, monthWeeks, shiftMonth } from './calendar.ts'

describe('the month view', () => {
  it('moves between months and years', () => {
    expect(shiftMonth('2026-12', 1)).toBe('2027-01')
    expect(shiftMonth('2027-01', -1)).toBe('2026-12')
    expect(shiftMonth('2026-11', 14)).toBe('2028-01')
  })

  it('shows whole weeks from Sunday to Saturday', () => {
    const december = monthWeeks('2026-12')
    expect(december).toHaveLength(5)
    expect(december[0][0]).toBe('2026-11-29')
    expect(december.at(-1)!.at(-1)).toBe('2027-01-02')
    // A month that starts on a Sunday and fills four weeks exactly.
    const february = monthWeeks('2026-02')
    expect([february.length, february[0][0], february.at(-1)!.at(-1)]).toEqual([4, '2026-02-01', '2026-02-28'])
    // One that needs six.
    expect(monthWeeks('2026-08')).toHaveLength(6)
  })

  it('puts each thing on the day it is due', () => {
    const task = (id: string, over: Partial<Task> = {}) =>
      ({ id, status: 'todo', startDate: '2026-12-01', deadline: '2026-12-05', createdAt: id, ...over }) as Task
    const milestone = { id: 'm', dueDate: '2026-12-05', createdAt: 'a' } as Milestone
    const dates = itemsByDate(
      [task('done', { status: 'done' }), task('open'), task('other', { deadline: '2026-12-09' })],
      [milestone],
      '2026-12-05',
    )
    expect(dates.get('2026-12-05')!.map((item) => (item.kind === 'task' ? item.task.id : item.kind))).toEqual([
      'target',
      'milestone',
      'open',
      'done',
    ])
    expect(dates.get('2026-12-09')).toHaveLength(1)
    expect(dates.get('2026-12-01')).toBeUndefined()
  })
})
