import { describe, expect, it } from 'vitest'
import type { AssignedTask } from '../../shared/types.js'
import { chartColumns, MIN_TIMELINE } from '../components/gantt/sizes.ts'
import { searchTasks, type DueFilter } from './overview.ts'

const TODAY = '2026-11-29'

describe('chart columns', () => {
  it('keeps the phone and tablet columns fixed', () => {
    // Phones give names a little under half, within limits.
    expect(chartColumns('phone', 284)).toEqual({ layout: 'phone', nameWidth: 128 })
    expect(chartColumns('phone', 340)).toEqual({ layout: 'phone', nameWidth: 143 })
    expect(chartColumns('phone', 560)).toEqual({ layout: 'phone', nameWidth: 156 })
    expect(chartColumns('tablet', 700)).toEqual({ layout: 'tablet', nameWidth: 200 })
  })

  it('narrows the desktop column so the dates keep their room', () => {
    expect(chartColumns('desktop', 964).layout).toBe('full')
    expect(chartColumns('desktop', 896).layout).toBe('compact')
    expect(chartColumns('desktop', 772)).toEqual({ layout: 'slim', nameWidth: 352 })
    expect(chartColumns('desktop', 584)).toEqual({ layout: 'slim', nameWidth: 164 })
    // The smallest desktop, 900 px, with the sidebar open.
    expect(chartColumns('desktop', 574)).toEqual({ layout: 'slim', nameWidth: 154 })
    for (const width of [574, 584, 772, 896, 964, 1400]) {
      expect(width - chartColumns('desktop', width).nameWidth).toBeGreaterThanOrEqual(MIN_TIMELINE)
    }
  })

  it('never makes the column too narrow to read', () => {
    expect(chartColumns('desktop', 400).nameWidth).toBe(150)
  })
})

describe('searching by due date', () => {
  const task = (id: string, deadline: string): AssignedTask => ({
    id,
    projectId: 'p1',
    projectName: 'Website',
    milestoneId: null,
    milestoneName: null,
    title: id,
    assigneeIds: ['kyle'],
    prerequisiteIds: [],
    startDate: '2026-11-01',
    deadline,
    status: 'todo',
    notes: '',
    link: '',
    createdAt: '2026-11-01T00:00:00.000Z',
    updateCount: 0,
  })
  const tasks = [task('late', '2026-11-20'), task('soon', '2026-11-30'), task('later', '2026-12-20')]
  const ids = (due: DueFilter) =>
    searchTasks(tasks, { query: '', person: 'all', progress: 'unfinished', due }, 'kyle', TODAY).map(
      (item) => item.id,
    )

  it('shows only overdue or due-soon tasks when asked', () => {
    expect(ids('any')).toEqual(['late', 'soon', 'later'])
    expect(ids('overdue')).toEqual(['late'])
    expect(ids('soon')).toEqual(['soon'])
  })
})
