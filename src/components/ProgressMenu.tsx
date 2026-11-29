// Shows a task's progress and changes it in one tap.
import ExpandIcon from '@mui/icons-material/ExpandMoreRounded'
import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import { useState } from 'react'
import { PROGRESS, progressLabel, type Progress } from '../../shared/progress.js'
import { RADIUS, SMALL_TEXT } from '../theme/colors.ts'
import { PROGRESS_STYLE } from './progressStyle.ts'

interface ProgressMenuProps {
  value: Progress
  taskTitle: string
  disabled?: boolean
  /** "icon" fits narrow columns; "label" also spells the progress out. */
  variant?: 'label' | 'icon'
  onChange: (next: Progress) => void
}

export function ProgressMenu({ value, taskTitle, disabled, variant = 'label', onChange }: ProgressMenuProps) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const { color, background, outline, Icon } = PROGRESS_STYLE[value]
  const label = progressLabel(value)
  const compact = variant === 'icon'

  return (
    <>
      <ButtonBase
        disabled={disabled}
        title={label}
        aria-label={`Progress of ${taskTitle}: ${label}${disabled ? '' : '. Change'}`}
        aria-haspopup="menu"
        onClick={(event) => setAnchor(event.currentTarget)}
        sx={{
          flexShrink: 0,
          gap: 0.5,
          minHeight: 40,
          minWidth: 40,
          px: compact ? 0 : 1.25,
          borderRadius: compact ? RADIUS.control : RADIUS.pill,
          border: `2px ${disabled ? 'dashed' : 'solid'} ${outline}`,
          bgcolor: background,
          color,
          fontSize: SMALL_TEXT,
          fontWeight: 500,
          whiteSpace: 'nowrap',
        }}
      >
        <Icon aria-hidden sx={{ fontSize: compact ? 20 : 18 }} />
        {!compact && (
          <>
            {label}
            {!disabled && <ExpandIcon aria-hidden sx={{ fontSize: 18 }} />}
          </>
        )}
      </ButtonBase>
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)}>
        {PROGRESS.map((item) => {
          const style = PROGRESS_STYLE[item.key]
          return (
            <MenuItem
              key={item.key}
              selected={item.key === value}
              onClick={() => {
                setAnchor(null)
                if (item.key !== value) onChange(item.key)
              }}
            >
              <ListItemIcon>
                <Box component={style.Icon} sx={{ color: style.color }} />
              </ListItemIcon>
              <ListItemText>{item.label}</ListItemText>
            </MenuItem>
          )
        })}
      </Menu>
    </>
  )
}
