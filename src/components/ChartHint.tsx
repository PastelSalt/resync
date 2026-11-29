// One line that says what can be dragged, until it is dismissed.
import MoveIcon from '@mui/icons-material/DragIndicatorRounded'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import { useChartHint } from '../lib/device.ts'
import { COLORS } from '../theme/colors.ts'

/** `milestones` says whether there is anywhere to drag a task to. */
export function ChartHint({ milestones }: { milestones: boolean }) {
  const [shown, dismiss] = useChartHint()
  if (!shown) return null

  return (
    <Box
      role="note"
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        px: 1.5,
        py: 0.5,
        borderTop: `1px solid ${COLORS.line}`,
        bgcolor: COLORS.selected,
        color: COLORS.selectedText,
      }}
    >
      <MoveIcon aria-hidden />
      <Typography variant="body2" sx={{ flex: 1, minWidth: 0 }}>
        {milestones && (
          <>
            Drag <strong>⠿</strong> beside a task to move it to another milestone.{' '}
          </>
        )}
        Drag a bar to change its dates, or empty space to move along.
      </Typography>
      <Button onClick={dismiss}>Got it</Button>
    </Box>
  )
}
