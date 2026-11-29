import Box from '@mui/material/Box'
import { progressLabel, type Progress } from '../../shared/progress.js'
import { SMALL_TEXT } from '../theme/colors.ts'
import { PROGRESS_STYLE } from './progressStyle.ts'

/**
 * Progress in color, shown only once a task is started and not yet done.
 * Phones, and narrow columns, get the icon alone.
 */
export function ProgressTag({ status, iconOnly }: { status: Progress; iconOnly?: boolean }) {
  if (status === 'todo' || status === 'done') return null
  const { Icon, color } = PROGRESS_STYLE[status]
  const label = progressLabel(status)
  return (
    <Box
      component="span"
      title={label}
      sx={{ display: 'inline-flex', flexShrink: 0, alignItems: 'center', gap: 0.5, color, fontSize: SMALL_TEXT, fontWeight: 500 }}
    >
      <Icon titleAccess={label} sx={{ fontSize: 20 }} />
      {!iconOnly && (
        <Box component="span" aria-hidden sx={{ display: { xs: 'none', sm: 'inline' } }}>
          {label}
        </Box>
      )}
    </Box>
  )
}
