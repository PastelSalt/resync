/** How the chart's fixed left column is laid out. */
export type GanttLayout =
  /** Phones and tablets: title with the person underneath. */
  | 'phone'
  | 'tablet'
  /** A cramped desktop: the same two lines, with the progress icon if it fits. */
  | 'slim'
  /** Title, progress icon and due date. */
  | 'compact'
  /** Title, progress in words and due date. */
  | 'full'

export type Device = 'phone' | 'tablet' | 'desktop'

/** On desktop the dates always get at least this much room, where it exists. */
export const MIN_TIMELINE = 420
/** The narrowest and widest the slim column gets. */
const SLIM = { min: 150, max: 360 }
/** A slim column this wide also offers the progress menu. */
export const SLIM_WITH_PROGRESS = 240

/** Picks the left column from the room the chart really has, not the window. */
export function chartColumns(device: Device, width: number): { layout: GanttLayout; nameWidth: number } {
  // Wide enough for two lines of a name, while a few days stay in view.
  if (device === 'phone') {
    return { layout: 'phone', nameWidth: Math.max(128, Math.min(156, Math.round(width * 0.42))) }
  }
  if (device === 'tablet') return { layout: 'tablet', nameWidth: 200 }
  const room = width - MIN_TIMELINE
  if (room >= 520) return { layout: 'full', nameWidth: 520 }
  if (room >= 440) return { layout: 'compact', nameWidth: 440 }
  return { layout: 'slim', nameWidth: Math.max(SLIM.min, Math.min(SLIM.max, room)) }
}

/** Layouts whose left column has separate progress and due date columns. */
export const isWide = (layout: GanttLayout) => layout === 'full' || layout === 'compact'

/** Task and milestone rows. Phones give names a second line. */
export const rowHeight = (device: Device) => (device === 'phone' ? 64 : 48)
export const HEADER_HEIGHT = 60
