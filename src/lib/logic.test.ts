import { describe, expect, it } from 'vitest'
import { tasksCsv } from '../../shared/csv.js'
import type { HistoryEntry, Task } from '../../shared/types.js'
import { isDateString, validateTask } from '../../shared/validate.js'
import { addDays, daysBetween, formatDay } from './dates.ts'
import { barPosition, ganttRange, monthSegments, openingDate, rangeDates, todayOffset } from './gantt.ts'
import { describeEntry } from './history.ts'
import { dueText, sortTasks, summarize, taskStatus } from './status.ts'

const TODAY = '2026-11-29'

const task = (over: Partial<Task> = {}): Task => ({
  id: 't1',
  projectId: 'p1',
  title: 'Wireframes',
  assigneeId: 'kyle',
  startDate: '2026-11-28',
  deadline: '2026-12-02',
  isDone: false,
  notes: '',
  link: '',
  createdAt: '2026-11-01T00:00:00.000Z',
  ...over,
})

describe('dates', () => {
  it('crosses month and year ends', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(daysBetween('2026-11-29', '2026-12-02')).toBe(3)
  })

  it('shows the year only when it differs', () => {
    expect(formatDay('2026-12-03', TODAY)).toBe('Dec 3')
    expect(formatDay('2027-01-03', TODAY)).toBe('Jan 3, 2027')
  })

  it('rejects dates that do not exist', () => {
    expect(isDateString('2026-02-30')).toBe(false)
    expect(isDateString('2028-02-29')).toBe(true)
  })
})

describe('task status', () => {
  it('treats today to two days ahead as due soon', () => {
    expect(taskStatus(task({ deadline: TODAY }), TODAY)).toBe('soon')
    expect(taskStatus(task({ deadline: '2026-12-01' }), TODAY)).toBe('soon')
    expect(taskStatus(task({ deadline: '2026-12-02' }), TODAY)).toBe('open')
  })

  it('is overdue only after the deadline', () => {
    expect(taskStatus(task({ deadline: '2026-11-28' }), TODAY)).toBe('overdue')
  })

  it('puts done first and silences archived projects', () => {
    expect(taskStatus(task({ deadline: '2026-11-01', isDone: true }), TODAY)).toBe('done')
    expect(taskStatus(task({ deadline: '2026-11-01' }), TODAY, true)).toBe('open')
  })

  it('words the warning', () => {
    expect(dueText(task({ deadline: TODAY }), TODAY)).toBe('Due today')
    expect(dueText(task({ deadline: '2026-11-30' }), TODAY)).toBe('Due tomorrow')
    expect(dueText(task({ deadline: '2026-12-01' }), TODAY)).toBe('Due in 2 days')
    expect(dueText(task({ deadline: '2026-12-09' }), TODAY)).toBeNull()
  })

  it('sorts by start then deadline and counts a project', () => {
    const tasks = [
      task({ id: 'b', startDate: '2026-12-01' }),
      task({ id: 'c', deadline: '2026-12-05', assigneeId: 'mark' }),
      task({ id: 'a', deadline: '2026-11-28', isDone: true }),
    ]
    expect(sortTasks(tasks).map((item) => item.id)).toEqual(['a', 'c', 'b'])
    expect(summarize(tasks, TODAY)).toMatchObject({
      total: 3,
      done: 1,
      latestDeadline: '2026-12-05',
      members: ['kyle', 'mark'],
    })
  })
})

describe('gantt math', () => {
  it('pads the range around the tasks', () => {
    const range = ganttRange([task({ deadline: '2027-02-01' })], TODAY, 'day')
    expect(range.start).toBe('2026-11-21')
    expect(rangeDates(range).at(-1)).toBe('2027-02-15')
  })

  it('always includes today', () => {
    const past = ganttRange([task({ startDate: '2026-01-05', deadline: '2026-01-09' })], TODAY, 'day')
    expect(rangeDates(past)).toContain(TODAY)
    const future = ganttRange([task({ startDate: '2027-05-01', deadline: '2027-05-09' })], TODAY, 'day')
    expect(rangeDates(future)).toContain(TODAY)
  })

  it('starts week view on a Monday with whole weeks', () => {
    const range = ganttRange([task()], TODAY, 'week')
    expect(new Date(`${range.start}T00:00:00Z`).getUTCDay()).toBe(1)
    expect(range.days % 7).toBe(0)
  })

  it('places bars and today', () => {
    expect(barPosition(task(), '2026-11-21', 40)).toEqual({ left: 280, width: 200 })
    expect(barPosition(task({ deadline: '2026-11-28' }), '2026-11-28', 40)).toEqual({ left: 0, width: 40 })
    expect(todayOffset('2026-11-28', TODAY, 40)).toBe(60)
  })

  it('opens on today unless all the work is elsewhere', () => {
    expect(openingDate([task()], TODAY)).toBe(TODAY)
    const past = task({ startDate: '2026-10-01', deadline: '2026-10-09' })
    expect(openingDate([past], TODAY)).toBe('2026-10-01')
    const ahead = task({ startDate: '2027-01-10', deadline: '2027-01-12' })
    expect(openingDate([ahead], TODAY)).toBe('2027-01-10')
    expect(openingDate([past, ahead], TODAY)).toBe(TODAY)
  })

  it('groups dates by month', () => {
    expect(monthSegments(['2026-11-30', '2026-12-01', '2026-12-02'])).toEqual([
      { month: '2026-11', length: 1 },
      { month: '2026-12', length: 2 },
    ])
  })
})

describe('input checks', () => {
  const valid = { ...task(), notes: '', link: '' }

  it('refuses a deadline before the start and non-web links', () => {
    expect(validateTask(valid)).toEqual({})
    expect(validateTask({ ...valid, deadline: '2026-11-01' })).toHaveProperty('deadline')
    expect(validateTask({ ...valid, link: 'javascript:alert(1)' })).toHaveProperty('link')
  })
})

describe('csv export', () => {
  it('escapes formulas, quotes and new lines', () => {
    const csv = tasksCsv([task({ title: '=1+1', notes: 'say "hi",\nbye' })])
    expect(csv.startsWith('﻿Title,')).toBe(true)
    expect(csv).toContain("'=1+1")
    expect(csv).toContain('"say ""hi"",\nbye"')
  })
})

describe('history sentences', () => {
  const entry = (over: Partial<HistoryEntry>): HistoryEntry => ({
    id: '1',
    createdAt: '2026-11-29T06:00:00.000Z',
    actorId: 'kyle',
    action: 'task.edited',
    projectId: 'p1',
    projectName: 'Website',
    taskTitle: 'Database',
    changes: null,
    ...over,
  })

  it('shows old and new values', () => {
    const changes = { deadline: { from: '2026-12-04', to: '2026-12-05' } }
    expect(describeEntry(entry({ changes }), TODAY).text).toBe(
      'moved the deadline of “Database”: Dec 4 → Dec 5',
    )
  })

  it('lists several changes without repeating notes text', () => {
    const changes = {
      assigneeId: { from: 'kyle', to: 'mark' },
      notes: { from: null, to: null },
    }
    expect(describeEntry(entry({ changes }), TODAY)).toEqual({
      text: 'edited “Database”',
      details: ['Responsible: Kyle → Mark', 'Notes edited'],
    })
  })

  it('names colors', () => {
    const changes = { color: { from: 'rose', to: 'sage' } }
    expect(describeEntry(entry({ action: 'member.color_changed', changes }), TODAY).text).toBe(
      'changed their color: Rose → Sage',
    )
  })
})
