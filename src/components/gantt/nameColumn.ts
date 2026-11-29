// Styles of the chart's fixed left column, shared by task and milestone rows.
import { BORDER } from '../../theme/colors.ts'
import type { GanttLayout } from './sizes.ts'

/** Avatar or fold arrow, title, progress and due date. */
export const columns = (layout: GanttLayout) =>
  `48px minmax(0, 1fr) ${layout === 'full' ? 148 : 60}px 108px`

export const cellSx = (nameWidth: number, background: string) => ({
  position: 'sticky',
  left: 0,
  zIndex: 3,
  width: nameWidth,
  flexShrink: 0,
  height: '100%',
  bgcolor: background,
  borderRight: BORDER.card,
  // Screen scaling can leave a hairline at the left edge where bars show through.
  boxShadow: `-3px 0 0 ${background}`,
})

export const ellipsis = { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '100%' }
