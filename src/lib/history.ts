// Turns history entries into plain sentences.
import { isMemberId, memberSeed } from '../../shared/members.js'
import { colorOf, isColorKey } from '../../shared/palette.js'
import { isProgress, progressLabel } from '../../shared/progress.js'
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

const progressName = (key: string | null) => (isProgress(key) ? progressLabel(key) : 'none')

/** Several people, stored as ids joined by commas. */
const peopleNames = (ids: string | null) => (ids ? ids.split(',').map(memberName).join(', ') : 'nobody')

/** Several titles, stored joined by semicolons. */
const titleNames = (titles: string | null) => (titles ? titles.split('; ').map(quote).join(', ') : 'none')

const dateName = (value: string | null, today: string) => (value ? formatDay(value, today) : 'none')

function fieldLine(field: string, from: string | null, to: string | null, today: string): string {
  switch (field) {
    case 'title':
      return `Title: ${quote(from)} → ${quote(to)}`
    case 'assigneeId':
      return `Responsible: ${memberName(from)} → ${memberName(to)}`
    case 'assigneeIds':
      return `Responsible: ${peopleNames(from)} → ${peopleNames(to)}`
    case 'prerequisites':
      return `Prerequisites: ${titleNames(from)} → ${titleNames(to)}`
    case 'startDate':
      return `Start: ${dateName(from, today)} → ${dateName(to, today)}`
    case 'deadline':
      return `Deadline: ${dateName(from, today)} → ${dateName(to, today)}`
    case 'targetDate':
      return `Target date: ${dateName(from, today)} → ${dateName(to, today)}`
    case 'milestone':
      return `Milestone: ${from ? quote(from) : 'none'} → ${to ? quote(to) : 'none'}`
    case 'name':
      return `Name: ${quote(from)} → ${quote(to)}`
    case 'dueDate':
      return `Due date: ${dateName(from, today)} → ${dateName(to, today)}`
    case 'description':
      return 'Description changed'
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
    // Both dates and nothing else, as when a bar is dragged.
    const moved =
      changes.length === 2 && changes.every(([field]) => field === 'startDate' || field === 'deadline')
    return {
      text: `${moved ? 'moved' : 'edited'} ${title}`,
      details: changes.map(([field, { from, to }]) => fieldLine(field, from, to, today)),
    }
  }
  const [field, { from, to }] = changes[0]
  const dates = `${dateName(from, today)} → ${dateName(to, today)}`
  const text =
    {
      title: `renamed ${quote(from)} to ${quote(to)}`,
      assigneeId: `reassigned ${title}: ${memberName(from)} → ${memberName(to)}`,
      assigneeIds: `changed who is responsible for ${title}: ${peopleNames(from)} → ${peopleNames(to)}`,
      prerequisites: `changed what ${title} needs first: ${titleNames(from)} → ${titleNames(to)}`,
      startDate: `moved the start of ${title}: ${dates}`,
      deadline: `moved the deadline of ${title}: ${dates}`,
      notes: `edited the notes of ${title}`,
      link: `changed the link of ${title}`,
      milestone: to
        ? `moved ${title} to the milestone ${quote(to)}`
        : `took ${title} out of the milestone ${quote(from)}`,
    }[field] ?? `edited ${title}`
  return { text, details: [] }
}

function milestoneEdit(entry: HistoryEntry, today: string): HistoryText {
  const name = quote(entry.milestoneName)
  const changes = Object.entries(entry.changes ?? {})
  if (changes.length !== 1) {
    return {
      text: `edited the milestone ${name}`,
      details: changes.map(([field, { from, to }]) => fieldLine(field, from, to, today)),
    }
  }
  const [field, { from, to }] = changes[0]
  const text =
    field === 'name'
      ? `renamed the milestone ${quote(from)} to ${quote(to)}`
      : `moved the milestone ${name}: ${dateName(from, today)} → ${dateName(to, today)}`
  return { text, details: [] }
}

export function describeEntry(entry: HistoryEntry, today: string): HistoryText {
  const project = quote(entry.projectName)
  const task = quote(entry.taskTitle)
  const news = `the announcement ${quote(entry.announcementTitle)}`
  const goal = `the milestone ${quote(entry.milestoneName)}`
  const plain = (text: string, details: string[] = []) => ({ text, details })

  switch (entry.action) {
    case 'project.created':
      return plain(`created the project ${project}`)
    case 'project.renamed': {
      const name = entry.changes?.name
      return plain(`renamed the project ${quote(name?.from)} to ${quote(name?.to)}`)
    }
    case 'project.edited': {
      const changes = Object.entries(entry.changes ?? {})
      const target = entry.changes?.targetDate
      if (target && changes.length === 1) {
        return plain(
          `changed the target date of ${project}: ${dateName(target.from, today)} → ${dateName(target.to, today)}`,
        )
      }
      if (!target) return plain(`edited the description of ${project}`)
      return plain(
        `edited the project ${project}`,
        changes.map(([field, { from, to }]) => fieldLine(field, from, to, today)),
      )
    }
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
    case 'task.status': {
      const to = entry.changes?.status?.to ?? null
      if (to === 'blocked') return plain(`marked ${task} as blocked`)
      return plain(`set ${task} to ${progressName(to)}`)
    }
    case 'task.done':
      return plain(`marked ${task} as done`)
    case 'task.reopened':
      return plain(`reopened ${task}`)
    case 'task.update_added':
      return plain(`posted an update on ${task}`)
    case 'task.deleted':
      return plain(`moved ${task} to the trash`)
    case 'task.restored':
      return plain(`restored ${task}`)
    case 'task.purged':
      return plain(`permanently deleted ${task}`)
    case 'milestone.created':
      return plain(`added ${goal}`)
    case 'milestone.edited':
      return milestoneEdit(entry, today)
    case 'milestone.deleted':
      return plain(`moved ${goal} to the trash`)
    case 'milestone.restored':
      return plain(`restored ${goal}`)
    case 'milestone.purged':
      return plain(`permanently deleted ${goal}`)
    case 'announcement.posted':
      return plain(`posted ${news}`)
    case 'announcement.edited':
      return plain(`edited ${news}`)
    case 'announcement.archived':
      return plain(`archived ${news}`)
    case 'announcement.unarchived':
      return plain(`unarchived ${news}`)
    case 'announcement.deleted':
      return plain(`moved ${news} to the trash`)
    case 'announcement.restored':
      return plain(`restored ${news}`)
    case 'announcement.purged':
      return plain(`permanently deleted ${news}`)
    case 'member.color_changed': {
      const color = entry.changes?.color
      return plain(`changed their color: ${colorName(color?.from ?? null)} → ${colorName(color?.to ?? null)}`)
    }
  }
}
