// Turns history entries into plain sentences.
import { isMemberId, memberSeed } from '../../shared/members.js'
import { colorOf, isColorKey } from '../../shared/palette.js'
import type { HistoryEntry } from '../../shared/types.js'
import { formatDay } from './dates.ts'

export interface HistoryText {
  /** Follows the person's name. */
  text: string
  /** Extra lines for edits that changed several things. */
  details: string[]
}

const quote = (value: string | null | undefined) => `“${value ?? 'Untitled'}”`

const memberName = (id: string | null) => (isMemberId(id) ? memberSeed(id).shortName : 'nobody')

const colorName = (key: string | null) => (isColorKey(key) ? colorOf(key).label : 'none')

function fieldLine(field: string, from: string | null, to: string | null, today: string): string {
  const date = (value: string | null) => (value ? formatDay(value, today) : 'none')
  switch (field) {
    case 'title':
      return `Title: ${quote(from)} → ${quote(to)}`
    case 'assigneeId':
      return `Responsible: ${memberName(from)} → ${memberName(to)}`
    case 'startDate':
      return `Start: ${date(from)} → ${date(to)}`
    case 'deadline':
      return `Deadline: ${date(from)} → ${date(to)}`
    case 'notes':
      return 'Notes edited'
    case 'link':
      return 'Link changed'
    default:
      return `${field} changed`
  }
}

function taskEdit(entry: HistoryEntry, today: string): HistoryText {
  const title = quote(entry.taskTitle)
  const changes = Object.entries(entry.changes ?? {})
  if (changes.length !== 1) {
    return {
      text: `edited ${title}`,
      details: changes.map(([field, { from, to }]) => fieldLine(field, from, to, today)),
    }
  }
  const [field, { from, to }] = changes[0]
  const date = (value: string | null) => (value ? formatDay(value, today) : 'none')
  const text =
    {
      title: `renamed ${quote(from)} to ${quote(to)}`,
      assigneeId: `reassigned ${title}: ${memberName(from)} → ${memberName(to)}`,
      startDate: `moved the start of ${title}: ${date(from)} → ${date(to)}`,
      deadline: `moved the deadline of ${title}: ${date(from)} → ${date(to)}`,
      notes: `edited the notes of ${title}`,
      link: `changed the link of ${title}`,
    }[field] ?? `edited ${title}`
  return { text, details: [] }
}

export function describeEntry(entry: HistoryEntry, today: string): HistoryText {
  const project = quote(entry.projectName)
  const task = quote(entry.taskTitle)
  const plain = (text: string, details: string[] = []) => ({ text, details })

  switch (entry.action) {
    case 'project.created':
      return plain(`created the project ${project}`)
    case 'project.renamed': {
      const name = entry.changes?.name
      return plain(`renamed the project ${quote(name?.from)} to ${quote(name?.to)}`)
    }
    case 'project.edited':
      return plain(`edited the description of ${project}`)
    case 'project.archived':
      return plain(`archived the project ${project}`)
    case 'project.unarchived':
      return plain(`unarchived the project ${project}`)
    case 'project.deleted':
      return plain(`moved the project ${project} to the trash`)
    case 'project.restored':
      return plain(`restored the project ${project}`)
    case 'project.purged':
      return plain(`permanently deleted the project ${project}`)
    case 'task.created':
      return plain(`added ${task}`)
    case 'task.edited':
      return taskEdit(entry, today)
    case 'task.done':
      return plain(`marked ${task} as done`)
    case 'task.reopened':
      return plain(`reopened ${task}`)
    case 'task.deleted':
      return plain(`moved ${task} to the trash`)
    case 'task.restored':
      return plain(`restored ${task}`)
    case 'task.purged':
      return plain(`permanently deleted ${task}`)
    case 'member.color_changed': {
      const color = entry.changes?.color
      return plain(`changed their color: ${colorName(color?.from ?? null)} → ${colorName(color?.to ?? null)}`)
    }
  }
}
