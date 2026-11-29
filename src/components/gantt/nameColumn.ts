// Styles of the chart's fixed left column, shared by task and milestone rows.
import { BORDER } from '../../theme/colors.ts'
import { NAME_WIDTH, type GanttLayout } from './sizes.ts'

/** Checkbox, title, progress and due date. */
export const columns = (layout: GanttLayout) =>
  `48px minmax(0, 1fr) ${layout === 'full' ? 148 : 60}px 108px`

export const cellSx = (layout: GanttLayout, background: string) => ({
  position: 'sticky',
  left: 0,
  zIndex: 3,
  width: NAME_WIDTH[layout],
  flexShrink: 0,
  height: '100%',
  bgcolor: background,
  borderRight: BORDER.card,
})

export const ellipsis = { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '100%' }
