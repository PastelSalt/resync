/** 'compact' is a narrower desktop, where progress shows as an icon. */
export type GanttLayout = 'phone' | 'tablet' | 'compact' | 'full'

/** Desktop layouts, whose task column has checkboxes, progress and due dates. */
export const isWide = (layout: GanttLayout) => layout === 'full' || layout === 'compact'

export const NAME_WIDTH: Record<GanttLayout, number> = { phone: 120, tablet: 200, compact: 440, full: 520 }
export const ROW_HEIGHT = 56
export const MILESTONE_ROW_HEIGHT = 48
export const HEADER_HEIGHT = 60
