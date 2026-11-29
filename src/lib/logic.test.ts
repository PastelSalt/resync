import { describe, expect, it } from 'vitest'
import { tasksCsv } from '../../shared/csv.js'
import type { HistoryEntry, Task } from '../../shared/types.js'
import { isDateString, validateTask } from '../../shared/validate.js'
import { addDays, daysBetween, formatDay, formatRange } from './dates.ts'
import {
  barPosition,
  dragModeAt,
  draggedDates,
  ganttRange,
  monthSegments,
  openingDate,
  rangeDates,
  todayOffset,
} from './gantt.ts'
import { describeEntry } from './history.ts'
import { entryTarget, newEntries, searchTasks, teamSummary, weekAhead } from './overview.ts'
import {
  attentionText,
  dueLine,
  dueState,
  dueText,
  shortDue,
  sortByDeadline,
  splitDone,
  sortTasks,
  summarize,
  targetInfo,
  targetText,
} from './status.ts'
import { shiftedDeadline } from './taskForm.ts'

const TODAY = '2026-11-29'

const task = (over: Partial<Task> = {}): Task => ({
  id: 't1',
  projectId: 'p1',
  milestoneId: null,
  title: 'Wireframes',
  assigneeIds: ['kyle'],
  prerequisiteIds: [],
  startDate: '2026-11-28',
  deadline: '2026-12-02',
  status: 'todo',
  notes: '',
  link: '',
  createdAt: '2026-11-01T00:00:00.000Z',
  updateCount: 0,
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

describe('dragging a bar', () => {
  const range = { start: '2026-11-20', days: 30 }
  const bar = { startDate: '2026-11-28', deadline: '2026-12-02' }

  it('picks the ends for resizing, unless the bar is too narrow', () => {
    expect(dragModeAt(3, 90)).toBe('start')
    expect(dragModeAt(45, 90)).toBe('move')
    expect(dragModeAt(86, 90)).toBe('end')
    expect(dragModeAt(2, 18)).toBe('move')
  })

  it('moves both dates and keeps the length', () => {
    expect(draggedDates(bar, 'move', 3, range)).toEqual({ startDate: '2026-12-01', deadline: '2026-12-05' })
  })

  it('changes one date, never past the other', () => {
    expect(draggedDates(bar, 'start', -2, range)).toEqual({ startDate: '2026-11-26', deadline: '2026-12-02' })
    expect(draggedDates(bar, 'start', 20, range)).toEqual({ startDate: '2026-12-02', deadline: '2026-12-02' })
    expect(draggedDates(bar, 'end', 2, range)).toEqual({ startDate: '2026-11-28', deadline: '2026-12-04' })
    expect(draggedDates(bar, 'end', -20, range)).toEqual({ startDate: '2026-11-28', deadline: '2026-11-28' })
  })

  it('stays inside the chart', () => {
    expect(draggedDates(bar, 'move', -99, range)).toEqual({ startDate: '2026-11-20', deadline: '2026-11-24' })
    expect(draggedDates(bar, 'move', 99, range)).toEqual({ startDate: '2026-12-15', deadline: '2026-12-19' })
    expect(draggedDates(bar, 'end', 99, range).deadline).toBe('2026-12-19')
  })

  it('words a date range', () => {
    expect(formatRange('2026-12-03', '2026-12-08', TODAY)).toBe('Dec 3 to Dec 8')
    expect(formatRange('2026-12-03', '2026-12-03', TODAY)).toBe('Dec 3')
  })

  it('calls a change of both dates a move in history', () => {
    const entry: HistoryEntry = {
      id: '1',
      createdAt: '2026-11-29T00:00:00.000Z',
      actorId: 'kyle',
      action: 'task.edited',
      projectId: 'p1',
      projectName: 'Capstone',
      taskId: 't1',
      taskTitle: 'Wireframes',
      announcementTitle: null,
      milestoneName: null,
      changes: {
        startDate: { from: '2026-11-28', to: '2026-12-01' },
        deadline: { from: '2026-12-02', to: '2026-12-05' },
      },
    }
    expect(describeEntry(entry, TODAY)).toEqual({
      text: 'moved “Wireframes”',
      details: ['Start: Nov 28 → Dec 1', 'Deadline: Dec 2 → Dec 5'],
    })
  })
})

describe('due state', () => {
  it('treats today to two days ahead as due soon', () => {
    expect(dueState(task({ deadline: TODAY }), TODAY)).toBe('soon')
    expect(dueState(task({ deadline: '2026-12-01' }), TODAY)).toBe('soon')
    expect(dueState(task({ deadline: '2026-12-02' }), TODAY)).toBe('open')
  })

  it('is overdue only after the deadline', () => {
    expect(dueState(task({ deadline: '2026-11-28' }), TODAY)).toBe('overdue')
  })

  it('puts done first and silences archived projects', () => {
    expect(dueState(task({ deadline: '2026-11-01', status: 'done' }), TODAY)).toBe('done')
    expect(dueState(task({ deadline: '2026-11-01' }), TODAY, true)).toBe('open')
  })

  it('words the warning', () => {
    expect(dueText(task({ deadline: TODAY }), TODAY)).toBe('Due today')
    expect(dueText(task({ deadline: '2026-11-30' }), TODAY)).toBe('Due tomorrow')
    expect(dueText(task({ deadline: '2026-12-01' }), TODAY)).toBe('Due in 2 days')
    expect(dueText(task({ deadline: '2026-12-09' }), TODAY)).toBeNull()
  })

  it('builds a to-do list by deadline and words how urgent it is', () => {
    const tasks = sortByDeadline([
      task({ id: 'later', deadline: '2026-12-20' }),
      task({ id: 'late', deadline: '2026-11-20' }),
      task({ id: 'today', deadline: TODAY }),
    ])
    expect(tasks.map((item) => item.id)).toEqual(['late', 'today', 'later'])
    expect(tasks.map((item) => dueLine(item, TODAY))).toEqual(['Overdue, Nov 20', 'Due today', 'Due Dec 20'])
    expect(attentionText(tasks, TODAY)).toBe('2 tasks need attention')
    expect(attentionText([tasks[2]], TODAY)).toBe('Nothing urgent')
    expect(attentionText([], TODAY)).toBe('Nothing to do right now')
  })

  it('keeps done tasks away until asked for, unless nothing else is left', () => {
    const tasks = [task({ id: 'done', status: 'done' }), task({ id: 'open' })]
    const ids = (list: Task[]) => list.map((item) => item.id)
    expect(ids(splitDone(tasks, false).visible)).toEqual(['open'])
    expect(ids(splitDone(tasks, true).visible)).toEqual(['open', 'done'])
    expect(ids(splitDone([tasks[0]], false).visible)).toEqual(['done'])
  })

  it('words a due date for a narrow column', () => {
    expect(shortDue(task({ deadline: TODAY }), TODAY)).toBe('Today')
    expect(shortDue(task({ deadline: '2026-12-01' }), TODAY)).toBe('In 2 days')
    expect(shortDue(task({ deadline: '2026-11-20' }), TODAY)).toBe('Nov 20')
  })

  it('sorts by start then deadline and counts a project', () => {
    const tasks = [
      task({ id: 'b', startDate: '2026-12-01' }),
      task({ id: 'c', deadline: '2026-12-05', assigneeIds: ['mark'] }),
      task({ id: 'a', deadline: '2026-11-28', status: 'done' }),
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
    taskId: 't1',
    taskTitle: 'Database',
    announcementTitle: null,
    milestoneName: null,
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

describe('progress and target date', () => {
  it('words progress changes, updates and target dates', () => {
    const entry: HistoryEntry = {
      id: '1',
      createdAt: '2026-11-29T06:00:00.000Z',
      actorId: 'mark',
      action: 'task.status',
      projectId: 'p1',
      projectName: 'Website',
      taskId: 't1',
      taskTitle: 'Database',
      announcementTitle: null,
      milestoneName: null,
      changes: { status: { from: 'todo', to: 'blocked' } },
    }
    expect(describeEntry(entry, TODAY).text).toBe('marked “Database” as blocked')
    expect(describeEntry({ ...entry, changes: { status: { from: 'todo', to: 'review' } } }, TODAY).text).toBe(
      'set “Database” to For review',
    )
    expect(describeEntry({ ...entry, action: 'task.update_added', changes: null }, TODAY).text).toBe(
      'posted an update on “Database”',
    )
    const target = { targetDate: { from: null, to: '2026-12-20' } }
    expect(describeEntry({ ...entry, action: 'project.edited', changes: target }, TODAY).text).toBe(
      'changed the target date of “Website”: none → Dec 20',
    )
  })

  it('counts days to the target and tasks that end after it', () => {
    const tasks = [task({ deadline: '2026-12-10' }), task({ deadline: '2026-12-30', status: 'done' })]
    expect(targetInfo('2026-12-05', tasks, TODAY)).toEqual({ daysLeft: 6, passed: false, lateTasks: 1 })
    expect(targetInfo('2026-11-27', tasks, TODAY)).toMatchObject({ daysLeft: -2, passed: true })
    expect([targetText(0), targetText(1), targetText(-2)]).toEqual(['Due today', '1 day left', '2 days ago'])
  })

  it('keeps a target date inside the chart', () => {
    const range = ganttRange([task()], TODAY, 'day', '2027-03-01')
    expect(rangeDates(range)).toContain('2027-03-01')
  })

  it('moves the deadline only when the start passes it, keeping the length', () => {
    expect(shiftedDeadline('2026-12-01', '2026-12-02', '2026-12-05')).toBeNull()
    expect(shiftedDeadline('2026-12-01', '2026-12-10', '2026-12-05')).toBe('2026-12-14')
    expect(shiftedDeadline('', '2026-12-10', '2026-12-05')).toBe('2026-12-10')
    expect(shiftedDeadline('2026-12-01', '2026-12-10', '')).toBeNull()
  })
})

describe('week ahead', () => {
  it('counts what is due on each of the next seven days', () => {
    const week = weekAhead([{ deadline: TODAY }, { deadline: '2026-12-05' }, { deadline: '2026-12-06' }], TODAY)
    expect(week.map((day) => day.count)).toEqual([1, 0, 0, 0, 0, 0, 1])
    expect(week[6].date).toBe('2026-12-05')
  })
})

describe('team, search and what is new', () => {
  const listed = (over: Partial<Task>) => ({ ...task(over), projectName: 'Website', milestoneName: null })
  const tasks = [
    listed({ id: 'a', assigneeIds: ['mark'], status: 'blocked', deadline: '2026-11-20' }),
    listed({ id: 'b', assigneeIds: ['mark'], status: 'done' }),
    listed({ id: 'c', assigneeIds: ['kyle'], title: 'Write report', notes: 'chapter two', status: 'review' }),
  ]

  it('summarizes each member', () => {
    const mark = teamSummary(tasks, TODAY).find((row) => row.id === 'mark')
    expect(mark).toMatchObject({ open: 1, overdue: 1, blocked: 1 })
    expect(teamSummary(tasks, TODAY)).toHaveLength(6)
  })

  it('searches words, person and progress', () => {
    const ids = (search: Partial<Parameters<typeof searchTasks>[1]>) =>
      searchTasks(tasks, { query: '', person: 'all', progress: 'unfinished', ...search }, 'kyle', TODAY).map(
        (item) => item.id,
      )
    expect(ids({})).toEqual(['a', 'c'])
    expect(ids({ query: 'report CHAPTER' })).toEqual(['c'])
    expect(ids({ person: 'me' })).toEqual(['c'])
    expect(ids({ person: 'mark', progress: 'all' })).toEqual(['a', 'b'])
    expect(ids({ progress: 'done' })).toEqual(['b'])
  })

  it('counts only newer changes by other people, and knows where they lead', () => {
    const entry = (id: string, actorId: 'kyle' | 'mark', action: HistoryEntry['action'] = 'task.done') => ({
      id,
      actorId,
      action,
      createdAt: '2026-11-29T06:00:00.000Z',
      projectId: 'p1',
      projectName: 'Website',
      taskId: 't1',
      taskTitle: 'Database',
      announcementTitle: null,
      milestoneName: null,
      changes: null,
    })
    const entries = [entry('9', 'kyle'), entry('8', 'mark'), entry('3', 'mark')]
    expect(newEntries(entries, 5, 'kyle').map((item) => item.id)).toEqual(['8'])
    expect(entryTarget(entries[0])).toBe('/projects/p1?task=t1')
    expect(entryTarget(entry('1', 'kyle', 'task.deleted'))).toBe('/trash')
    expect(entryTarget(entry('1', 'kyle', 'project.purged'))).toBeNull()
  })
})
