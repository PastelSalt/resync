// A form sends only what was changed in it. Fields left alone keep whatever a
// teammate may have saved since the form was opened.
import { sameList } from '../../shared/changes.js'

/** Whether a field is as it was. Lists are compared by what is in them. */
export const sameValue = (a: unknown, b: unknown) =>
  Array.isArray(a) && Array.isArray(b) ? sameList(a, b) : a === b

/** The fields of `now` that differ from what the form `opened` with. */
export function changedFields<Fields extends object>(opened: Fields, now: Fields): Partial<Fields> {
  const patch: Partial<Fields> = {}
  for (const key of Object.keys(now) as (keyof Fields)[]) {
    if (!sameValue(now[key], opened[key])) patch[key] = now[key]
  }
  return patch
}

interface TaskFields {
  startDate: string
  deadline: string
  /** '' for none. */
  milestoneId: string
}

/**
 * What a task form sends. The two dates go together, as each only makes sense
 * beside the other, and the milestone is sent as null when it was cleared.
 */
export function taskPatch<Fields extends TaskFields>(opened: Fields, now: Fields) {
  const { milestoneId, ...changed } = changedFields(opened, now)
  const moved = changed.startDate !== undefined || changed.deadline !== undefined
  return {
    ...changed,
    ...(moved && { startDate: now.startDate, deadline: now.deadline }),
    ...(milestoneId !== undefined && { milestoneId: milestoneId || null }),
  }
}
