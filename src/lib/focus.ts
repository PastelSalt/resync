// Keeps the keyboard's place when a change takes a task's row away.

/** Long enough for the screen to redraw after a change. */
const SETTLE_MS = 300

const FOCUSABLE = ':is(input, button, a[href]):not(:disabled)'

/**
 * Call before a change that may remove a task's row, and call the result once
 * the change is made. If focus was lost, it goes to the same task, else the next
 * row, else the one before, else the top of the page content.
 */
export function rememberPlace(taskId: string) {
  const ids = [...document.querySelectorAll<HTMLElement>('[data-task-row]')].map(
    (row) => row.dataset.taskRow ?? '',
  )
  const at = ids.indexOf(taskId)

  return () => {
    setTimeout(() => {
      if (document.activeElement && document.activeElement !== document.body) return
      const order = at < 0 ? [taskId] : [taskId, ...ids.slice(at + 1), ...ids.slice(0, at).reverse()]
      for (const id of order) {
        const next = document.querySelector<HTMLElement>(`[data-task-row="${CSS.escape(id)}"] ${FOCUSABLE}`)
        if (next) return next.focus()
      }
      document.getElementById('content')?.focus()
    }, SETTLE_MS)
  }
}
