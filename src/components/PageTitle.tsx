import Typography from '@mui/material/Typography'
import type { ReactNode } from 'react'

/** A small heading for a group, such as a day in the history. */
export function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <Typography variant="body2" component="h2" sx={{ fontWeight: 600, color: 'text.secondary' }}>
      {children}
    </Typography>
  )
}
