// A task's progress as a dropdown, to change it without opening the task.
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

interface StatusMenuProps {
  /** The task's title, for the spoken label. */
  title: string
  status: Progress
  /** Shows the progress without offering to change it. */
  disabled?: boolean
  /** Only the icon, where the words do not fit. */
  compact?: boolean
  onChange: (status: Progress) => void
}

export function StatusMenu({ title, status, disabled, compact, onChange }: StatusMenuProps) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const { Icon, color, background, outline } = PROGRESS_STYLE[status]
  const label = progressLabel(status)

  return (
    <>
      <ButtonBase
        disabled={disabled}
        aria-haspopup="menu"
        aria-expanded={Boolean(anchor)}
        aria-label={disabled ? `${title}: ${label}` : `Progress of ${title}: ${label}. Change`}
        title={label}
        onClick={(event) => setAnchor(event.currentTarget)}
        sx={{
          flexShrink: 0,
          minWidth: 44,
          height: 44,
          borderRadius: RADIUS.pill,
          '&:hover > span': { filter: 'brightness(0.96)' },
        }}
      >
        <Box
          component="span"
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.5,
            height: 34,
            pl: compact ? 0.75 : 1,
            pr: disabled ? (compact ? 0.75 : 1) : 0.25,
            borderRadius: RADIUS.pill,
            border: `1.5px solid ${outline}`,
            bgcolor: background,
            color,
            fontSize: SMALL_TEXT,
            fontWeight: 600,
            whiteSpace: 'nowrap',
          }}
        >
          <Icon aria-hidden sx={{ fontSize: 18 }} />
          {!compact && label}
          {!disabled && <ExpandIcon aria-hidden sx={{ fontSize: 20 }} />}
        </Box>
      </ButtonBase>

      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)}>
        {PROGRESS.map((item) => {
          const style = PROGRESS_STYLE[item.key]
          return (
            <MenuItem
              key={item.key}
              role="menuitemradio"
              aria-checked={item.key === status}
              selected={item.key === status}
              onClick={() => {
                setAnchor(null)
                if (item.key !== status) onChange(item.key)
              }}
            >
              <ListItemIcon>
                <style.Icon sx={{ color: style.color }} />
              </ListItemIcon>
              <ListItemText>{item.label}</ListItemText>
            </MenuItem>
          )
        })}
      </Menu>
    </>
  )
}
