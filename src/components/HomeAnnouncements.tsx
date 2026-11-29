// The first thing on Home: what the whole group should know.
import CampaignIcon from '@mui/icons-material/CampaignRounded'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import Typography from '@mui/material/Typography'
import { useState } from 'react'
import { Link } from 'react-router'
import { useAnnouncements } from '../lib/queries.ts'
import { BORDER, COLORS } from '../theme/colors.ts'
import { AnnouncementList } from './AnnouncementList.tsx'
import { ErrorState } from './States.tsx'

/** How many show before "Show all". */
const SHORT_LIST = 3

export function HomeAnnouncements() {
  const query = useAnnouncements('active')
  const [showAll, setShowAll] = useState(false)

  if (query.isError) return <ErrorState error={query.error} onRetry={() => void query.refetch()} />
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
        <Button component={Link} to="/announcements" sx={{ bgcolor: COLORS.white }}>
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
