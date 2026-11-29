// How the group is doing: each member's unfinished work.
import ChevronIcon from '@mui/icons-material/ChevronRightRounded'
import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Card from '@mui/material/Card'
import Typography from '@mui/material/Typography'
import { Link } from 'react-router'
import { todayString } from '../lib/dates.ts'
import { teamSummary } from '../lib/overview.ts'
import { useMemberLookup, useTasks } from '../lib/queries.ts'
import { BORDER, COLORS, RADIUS, SMALL_TEXT } from '../theme/colors.ts'
import { MemberAvatar } from './Member.tsx'
import { PROGRESS_STYLE } from './progressStyle.ts'
import { ErrorState, Loading } from './States.tsx'
import { STATUS_STYLE } from './statusStyle.ts'

function Count({ text, style }: { text: string; style: { color: string; background: string; outline: string } }) {
  return (
    <Box
      component="span"
      sx={{
        px: 1,
        borderRadius: RADIUS.pill,
        bgcolor: style.background,
        border: `1.5px solid ${style.outline}`,
        color: style.color,
        fontSize: SMALL_TEXT,
        fontWeight: 500,
        lineHeight: 1.6,
        whiteSpace: 'nowrap',
      }}
    >
      {text}
    </Box>
  )
}

export function TeamOverview() {
  const query = useTasks()
  const lookup = useMemberLookup()

  if (query.isPending) return <Loading rows={1} height={200} />
  if (query.isError) return <ErrorState error={query.error} onRetry={() => void query.refetch()} />

  return (
    <Card component="section" aria-labelledby="team-title" sx={{ overflow: 'hidden' }}>
      <Box sx={{ px: 2, py: 1.5, bgcolor: COLORS.soft, borderBottom: BORDER.card }}>
        <Typography variant="h2" id="team-title">
          Team
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Unfinished tasks in active projects
        </Typography>
      </Box>
      <Box
        component="ul"
        sx={{
          display: 'grid',
          gap: 1.5,
          m: 0,
          p: 1.5,
          listStyle: 'none',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(3, minmax(0, 1fr))' },
        }}
      >
        {teamSummary(query.data, todayString()).map((row) => {
          const member = lookup(row.id)
          return (
            <Box component="li" key={row.id} sx={{ display: 'flex' }}>
              <ButtonBase
                component={Link}
                to={`/search?person=${row.id}`}
                aria-label={`See ${member.name}’s tasks`}
                aria-describedby={`team-${row.id}`}
                sx={{
                  flex: 1,
                  justifyContent: 'flex-start',
                  gap: 1.25,
                  p: 1.25,
                  textAlign: 'left',
                  borderRadius: RADIUS.control,
                  border: BORDER.control,
                  '&:hover': { bgcolor: COLORS.soft },
                }}
              >
                <MemberAvatar id={row.id} size={36} />
                <Box component="span" sx={{ flex: 1, minWidth: 0, display: 'grid', gap: 0.5 }}>
                  <Box component="span" sx={{ fontWeight: 500 }}>
                    {member.shortName}
                  </Box>
                  <Box component="span" id={`team-${row.id}`} sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    <Count text={row.open === 0 ? 'Nothing open' : `${row.open} open`} style={PROGRESS_STYLE.todo} />
                    {row.overdue > 0 && <Count text={`${row.overdue} overdue`} style={STATUS_STYLE.overdue} />}
                    {row.blocked > 0 && <Count text={`${row.blocked} blocked`} style={PROGRESS_STYLE.blocked} />}
                    {row.inProgress > 0 && (
                      <Count text={`${row.inProgress} in progress`} style={PROGRESS_STYLE.in_progress} />
                    )}
                    {row.review > 0 && <Count text={`${row.review} for review`} style={PROGRESS_STYLE.review} />}
                  </Box>
                </Box>
                <ChevronIcon aria-hidden sx={{ color: 'primary.main' }} />
              </ButtonBase>
            </Box>
          )
        })}
      </Box>
    </Card>
  )
}
