import ChevronIcon from '@mui/icons-material/ChevronRightRounded'
import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Typography from '@mui/material/Typography'
import { Link } from 'react-router'
import type { HistoryEntry } from '../../shared/types.js'
import { formatTime } from '../lib/dates.ts'
import { describeEntry } from '../lib/history.ts'
import { entryTarget } from '../lib/overview.ts'
import { useMemberLookup } from '../lib/queries.ts'
import { COLORS, RADIUS, SMALL_TEXT } from '../theme/colors.ts'
import { clampLines } from './clamp.ts'
import { MemberAvatar } from './Member.tsx'

/** One history entry. It opens its task or project when there is one. */
export function HistoryRow({ entry, today, isNew }: { entry: HistoryEntry; today: string; isNew?: boolean }) {
  const member = useMemberLookup()(entry.actorId)
  const { text, details } = describeEntry(entry, today)
  const isTask = entry.action.startsWith('task.')
  const target = entryTarget(entry)

  const content = (
    <>
      <MemberAvatar id={entry.actorId} />
      <Box component="span" sx={{ flex: 1, minWidth: 0, display: 'block' }}>
        <Typography component="span" sx={{ ...clampLines(3), overflowWrap: 'anywhere' }}>
          <Box component="strong" sx={{ fontWeight: 600 }}>
            {member.shortName}
          </Box>{' '}
          {text}
        </Typography>
        {details.map((line) => (
          <Typography
            key={line}
            variant="body2"
            component="span"
            sx={{ ...clampLines(2), color: 'text.secondary', overflowWrap: 'anywhere' }}
          >
            {line}
          </Typography>
        ))}
        <Typography
          variant="caption"
          component="span"
          sx={{ ...clampLines(2), color: 'text.secondary', mt: 0.25, overflowWrap: 'anywhere' }}
        >
          {formatTime(entry.createdAt)}
          {isTask && entry.projectName && ` · ${entry.projectName}`}
        </Typography>
      </Box>
      {isNew && (
        <Box
          component="span"
          sx={{
            px: 1,
            borderRadius: RADIUS.pill,
            bgcolor: COLORS.primary,
            color: COLORS.onPrimary,
            fontSize: SMALL_TEXT,
            fontWeight: 600,
          }}
        >
          New
        </Box>
      )}
      {target && <ChevronIcon aria-hidden sx={{ color: 'primary.main' }} />}
    </>
  )

  const layout = { display: 'flex', alignItems: 'center', gap: 1.5, width: '100%', px: 2, py: 1.5 }

  return (
    <Box
      component="li"
      sx={{
        position: 'relative',
        '& + &': { borderTop: `1px solid ${COLORS.line}` },
        // A line behind the pictures joins the day's changes into a timeline.
        '&::after': {
          content: '""',
          position: 'absolute',
          left: 31,
          top: 0,
          bottom: 0,
          width: 2,
          bgcolor: COLORS.cardOutline,
          pointerEvents: 'none',
        },
        '&:first-of-type::after': { top: '50%' },
        '&:last-of-type::after': { bottom: '50%' },
        '&:only-of-type::after': { display: 'none' },
        '& .MuiAvatar-root': { position: 'relative', zIndex: 1, outline: `3px solid ${COLORS.surface}` },
      }}
    >
      {target ? (
        <ButtonBase
          component={Link}
          to={target}
          sx={{ ...layout, textAlign: 'left', '&:hover': { bgcolor: COLORS.soft }, '&.Mui-focusVisible': { outlineOffset: -3 } }}
        >
          {content}
        </ButtonBase>
      ) : (
        <Box sx={layout}>{content}</Box>
      )}
    </Box>
  )
}
