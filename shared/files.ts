// The exported files' names and types, the same on sample data and the server.
import type { ExportFile } from './api.js'
import { tasksCsv } from './csv.js'
import type { Milestone, Task } from './types.js'

/** Goes up when the shape of the backup changes. */
const BACKUP_FORMAT = 4

/** Everything in a backup besides the format number. */
interface BackupContent {
  members: unknown[]
  projects: unknown[]
  milestones: unknown[]
  tasks: unknown[]
  /** Which task needs which first: `taskId` and `prerequisiteId`. */
  prerequisites: unknown[]
  updates: unknown[]
  announcements: unknown[]
  history: unknown[]
}

/** `indent` makes the file readable at the cost of size. */
export function backupFile(content: BackupContent, date: string, indent?: number): ExportFile {
  return {
    filename: `resync-backup-${date}.json`,
    mime: 'application/json',
    content: JSON.stringify({ formatVersion: BACKUP_FORMAT, ...content }, null, indent),
  }
}

export function tasksFile(projectName: string, tasks: Task[], milestones: Milestone[], date: string): ExportFile {
  const slug = projectName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  return {
    filename: `resync-${slug || 'project'}-${date}.csv`,
    mime: 'text/csv;charset=utf-8',
    content: tasksCsv(tasks, milestones),
  }
}
