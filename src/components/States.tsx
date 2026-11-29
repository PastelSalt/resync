import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import Skeleton from '@mui/material/Skeleton'
import Typography from '@mui/material/Typography'
import type { ReactNode } from 'react'
import { errorMessage } from '../../shared/errors.js'
import { BORDER, COLORS, RADIUS } from '../theme/colors.ts'

export function Loading({ rows = 3, height = 96 }: { rows?: number; height?: number }) {
  return (
    <Box role="status" aria-label="Loading" sx={{ display: 'grid', gap: 2 }}>
      {Array.from({ length: rows }, (_, index) => (
        <Skeleton
          key={index}
          variant="rectangular"
          height={height}
          sx={{ borderRadius: RADIUS.card, bgcolor: COLORS.soft, border: BORDER.card }}
        />
      ))}
    </Box>
  )
}

interface EmptyStateProps {
  icon: ReactNode
  title: string
  text?: string
  action?: ReactNode
  /** When this is all the page shows, its title is the page's main heading. */
  main?: boolean
}

export function EmptyState({ icon, title, text, action, main }: EmptyStateProps) {
  return (
    <Card sx={{ display: 'grid', justifyItems: 'center', gap: 1.5, textAlign: 'center', px: 3, py: 6 }}>
      <Box sx={{ color: 'primary.main', '& svg': { fontSize: 48 } }}>{icon}</Box>
      <Typography variant="h3" component={main ? 'h1' : 'h2'}>
        {title}
      </Typography>
      {text && <Typography sx={{ color: 'text.secondary', maxWidth: 420 }}>{text}</Typography>}
      {action}
    </Card>
  )
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  return (
    <Card role="alert" sx={{ display: 'grid', justifyItems: 'center', gap: 2, textAlign: 'center', p: 4 }}>
      <Typography>{errorMessage(error)}</Typography>
      <Button variant="contained" onClick={onRetry}>
        Try again
      </Button>
    </Card>
  )
}
