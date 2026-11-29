// Moving along the chart by taking hold of an empty part of it with the mouse.
import { useRef, type PointerEvent } from 'react'

/** For the pointer-down of the chart’s scrolling element. */
export function usePan(nameWidth: number) {
  const stop = useRef<() => void>(null)

  return (event: PointerEvent<HTMLElement>) => {
    const element = event.currentTarget
    if (event.pointerType !== 'mouse' || event.button !== 0) return
    // Bars, names and buttons have their own use for the mouse.
    if ((event.target as HTMLElement).closest('button, a, .gantt-name, .row-grip')) return
    const box = element.getBoundingClientRect()
    const x = event.clientX - box.left
    // Not on the name column, nor on the scrollbars.
    if (x < nameWidth || x > element.clientWidth || event.clientY - box.top > element.clientHeight) return

    // Keeps the drag from selecting text.
    event.preventDefault()
    stop.current?.()
    const from = event.clientX
    const scrolled = element.scrollLeft
    const move = (moved: globalThis.PointerEvent) => {
      if (moved.buttons === 0) return end()
      element.scrollLeft = scrolled - (moved.clientX - from)
    }
    const end = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', end)
      window.removeEventListener('pointercancel', end)
      element.style.cursor = ''
    }
    stop.current = end
    element.style.cursor = 'grabbing'
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', end)
    window.addEventListener('pointercancel', end)
  }
}
