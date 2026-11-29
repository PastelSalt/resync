// Shortening long text, and finding out whether any of it is hidden.
import { useLayoutEffect, useState } from 'react'

/** Cuts text off after a number of lines. */
export const clampLines = (lines: number) =>
  ({
    display: '-webkit-box',
    WebkitLineClamp: lines,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
  }) as const

/** Keeps text on one line, ending in "…" when it does not fit. */
export const oneLine = {
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  maxWidth: '100%',
  minWidth: 0,
} as const

/** A button that reads like a link, for opening and closing long text. */
export const quietButton = {
  px: 0,
  border: 0,
  backgroundColor: 'transparent',
  textDecoration: 'underline',
  textUnderlineOffset: 3,
  '&:hover': { border: 0, backgroundColor: 'transparent', textDecorationThickness: 2 },
} as const

/** Attach the ref to shortened text; `clipped` is true while some of it is hidden. */
export function useClipped(text: string) {
  const [node, setNode] = useState<HTMLElement | null>(null)
  const [clipped, setClipped] = useState(false)

  useLayoutEffect(() => {
    if (!node) return
    // The observer also reports once as soon as it starts watching.
    const observer = new ResizeObserver(() => setClipped(node.scrollHeight > node.clientHeight + 1))
    observer.observe(node)
    return () => observer.disconnect()
  }, [node, text])

  return [setNode, clipped] as const
}
