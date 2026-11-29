// How each member is doing, one card each.
import ChevronIcon from '@mui/icons-material/ChevronRightRounded'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardActionArea from '@mui/material/CardActionArea'
import Typography from '@mui/material/Typography'
import { Link } from 'react-router'
import { MemberAvatar } from '../components/Member.tsx'
import { Banner, Page } from '../components/page.tsx'
import { PROGRESS_STYLE } from '../components/progressStyle.ts'
import { ErrorState, Loading } from '../components/States.tsx'
import { todayString } from '../lib/dates.ts'
import { teamSummary, teamTotals } from '../lib/overview.ts'
import { useMemberLookup, useTasks } from '../lib/queries.ts'
import { dueLine, dueState } from '../lib/status.ts'
import { COLORS, SMALL_TEXT } from '../theme/colors.ts'

export function TeamPage() {
  const query = useTasks()
  const lookup = useMemberLookup()
  const today = todayString()
  const rows = teamSummary(query.data ?? [], today)
  // Each task once, however many people it has.
  const totals = teamTotals(query.data ?? [], today)
  const total = (key: 'open' | 'overdue' | 'blocked') => (query.data ? totals[key] : undefined)

  return (
    <Page>
      <Banner
        title="Team"
        text="Unfinished tasks in active projects. Choose someone to see theirs."
        figures={(
          [
            { label: 'Open', value: total('open'), to: '/search' },
            { label: 'Overdue', value: total('overdue'), tone: 'overdue', to: '/search?due=overdue' },
            { label: 'Blocked', value: total('blocked'), tone: 'overdue', to: '/search?progress=blocked' },
          ] as const
        ).map((figure) => ({ ...figure, failed: query.isError }))}
      />

      {query.isPending ? (
        <Loading rows={2} height={220} />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : (
        <Box
          component="ul"
          sx={{
            display: 'grid',
            gap: { xs: 2, md: 3 },
            m: 0,
            p: 0,
            listStyle: 'none',
            gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(3, minmax(0, 1fr))' },
          }}
        >
          {rows.map((row) => {
            const member = lookup(row.id)
            // The list arrives soonest deadline first.
            const next = query.data.find((task) => task.assigneeIds.includes(row.id) && task.status !== 'done')
            const late = next && dueState(next, today) === 'overdue'
            const numbers = [
              { value: row.open, label: 'open', color: COLORS.selectedText },
              { value: row.overdue, label: 'overdue', color: COLORS.overdue },
              { value: row.blocked, label: 'blocked', color: PROGRESS_STYLE.blocked.color },
            ]
            return (
              <Card component="li" key={row.id} sx={{ display: 'flex', '&:hover': { borderColor: COLORS.outline } }}>
                <CardActionArea
                  component={Link}
                  to={`/search?person=${row.id}`}
                  sx={{ display: 'flex', flexDirection: 'column', alignItems: 'stretch', justifyContent: 'flex-start' }}
                >
                  {/* A band in the member's own color. */}
                  <Box sx={{ height: 56, bgcolor: member.color.hex, borderBottom: `2px solid ${member.color.edge}` }} />
                  <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 1.5, px: 2, pb: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 1.5, mt: -3.5 }}>
                      <Box sx={{ p: '4px', borderRadius: '50%', bgcolor: COLORS.surface }}>
                        <MemberAvatar id={row.id} size={56} />
                      </Box>
                      <Typography variant="h3" component="h2" sx={{ flex: 1, pb: 0.5, overflowWrap: 'anywhere' }}>
                        {member.shortName}
                      </Typography>
                      <ChevronIcon aria-hidden sx={{ color: 'primary.main', mb: 0.75 }} />
                    </Box>

                    <Box sx={{ display: 'flex', gap: 3 }}>
                      {numbers.map(({ value, label, color }) => (
                        <Box key={label}>
                          <Box
                            sx={{
                              fontSize: '1.75rem',
                              fontWeight: 600,
                              lineHeight: 1.2,
                              color: value > 0 ? color : 'text.secondary',
                            }}
                          >
                            {value}
                          </Box>
                          <Box sx={{ fontSize: SMALL_TEXT, color: 'text.secondary' }}>{label}</Box>
                        </Box>
                      ))}
                    </Box>

                    <Box sx={{ borderTop: `1px solid ${COLORS.line}`, pt: 1.25, minHeight: 58 }}>
                      {next ? (
                        <>
                          <Typography
                            variant="body2"
                            sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                          >
                            Next: {next.title}
                          </Typography>
                          <Typography
                            variant="body2"
                            sx={{ color: late ? COLORS.overdue : 'text.secondary', fontWeight: late ? 600 : 400 }}
                          >
                            {dueLine(next, today)}
                          </Typography>
                        </>
                      ) : (
                        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                          Nothing open
                        </Typography>
                      )}
                    </Box>
                  </Box>
                </CardActionArea>
              </Card>
            )
          })}
        </Box>
      )}
    </Page>
  )
}
