// Going from a task form to the tasks it needs, and back again.

export interface Visit<T> {
  task?: T
  /** The ids of the forms left behind, the latest last. */
  trail?: string[]
}

/** What a task form needs to open other tasks and to return from them. */
export function trailProps<T extends { id: string; title: string }>(
  visit: Visit<T>,
  tasks: readonly T[],
  show: (next: { task: T; trail: string[] }) => void,
) {
  const trail = visit.trail ?? []
  const find = (id: string | undefined) => tasks.find((task) => task.id === id)
  const previous = find(trail.at(-1))
  return {
    onOpenTask: (id: string) => {
      const task = find(id)
      // A new task that was never saved cannot be returned to.
      if (task) show({ task, trail: visit.task ? [...trail, visit.task.id] : trail })
    },
    backTo: previous?.title,
    onBack: previous ? () => show({ task: previous, trail: trail.slice(0, -1) }) : undefined,
  }
}
