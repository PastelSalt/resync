// Changes made by others since you last looked at the history.
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import Typography from '@mui/material/Typography'
import { Link } from 'react-router'
import type { MemberId } from '../../shared/members.js'
import { todayString } from '../lib/dates.ts'
import { useWhatsNew } from '../lib/queries.ts'
import { BORDER, COLORS } from '../theme/colors.ts'
import { HistoryRow } from './HistoryRow.tsx'

const SHOWN = 3

export function WhatsNew({ memberId }: { memberId: MemberId }) {
  const { fresh, more, markSeen } = useWhatsNew(memberId)
  const today = todayString()

  if (fresh.length === 0) return null

  return (
    <Card component="section" aria-labelledby="new-title" sx={{ overflow: 'hidden' }}>
      <Box sx={{ px: 2, py: 1.5, bgcolor: COLORS.soft, borderBottom: BORDER.card }}>
        <Typography variant="h2" id="new-title">
          New since your last visit ({fresh.length}
          {more ? '+' : ''})
        </Typography>
      </Box>
      <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none' }}>
        {fresh.slice(0, SHOWN).map((entry) => (
          <HistoryRow key={entry.id} entry={entry} today={today} />
        ))}
      </Box>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, p: 1.5, borderTop: BORDER.card }}>
        <Button component={Link} to="/history" variant="contained">
          See history
        </Button>
        <Button onClick={markSeen}>Mark as read</Button>
      </Box>
    </Card>
  )
}
