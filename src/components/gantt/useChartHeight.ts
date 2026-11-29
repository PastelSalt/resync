// How tall the chart is on a computer, and keeping its dates in view.
import { useEffect, useLayoutEffect, useState, type RefObject } from 'react'
import { HEADER_HEIGHT } from './sizes.ts'

/** The card's outline and the space under it. */
const BELOW = 28

/**
 * For `window`, the height that reaches the bottom of the screen, so that the page
 * has one scroll. For `content`, every row: the date header then follows the page.
 * Without either, nothing is returned and the chart keeps its usual height.
 */
export function useChartHeight(
  scroller: RefObject<HTMLElement | null>,
  fit: 'window' | 'content' | undefined,
): string | undefined {
  /** How far down the page the chart starts. */
  const [top, setTop] = useState(200)

  useLayoutEffect(() => {
    const element = scroller.current
    if (!element || fit !== 'window') return
    const measure = () => setTop(Math.round(element.getBoundingClientRect().top + window.scrollY))
    measure()
    // Anything above that grows or shrinks moves the chart: a message over the card
    // changes the page, and a line leaving the card changes the card.
    const observer = new ResizeObserver(measure)
    observer.observe(document.body)
    const card = element.closest('.MuiCard-root')
    if (card) observer.observe(card)
    return () => observer.disconnect()
  }, [scroller, fit])

  useEffect(() => {
    const element = scroller.current
    // The date header, which follows the page when the chart itself does not scroll.
    const head = element?.querySelector<HTMLElement>('.gantt-head')
    if (!element || !head || fit !== 'content') return
    const follow = () => {
      const box = element.getBoundingClientRect()
      const by = Math.min(Math.max(-box.top, 0), Math.max(box.height - 2 * HEADER_HEIGHT, 0))
      head.style.transform = by > 0 ? `translateY(${by}px)` : ''
    }
    follow()
    window.addEventListener('scroll', follow, { passive: true })
    window.addEventListener('resize', follow)
    return () => {
      window.removeEventListener('scroll', follow)
      window.removeEventListener('resize', follow)
      head.style.transform = ''
    }
  }, [scroller, fit])

  if (fit === 'content') return 'none'
  return fit === 'window' ? `max(320px, calc(100dvh - ${top + BELOW}px))` : undefined
}
