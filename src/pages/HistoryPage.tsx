import FilterIcon from '@mui/icons-material/FilterListRounded'
import HistoryIcon from '@mui/icons-material/HistoryRounded'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { isMemberId, MEMBERS, type MemberId } from '../../shared/members.js'
import type { HistoryEntry } from '../../shared/types.js'
import { HistoryRow } from '../components/HistoryRow.tsx'
import { Banner, Page, Panel } from '../components/page.tsx'
import { SectionLabel } from '../components/PageTitle.tsx'
import { EmptyState, ErrorState, Loading } from '../components/States.tsx'
import { dayHeading, todayString } from '../lib/dates.ts'
import { useHistory, useMemberLookup, useProjects, useWhatsNew } from '../lib/queries.ts'

export function HistoryPage({ memberId }: { memberId: MemberId }) {
  const [params, setParams] = useSearchParams()
  const project = params.get('project') ?? ''
  const memberParam = params.get('member')
  const member = isMemberId(memberParam) ? memberParam : undefined
  const history = useHistory({ project: project || undefined, member })
  const active = useProjects('active')
  const archived = useProjects('archived')
  const lookup = useMemberLookup()
  const today = todayString()

  // What was already seen when this visit began, so new entries stay marked during it.
  const { seenId, newestId, markSeen } = useWhatsNew(memberId)
  const [seenAtOpen] = useState(seenId)
  useEffect(() => {
    markSeen()
  }, [newestId, markSeen])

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
    <Page>
      <Banner title="History" text="Everything that changed, by whom and when." />

      <Box
        sx={{
          display: 'grid',
          alignItems: 'start',
          gap: { xs: 2, md: 3 },
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '300px minmax(0, 1fr)' },
        }}
      >
        <Box sx={{ position: { md: 'sticky' }, top: { md: 24 } }}>
          <Panel title="Filter" icon={<FilterIcon />}>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr' }, gap: 2, p: 2, pt: 2.5 }}>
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
            </Box>
          </Panel>
        </Box>

        <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2 }}>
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
              <Card component="ul" sx={{ m: 0, p: 0, listStyle: 'none', overflow: 'hidden' }}>
                {items.map((entry) => (
                  <HistoryRow
                    key={entry.id}
                    entry={entry}
                    today={today}
                    isNew={seenAtOpen !== null && entry.actorId !== memberId && Number(entry.id) > seenAtOpen}
                  />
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
      </Box>
    </Page>
  )
}
