import HistoryIcon from '@mui/icons-material/HistoryRounded'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useSearchParams } from 'react-router'
import { isMemberId, MEMBERS } from '../../shared/members.js'
import type { HistoryEntry } from '../../shared/types.js'
import { MemberAvatar } from '../components/Member.tsx'
import { PageTitle, SectionLabel } from '../components/PageTitle.tsx'
import { EmptyState, ErrorState, Loading } from '../components/States.tsx'
import { dayHeading, formatTime, todayString } from '../lib/dates.ts'
import { describeEntry } from '../lib/history.ts'
import { useHistory, useMemberLookup, useProjects } from '../lib/queries.ts'

function Entry({ entry, today }: { entry: HistoryEntry; today: string }) {
  const member = useMemberLookup()(entry.actorId)
  const { text, details } = describeEntry(entry, today)
  const isTask = entry.action.startsWith('task.')

  return (
    <Box component="li" sx={{ display: 'flex', gap: 1.5, px: 2, py: 1.5, '& + &': { borderTop: 1, borderColor: 'divider' } }}>
      <MemberAvatar id={entry.actorId} />
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography sx={{ overflowWrap: 'anywhere' }}>
          <Box component="strong" sx={{ fontWeight: 600 }}>
            {member.shortName}
          </Box>{' '}
          {text}
        </Typography>
        {details.map((line) => (
          <Typography key={line} variant="body2" sx={{ color: 'text.secondary', overflowWrap: 'anywhere' }}>
            {line}
          </Typography>
        ))}
        <Typography variant="caption" component="p" sx={{ color: 'text.secondary', mt: 0.25 }}>
          {formatTime(entry.createdAt)}
          {isTask && entry.projectName && ` · ${entry.projectName}`}
        </Typography>
      </Box>
    </Box>
  )
}

export function HistoryPage() {
  const [params, setParams] = useSearchParams()
  const project = params.get('project') ?? ''
  const memberParam = params.get('member')
  const member = isMemberId(memberParam) ? memberParam : undefined
  const history = useHistory({ project: project || undefined, member })
  const active = useProjects('active')
  const archived = useProjects('archived')
  const lookup = useMemberLookup()
  const today = todayString()

  const projects = [...(active.data ?? []), ...(archived.data ?? [])]
  // A deleted project can still be filtered on even though it is not in the lists.
  const unlisted = project && !projects.some((item) => item.id === project)

  function setFilter(key: 'project' | 'member', value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  const entries = history.data?.pages.flatMap((page) => page.entries) ?? []
  const days = new Map<string, HistoryEntry[]>()
  for (const entry of entries) {
    const heading = dayHeading(entry.createdAt, today)
    days.set(heading, [...(days.get(heading) ?? []), entry])
  }

  const selectProps = {
    select: { displayEmpty: true },
    inputLabel: { shrink: true },
  }

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2, maxWidth: 760, mx: 'auto' }}>
      <PageTitle>History</PageTitle>

      <Card sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2, p: 2, pt: 2.5 }}>
        <TextField
          select
          label="Project"
          value={project}
          onChange={(event) => setFilter('project', event.target.value)}
          slotProps={selectProps}
        >
          <MenuItem value="">All projects</MenuItem>
          {projects.map((item) => (
            <MenuItem key={item.id} value={item.id}>
              {item.name}
            </MenuItem>
          ))}
          {unlisted && <MenuItem value={project}>Selected project</MenuItem>}
        </TextField>
        <TextField
          select
          label="Person"
          value={member ?? ''}
          onChange={(event) => setFilter('member', event.target.value)}
          slotProps={selectProps}
        >
          <MenuItem value="">Everyone</MenuItem>
          {MEMBERS.map((item) => (
            <MenuItem key={item.id} value={item.id}>
              {lookup(item.id).name}
            </MenuItem>
          ))}
        </TextField>
      </Card>

      {history.isPending ? (
        <Loading rows={5} height={64} />
      ) : history.isError ? (
        <ErrorState error={history.error} onRetry={() => void history.refetch()} />
      ) : entries.length === 0 ? (
        <EmptyState
          icon={<HistoryIcon />}
          title="Nothing here yet"
          text="Changes to projects and tasks show up here."
          action={
            (project || member) && (
              <Button variant="outlined" onClick={() => setParams({}, { replace: true })}>
                Clear filters
              </Button>
            )
          }
        />
      ) : (
        <>
          {[...days].map(([heading, items]) => (
            <Box component="section" key={heading} sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 1 }}>
              <SectionLabel>{heading}</SectionLabel>
              <Card component="ul" sx={{ m: 0, p: 0, listStyle: 'none' }}>
                {items.map((entry) => (
                  <Entry key={entry.id} entry={entry} today={today} />
                ))}
              </Card>
            </Box>
          ))}
          {history.hasNextPage && (
            <Button variant="outlined" loading={history.isFetchingNextPage} onClick={() => void history.fetchNextPage()}>
              Load more
            </Button>
          )}
        </>
      )}
    </Box>
  )
}
