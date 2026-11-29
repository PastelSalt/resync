// Dragging a chart bar with the mouse: move it, or pull one end to change one date.
import { useEffect, useRef, useState, type PointerEvent, type RefObject } from 'react'
import type { Task } from '../../../shared/types.js'
import {
  dragModeAt,
  draggedDates,
  sameDates,
  type DragMode,
  type GanttRange,
  type TaskDates,
} from '../../lib/gantt.ts'

/** Pointer movement below this many pixels is a click. */
const CLICK_SLOP = 5
/** This close to a side, the chart scrolls by itself. */
const SCROLL_EDGE = 40
const SCROLL_STEP = 10

/** The pointer's side of a drag, from press to release. */
interface Press {
  pointerId: number
  mode: DragMode
  /** The task's dates when the bar was pressed. */
  origin: TaskDates
  startX: number
  startY: number
  startScroll: number
  x: number
  y: number
  moved: boolean
  cancelled: boolean
}

/** What the bar shows while it is dragged, and until the drop is saved. */
interface DragPreview {
  mode: DragMode
  origin: TaskDates
  dates: TaskDates
  /** Pointer position, for the date label. */
  x: number
  y: number
  dropped: boolean
}

interface BarDragOptions {
  enabled: boolean
  task: Task
  range: GanttRange
  dayWidth: number
  /** The chart's scrolling element and the width of its fixed name column. */
  scroller: RefObject<HTMLElement | null>
  nameWidth: number
  onDrop: (task: Task, dates: TaskDates) => Promise<unknown>
}

export function useBarDrag({ enabled, task, range, dayWidth, scroller, nameWidth, onDrop }: BarDragOptions) {
  const press = useRef<Press | null>(null)
  /** Set for a moment after a drag, so that letting go does not open the task. */
  const dragEnded = useRef(false)
  const [preview, setPreview] = useState<DragPreview | null>(null)
  // A preview counts only while the task still has the dates the drag began with.
  // Saving changes them, and so does someone else's edit, which cancels the drag.
  const shown = enabled && preview && sameDates(preview.origin, task) ? preview : null
  const dragging = shown !== null && !shown.dropped

  function datesAt(current: Press, element: HTMLElement): TaskDates {
    const pixels = current.x - current.startX + element.scrollLeft - current.startScroll
    return draggedDates(current.origin, current.mode, Math.round(pixels / dayWidth), range)
  }

  function follow() {
    const current = press.current
    const element = scroller.current
    if (!current || !element || !current.moved || current.cancelled) return
    const { mode, origin, x, y } = current
    setPreview({ mode, origin, dates: datesAt(current, element), x, y, dropped: false })
  }

  function cancel() {
    if (press.current) press.current.cancelled = true
    setPreview(null)
  }

  // While dragging: Escape cancels, and the chart scrolls near its sides.
  useEffect(() => {
    if (!dragging) return
    let frame = requestAnimationFrame(function tick() {
      const element = scroller.current
      const current = press.current
      if (element && current) {
        const box = element.getBoundingClientRect()
        // Only toward the side the pointer is heading for.
        const right = current.x > current.startX && current.x > box.right - SCROLL_EDGE
        const left = current.x < current.startX && current.x < box.left + nameWidth + SCROLL_EDGE
        if (right || left) {
          const before = element.scrollLeft
          element.scrollLeft += right ? SCROLL_STEP : -SCROLL_STEP
          if (element.scrollLeft !== before) follow()
        }
      }
      frame = requestAnimationFrame(tick)
    })
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      event.stopPropagation()
      cancel()
    }
    window.addEventListener('keydown', onKey, true)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('keydown', onKey, true)
    }
  })

  return {
    preview: shown,
    dragging,
    /** True when the click that follows a drag should be ignored. */
    endedInDrag: () => dragEnded.current,
    handlers: {
      onPointerDown: (event: PointerEvent<HTMLElement>) => {
        const element = scroller.current
        if (!enabled || !element || event.pointerType !== 'mouse' || event.button !== 0) return
        const box = event.currentTarget.getBoundingClientRect()
        press.current = {
          pointerId: event.pointerId,
          mode: dragModeAt(event.clientX - box.left, box.width),
          origin: { startDate: task.startDate, deadline: task.deadline },
          startX: event.clientX,
          startY: event.clientY,
          startScroll: element.scrollLeft,
          x: event.clientX,
          y: event.clientY,
          moved: false,
          cancelled: false,
        }
        event.currentTarget.setPointerCapture(event.pointerId)
      },
      onPointerMove: (event: PointerEvent<HTMLElement>) => {
        const current = press.current
        if (!current || current.pointerId !== event.pointerId) return
        current.x = event.clientX
        current.y = event.clientY
        current.moved ||= Math.hypot(current.x - current.startX, current.y - current.startY) >= CLICK_SLOP
        if (!sameDates(current.origin, task)) cancel()
        else follow()
      },
      onPointerUp: (event: PointerEvent<HTMLElement>) => {
        const current = press.current
        const element = scroller.current
        if (!current || current.pointerId !== event.pointerId) return
        press.current = null
        if (!current.moved) return
        // The click arrives right after this, before the timer runs.
        dragEnded.current = true
        setTimeout(() => (dragEnded.current = false), 0)

        current.x = event.clientX
        const { mode, origin, x, y } = current
        const dates = element && !current.cancelled ? datesAt(current, element) : origin
        if (!enabled || !sameDates(origin, task) || sameDates(origin, dates)) {
          setPreview(null)
          return
        }
        // The bar stays where it was dropped until saving ends.
        const dropped = { mode, origin, dates, x, y, dropped: true }
        setPreview(dropped)
        void onDrop(task, dates).finally(() => setPreview((latest) => (latest === dropped ? null : latest)))
      },
      onPointerCancel: () => {
        press.current = null
        setPreview(null)
      },
      // Fires after a normal release too, when there is no press left.
      onLostPointerCapture: () => {
        if (!press.current) return
        press.current = null
        setPreview(null)
      },
    },
  }
}
