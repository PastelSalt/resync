// What the chart's colors and small pictures mean.
import MoveIcon from '@mui/icons-material/DragIndicatorRounded'
import HelpIcon from '@mui/icons-material/HelpOutlineRounded'
import UpdatesIcon from '@mui/icons-material/ChatBubbleOutlineRounded'
import FlagIcon from '@mui/icons-material/FlagRounded'
import WaitingIcon from '@mui/icons-material/HourglassEmptyRounded'
import NotesIcon from '@mui/icons-material/NotesRounded'
import LinkIcon from '@mui/icons-material/OpenInNewRounded'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Popover from '@mui/material/Popover'
import Typography from '@mui/material/Typography'
import { useState, type ReactNode } from 'react'
import { PROGRESS } from '../../shared/progress.js'
import { PALETTE } from '../../shared/palette.js'
import { bands } from '../lib/people.ts'
import { BORDER, COLORS, RADIUS, SMALL_TEXT } from '../theme/colors.ts'
import { PROGRESS_STYLE } from './progressStyle.ts'

const bar = (look: object) => (
  <Box sx={{ width: 36, height: 18, borderRadius: RADIUS.bar, border: `1.5px solid ${PALETTE[1].edge}`, bgcolor: PALETTE[1].hex, ...look }} />
)

const icon = (picture: ReactNode) => <Box sx={{ display: 'flex', color: 'text.secondary' }}>{picture}</Box>

const line = (look: object) => <Box sx={{ height: 20, ...look }} />

const diamond = (
  <Box sx={{ width: 14, height: 14, transform: 'rotate(45deg)', borderRadius: '3px', border: `2px solid ${COLORS.primary}`, bgcolor: COLORS.surface }} />
)

const ENTRIES: [ReactNode, string][] = [
  [bar({}), 'A task, from its start to its deadline, in its person’s color'],
  [bar({ border: `1.5px solid ${COLORS.textSecondary}`, background: bands([PALETTE[0].hex, PALETTE[5].hex]) }), 'Several people share it'],
  [bar({ border: `2px solid ${COLORS.overdueOutline}` }), 'Overdue'],
  [bar({ border: `2px solid ${COLORS.soonOutline}` }), 'Due within two days'],
  [line({ borderLeft: `2px solid ${COLORS.primary}` }), 'Today'],
  [line({ borderLeft: `3px dashed ${COLORS.overdueOutline}` }), 'The project’s target date'],
  [diamond, 'A milestone’s due date; “2 of 4” counts its done tasks'],
  [icon(<FlagIcon fontSize="small" />), 'Milestone'],
  ...PROGRESS.map(({ key, label }): [ReactNode, string] => {
    const { Icon, color } = PROGRESS_STYLE[key]
    return [<Icon key={key} sx={{ color }} />, `Progress: ${label}`]
  }),
  [icon(<WaitingIcon fontSize="small" />), 'Waiting: how many tasks must be finished first'],
  [<Box key="more" sx={{ fontWeight: 600 }}>+2</Box>, 'Two more people are responsible'],
  [icon(<NotesIcon fontSize="small" />), 'Has notes'],
  [icon(<UpdatesIcon fontSize="small" />), 'Number of updates'],
  [icon(<LinkIcon fontSize="small" />), 'Opens the task’s link'],
  [icon(<MoveIcon fontSize="small" />), 'On a computer, drag to another milestone'],
]

export function KeyButton({ compact }: { compact?: boolean }) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const open = (element: HTMLElement) => setAnchor(element)

  return (
    <>
      {compact ? (
        <IconButton aria-label="Key to the symbols" title="Key to the symbols" onClick={(event) => open(event.currentTarget)}>
          <HelpIcon />
        </IconButton>
      ) : (
        <Button startIcon={<HelpIcon />} onClick={(event) => open(event.currentTarget)}>
          Key
        </Button>
      )}
      <Popover
        open={Boolean(anchor)}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          paper: {
            role: 'dialog',
            'aria-label': 'Key to the symbols',
            sx: { width: 320, maxWidth: 'calc(100vw - 32px)', p: 2, border: BORDER.card, borderRadius: RADIUS.control, boxShadow: 'none' },
          },
        }}
      >
        <Typography variant="h3" component="h2" sx={{ pb: 1 }}>
          Key
        </Typography>
        <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none', display: 'grid', gap: 1 }}>
          {ENTRIES.map(([picture, text]) => (
            <Box component="li" key={text} sx={{ display: 'grid', gridTemplateColumns: '40px minmax(0, 1fr)', alignItems: 'center', gap: 1.5 }}>
              <Box aria-hidden sx={{ display: 'grid', placeItems: 'center' }}>
                {picture}
              </Box>
              <Box component="span" sx={{ fontSize: SMALL_TEXT }}>
                {text}
              </Box>
            </Box>
          ))}
        </Box>
      </Popover>
    </>
  )
}
