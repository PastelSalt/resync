import { memberSeed } from './members.js'
import { progressLabel } from './progress.js'
import type { Milestone, Task } from './types.js'

function cell(value: string): string {
  // A leading quote stops spreadsheets from running the cell as a formula.
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value
  return /[",\r\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe
}

export function toCsv(rows: string[][]): string {
  // The leading byte order mark makes Excel read the file as UTF-8.
  return `﻿${rows.map((row) => row.map(cell).join(',')).join('\r\n')}\r\n`
}

export function tasksCsv(tasks: Task[], milestones: Milestone[] = []): string {
  const names = new Map(milestones.map((milestone) => [milestone.id, milestone.name]))
  const titles = new Map(tasks.map((task) => [task.id, task.title]))
  return toCsv([
    ['Title', 'Responsible', 'Start date', 'Deadline', 'Progress', 'Notes', 'Link', 'Milestone', 'Prerequisites'],
    ...tasks.map((task) => [
      task.title,
      task.assigneeIds.map((id) => memberSeed(id).name).join('; '),
      task.startDate,
      task.deadline,
      progressLabel(task.status),
      task.notes,
      task.link,
      names.get(task.milestoneId ?? '') ?? '',
      task.prerequisiteIds.flatMap((id) => titles.get(id) ?? []).join('; '),
    ]),
  ])
}
