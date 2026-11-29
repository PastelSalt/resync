// Dragging a task by its grip onto a milestone, with the mouse.
import { useEffect, useRef, useState, type PointerEvent, type RefObject } from 'react'
import type { Task } from '../../../shared/types.js'
import { HEADER_HEIGHT } from './sizes.ts'

/** Pointer movement below this many pixels is not a drag. */
const CLICK_SLOP = 5
/** This close to the top or bottom, the rows scroll by themselves. */
const SCROLL_EDGE = 48
const SCROLL_STEP = 10

interface Press {
  task: Task
  pointerId: number
  startX: number
  startY: number
  x: number
  y: number
  moved: boolean
}

export interface RowDrag {
  task: Task
  /** Pointer position, for the label that follows it. */
  x: number
  y: number
  /** The group under the pointer, or null when it is over none. */
  target: string | null
}

/**
 * Rows name their group in `data-group`. `onDrop` is called with the group the
 * task was let go on; letting go anywhere else, or pressing Escape, cancels.
 */
export function useRowDrag(scroller: RefObject<HTMLElement | null>, onDrop: (task: Task, group: string) => void) {
  const press = useRef<Press | null>(null)
  const [pressed, setPressed] = useState(false)
  const [drag, setDrag] = useState<RowDrag | null>(null)

  useEffect(() => {
    if (!pressed) return

    const groupAt = (x: number, y: number) => {
      const row = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-group]')
      return row && scroller.current?.contains(row) ? (row.dataset.group ?? null) : null
    }
    const follow = () => {
      const current = press.current
      if (!current?.moved) return
      const { task, x, y } = current
      const target = groupAt(x, y)
      setDrag((before) =>
        before && before.x === x && before.y === y && before.target === target ? before : { task, x, y, target },
      )
    }
    const end = () => {
      press.current = null
      setPressed(false)
      setDrag(null)
    }

    const onMove = (event: globalThis.PointerEvent) => {
      const current = press.current
      if (!current || current.pointerId !== event.pointerId) return
      // The button was let go somewhere that did not tell us.
      if (event.buttons === 0) return end()
      current.x = event.clientX
      current.y = event.clientY
      current.moved ||= Math.hypot(current.x - current.startX, current.y - current.startY) >= CLICK_SLOP
      follow()
    }
    const onUp = (event: globalThis.PointerEvent) => {
      const current = press.current
      if (!current || current.pointerId !== event.pointerId) return
      const target = current.moved ? groupAt(event.clientX, event.clientY) : null
      end()
      if (target) onDrop(current.task, target)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      event.stopPropagation()
      end()
    }

    // The chart scrolls near its top and bottom; when it cannot, the page does.
    let frame = requestAnimationFrame(function tick() {
      const current = press.current
      const element = scroller.current
      if (current?.moved && element) {
        const box = element.getBoundingClientRect()
        const top = Math.max(box.top + HEADER_HEIGHT, 0)
        const bottom = Math.min(box.bottom, window.innerHeight)
        // Only toward the side the pointer is heading for.
        const up = current.y < current.startY && current.y < top + SCROLL_EDGE
        const down = current.y > current.startY && current.y > bottom - SCROLL_EDGE
        if (up || down) {
          const step = down ? SCROLL_STEP : -SCROLL_STEP
          const before = element.scrollTop
          element.scrollTop += step
          if (element.scrollTop === before) window.scrollBy(0, step)
          follow()
        }
      }
      frame = requestAnimationFrame(tick)
    })

    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', end)
    window.addEventListener('blur', end)
    window.addEventListener('keydown', onKey, true)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', end)
      window.removeEventListener('blur', end)
      window.removeEventListener('keydown', onKey, true)
    }
  })

  return {
    drag,
    start: (task: Task, event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return
      // Keeps the drag from selecting text.
      event.preventDefault()
      const { pointerId, clientX: x, clientY: y } = event
      press.current = { task, pointerId, startX: x, startY: y, x, y, moved: false }
      setPressed(true)
    },
  }
}
