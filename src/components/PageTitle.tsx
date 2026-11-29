import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import type { ReactNode } from 'react'
import { BORDER, RADIUS, SMALL_TEXT } from '../theme/colors.ts'

const label = {
  display: 'inline-block',
  justifySelf: 'start',
  bgcolor: 'background.paper',
  border: BORDER.card,
}

/** A page or section title on a solid label, so it stays readable over the pattern. */
export function PageTitle({ children, level = 1 }: { children: ReactNode; level?: 1 | 2 }) {
  return (
    <Typography variant={level === 1 ? 'h1' : 'h2'} sx={{ ...label, borderRadius: RADIUS.control, px: 1.75, py: 0.5 }}>
      {children}
    </Typography>
  )
}

/** A smaller label for a group, such as a day in the history. */
export function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <Box
      component="h2"
      sx={{ ...label, m: 0, borderRadius: RADIUS.pill, px: 1.5, py: 0.25, fontSize: SMALL_TEXT, fontWeight: 600 }}
    >
      {children}
    </Box>
  )
}
