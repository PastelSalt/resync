import { LIMITS } from './limits.js'
import { isMemberId } from './members.js'
import { isProgress } from './progress.js'

export type FieldErrors = Record<string, string>

const BAD_CHARACTER = 'Remove the unsupported character'

/** Marks the fields holding the null character, which the database cannot store. */
function refuseUnsupported(errors: FieldErrors, values: Record<string, string>) {
  for (const [field, value] of Object.entries(values)) {
    if (value.includes('\u0000')) errors[field] = BAD_CHARACTER
  }
  return errors
}

/** True for a real calendar date written as YYYY-MM-DD. There is no year 0. */
export function isDateString(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000')) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

export function isWebLink(value: string): boolean {
  try {
    const { protocol } = new URL(value)
    return protocol === 'http:' || protocol === 'https:'
  } catch {
    return false
  }
}

/** `targetDate` is optional: null or empty means no target. Anything else must be a date. */
export function validateProject(values: {
  name: string
  description: string
  targetDate?: string | null
}): FieldErrors {
  const errors: FieldErrors = {}
  const name = values.name.trim()
  if (!name) errors.name = 'Enter a project name'
  else if (name.length > LIMITS.projectName) errors.name = `Use ${LIMITS.projectName} characters or fewer`
  if (values.description.trim().length > LIMITS.projectDescription) {
    errors.description = `Use ${LIMITS.projectDescription} characters or fewer`
  }
  if (values.targetDate !== undefined && values.targetDate !== null && !isDateString(values.targetDate)) {
    errors.targetDate = 'Pick a valid date or leave it empty'
  }
  return refuseUnsupported(errors, { name: values.name, description: values.description })
}

export function validateMilestone(values: { name: string; dueDate: string }): FieldErrors {
  const errors: FieldErrors = {}
  const name = values.name.trim()
  if (!name) errors.name = 'Enter a milestone name'
  else if (name.length > LIMITS.milestoneName) errors.name = `Use ${LIMITS.milestoneName} characters or fewer`
  if (!isDateString(values.dueDate)) errors.dueDate = 'Pick a due date'
  return refuseUnsupported(errors, { name: values.name })
}

export function validateTask(values: {
  title: string
  assigneeIds: readonly string[]
  startDate: string
  deadline: string
  status?: string
  notes: string
  link: string
}): FieldErrors {
  const errors: FieldErrors = {}
  const title = values.title.trim()
  if (!title) errors.title = 'Enter a title'
  else if (title.length > LIMITS.taskTitle) errors.title = `Use ${LIMITS.taskTitle} characters or fewer`

  if (values.assigneeIds.length === 0 || !values.assigneeIds.every(isMemberId)) {
    errors.assigneeIds = 'Pick who is responsible'
  }
  if (values.status !== undefined && !isProgress(values.status)) errors.status = 'Pick the progress'

  if (!isDateString(values.startDate)) errors.startDate = 'Pick a start date'
  if (!isDateString(values.deadline)) errors.deadline = 'Pick a deadline'
  else if (isDateString(values.startDate) && values.deadline < values.startDate) {
    errors.deadline = 'The deadline cannot be before the start date'
  }

  if (values.notes.trim().length > LIMITS.notes) errors.notes = `Use ${LIMITS.notes} characters or fewer`

  const link = values.link.trim()
  if (link.length > LIMITS.link) errors.link = 'This link is too long'
  else if (link && !isWebLink(link)) errors.link = 'Start the link with http:// or https://'

  return refuseUnsupported(errors, { title: values.title, notes: values.notes, link: values.link })
}

export function validateAnnouncement(values: { title: string; body: string }): FieldErrors {
  const errors: FieldErrors = {}
  const title = values.title.trim()
  if (!title) errors.title = 'Enter a title'
  else if (title.length > LIMITS.announcementTitle) {
    errors.title = `Use ${LIMITS.announcementTitle} characters or fewer`
  }
  if (values.body.trim().length > LIMITS.announcementBody) {
    errors.body = `Use ${LIMITS.announcementBody} characters or fewer`
  }
  return refuseUnsupported(errors, { title: values.title, body: values.body })
}

export function validateUpdate(body: string): FieldErrors {
  const text = body.trim()
  if (!text) return { body: 'Write an update first' }
  if (text.length > LIMITS.update) return { body: `Use ${LIMITS.update} characters or fewer` }
  return refuseUnsupported({}, { body: text })
}
