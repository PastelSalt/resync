import Box from '@mui/material/Box'
import type { ReactNode } from 'react'
import type { Task } from '../../shared/types.js'
import { dueState, dueText, type DueState } from '../lib/status.ts'
import { RADIUS, SMALL_TEXT } from '../theme/colors.ts'
import { STATUS_STYLE } from './statusStyle.ts'

type Flagged = Exclude<DueState, 'open'>

interface BadgeProps {
  color: string
  background: string
  outline: string
  Icon: (typeof STATUS_STYLE)['done']['Icon']
  label: string
}

/** A small square badge with an icon. */
export function IconBadge({ color, background, outline, Icon, label }: BadgeProps) {
  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        flexShrink: 0,
        p: '2px',
        borderRadius: '6px',
        bgcolor: background,
        border: `1.5px solid ${outline}`,
        color,
      }}
    >
      <Icon titleAccess={label} sx={{ fontSize: 14 }} />
    </Box>
  )
}

/** An outlined chip with an icon and words. */
export function StatusChip({ status, children }: { status: Flagged; children: ReactNode }) {
  const { color, background, outline, Icon } = STATUS_STYLE[status]
  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.5,
        px: 1,
        py: '1px',
        borderRadius: RADIUS.pill,
        bgcolor: background,
        border: `1.5px solid ${outline}`,
        color,
        fontSize: SMALL_TEXT,
        fontWeight: 500,
        lineHeight: 1.5,
        whiteSpace: 'nowrap',
      }}
    >
      <Icon aria-hidden sx={{ fontSize: 16 }} />
      {children}
    </Box>
  )
}

/** The warning chip for a task that needs attention. */
export function DueLabel({
  task,
  today,
  archived,
}: {
  task: Pick<Task, 'deadline' | 'status'>
  today: string
  archived: boolean
}) {
  const state = dueState(task, today, archived)
  const text = dueText(task, today, archived)
  if (!text || state === 'open' || state === 'done') return null
  return <StatusChip status={state}>{text}</StatusChip>
}
