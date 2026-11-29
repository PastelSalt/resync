// The first thing on Home: what the whole group should know.
import CampaignIcon from '@mui/icons-material/CampaignRounded'
import ExpandIcon from '@mui/icons-material/ExpandMoreRounded'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import ButtonBase from '@mui/material/ButtonBase'
import Card from '@mui/material/Card'
import Collapse from '@mui/material/Collapse'
import Typography from '@mui/material/Typography'
import { useState } from 'react'
import { Link } from 'react-router'
import type { Announcement } from '../../shared/types.js'
import { useAnnouncements } from '../lib/queries.ts'
import { useIsPhone } from '../lib/screen.ts'
import { BORDER, COLORS } from '../theme/colors.ts'
import { AnnouncementList } from './AnnouncementList.tsx'
import { oneLine } from './clamp.ts'
import { ErrorState } from './States.tsx'

/** How many show before "Show all". */
const SHORT_LIST = 3

/** Phones show the newest announcement as one line, so the to-do list stays near the top. */
function PhoneAnnouncements({ latest, onAnnounce }: { latest?: Announcement; onAnnounce: () => void }) {
  const [open, setOpen] = useState(false)
  const announce = (
    <Button startIcon={<CampaignIcon />} onClick={onAnnounce}>
      Announce
    </Button>
  )

  return (
    <Card component="section" aria-label="Announcements" sx={{ overflow: 'hidden', borderColor: COLORS.primary }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, pr: 1, bgcolor: COLORS.selected, color: COLORS.selectedText }}>
        {latest ? (
          <>
            <ButtonBase
              aria-expanded={open}
              onClick={() => setOpen(!open)}
              sx={{
                flex: 1,
                minWidth: 0,
                minHeight: 56,
                gap: 1,
                pl: 1.5,
                justifyContent: 'flex-start',
                textAlign: 'left',
                fontWeight: 600,
                '&.Mui-focusVisible': { outlineOffset: -3 },
              }}
            >
              <CampaignIcon aria-hidden />
              <Box component="span" sx={{ ...oneLine, flex: 1 }}>
                {open ? 'Latest announcement' : latest.title}
              </Box>
              <ExpandIcon aria-hidden sx={{ transform: open ? 'rotate(180deg)' : 'none' }} />
            </ButtonBase>
            <Button component={Link} to="/announcements" sx={{ bgcolor: COLORS.surface, flexShrink: 0 }}>
              See all
            </Button>
          </>
        ) : (
          <>
            <Box sx={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 1, pl: 1.5, minHeight: 56 }}>
              <CampaignIcon aria-hidden />
              <Typography variant="body2" noWrap sx={{ fontWeight: 600 }}>
                No announcements
              </Typography>
            </Box>
            {/* The line already has the icon, and there is no room for two. */}
            <Button onClick={onAnnounce} sx={{ bgcolor: COLORS.surface, flexShrink: 0 }}>
              Announce
            </Button>
          </>
        )}
      </Box>
      {latest && (
        <Collapse in={open} unmountOnExit>
          <Box sx={{ borderTop: `2px solid ${COLORS.primary}` }}>
            <AnnouncementList announcements={[latest]} />
            <Box sx={{ p: 1.5, borderTop: BORDER.card }}>{announce}</Box>
          </Box>
        </Collapse>
      )}
    </Card>
  )
}

export function HomeAnnouncements({ onAnnounce }: { onAnnounce: () => void }) {
  const query = useAnnouncements('active')
  const phone = useIsPhone()
  const [showAll, setShowAll] = useState(false)

  if (query.isError) return <ErrorState error={query.error} onRetry={() => void query.refetch()} />
  if (phone && query.data) return <PhoneAnnouncements latest={query.data[0]} onAnnounce={onAnnounce} />
  // With nothing to announce, Home shows only the Announce button.
  if (!query.data || query.data.length === 0) return null

  const shown = showAll ? query.data : query.data.slice(0, SHORT_LIST)

  return (
    <Card component="section" aria-label="Announcements" sx={{ overflow: 'hidden', borderColor: COLORS.primary }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          px: 2,
          py: 1,
          bgcolor: COLORS.selected,
          color: COLORS.selectedText,
          borderBottom: `2px solid ${COLORS.primary}`,
        }}
      >
        <CampaignIcon aria-hidden sx={{ fontSize: 28 }} />
        <Typography variant="h3" component="h2" sx={{ flex: 1 }}>
          Announcements
        </Typography>
        <Button component={Link} to="/announcements" sx={{ bgcolor: COLORS.surface }}>
          See all
        </Button>
      </Box>
      <AnnouncementList announcements={shown} />
      {query.data.length > SHORT_LIST && (
        <Box sx={{ p: 1.5, borderTop: BORDER.card }}>
          <Button fullWidth aria-expanded={showAll} onClick={() => setShowAll(!showAll)}>
            {showAll ? 'Show fewer' : `Show all ${query.data.length}`}
          </Button>
        </Box>
      )}
    </Card>
  )
}
