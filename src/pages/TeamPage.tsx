// How each member is doing, one row each.
import ChevronIcon from '@mui/icons-material/ChevronRightRounded'
import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Card from '@mui/material/Card'
import Typography from '@mui/material/Typography'
import { Link } from 'react-router'
import { MemberAvatar } from '../components/Member.tsx'
import { PageTitle } from '../components/PageTitle.tsx'
import { PROGRESS_STYLE } from '../components/progressStyle.ts'
import { ErrorState, Loading } from '../components/States.tsx'
import { todayString } from '../lib/dates.ts'
import { teamSummary } from '../lib/overview.ts'
import { useMemberLookup, useTasks } from '../lib/queries.ts'
import { COLORS, SMALL_TEXT } from '../theme/colors.ts'

export function TeamPage() {
  const query = useTasks()
  const lookup = useMemberLookup()

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2, maxWidth: 760, mx: 'auto' }}>
      <Box>
        <PageTitle>Team</PageTitle>
        <Typography sx={{ color: 'text.secondary' }}>Unfinished tasks in active projects</Typography>
      </Box>

      {query.isPending ? (
        <Loading rows={1} height={360} />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : (
        <Card component="ul" sx={{ m: 0, p: 0, listStyle: 'none', overflow: 'hidden' }}>
          {teamSummary(query.data, todayString()).map((row) => {
            const member = lookup(row.id)
            return (
              <Box component="li" key={row.id} sx={{ '& + &': { borderTop: `1px solid ${COLORS.line}` } }}>
                <ButtonBase
                  component={Link}
                  to={`/search?person=${row.id}`}
                  sx={{
                    width: '100%',
                    justifyContent: 'flex-start',
                    gap: 1.5,
                    px: 2,
                    py: 1.5,
                    textAlign: 'left',
                    '&:hover': { bgcolor: COLORS.soft },
                    '&.Mui-focusVisible': { outlineOffset: -3 },
                  }}
                >
                  <MemberAvatar id={row.id} size={40} />
                  <Box component="span" sx={{ flex: 1, minWidth: 0, display: 'grid' }}>
                    <Box component="span" sx={{ fontWeight: 500 }}>
                      {member.shortName}
                    </Box>
                    <Box
                      component="span"
                      sx={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        columnGap: 1.5,
                        color: 'text.secondary',
                        fontSize: SMALL_TEXT,
                      }}
                    >
                      <span>{row.open === 0 ? 'Nothing open' : `${row.open} open`}</span>
                      {row.overdue > 0 && (
                        <Box component="span" sx={{ color: COLORS.overdue, fontWeight: 600 }}>
                          {row.overdue} overdue
                        </Box>
                      )}
                      {row.blocked > 0 && (
                        <Box component="span" sx={{ color: PROGRESS_STYLE.blocked.color, fontWeight: 600 }}>
                          {row.blocked} blocked
                        </Box>
                      )}
                    </Box>
                  </Box>
                  <ChevronIcon aria-hidden sx={{ color: 'primary.main' }} />
                </ButtonBase>
              </Box>
            )
          })}
        </Card>
      )}
    </Box>
  )
}
