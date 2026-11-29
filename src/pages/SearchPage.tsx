// Finds tasks across active projects by words, person or progress.
import SearchIcon from '@mui/icons-material/SearchRounded'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import InputAdornment from '@mui/material/InputAdornment'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { isMemberId, MEMBERS, type MemberId } from '../../shared/members.js'
import { isProgress, PROGRESS } from '../../shared/progress.js'
import type { AssignedTask } from '../../shared/types.js'
import { Banner, Page } from '../components/page.tsx'
import { SectionLabel } from '../components/PageTitle.tsx'
import { EmptyState, ErrorState, Loading } from '../components/States.tsx'
import { TaskDialog } from '../components/forms.tsx'
import { TaskRows } from '../components/TaskRows.tsx'
import { useActions } from '../components/useActions.ts'
import { todayString } from '../lib/dates.ts'
import { searchTasks, type DueFilter, type PersonFilter, type ProgressFilter } from '../lib/overview.ts'
import { useMemberLookup, useTasks } from '../lib/queries.ts'
import { trailProps } from '../lib/taskTrail.ts'
import { waitingOn } from '../lib/status.ts'

/** How many results show at first, and how many each "Show more" adds. */
const PAGE = 30

export function SearchPage({ memberId }: { memberId: MemberId }) {
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const personParam = params.get('person')
  const person: PersonFilter = personParam === 'me' || isMemberId(personParam) ? personParam : 'all'
  const progressParam = params.get('progress')
  const progress: ProgressFilter =
    progressParam === 'all' || isProgress(progressParam) ? progressParam : 'unfinished'

  const tasks = useTasks()
  const lookup = useMemberLookup()
  const actions = useActions()
  const [editing, setEditing] = useState<{ task: AssignedTask; trail?: string[] } | null>(null)
  const today = todayString()
  const dueParam = params.get('due')
  const due: DueFilter = dueParam === 'overdue' || dueParam === 'soon' ? dueParam : 'any'
  const results = searchTasks(tasks.data ?? [], { query, person, progress, due }, memberId, today)
  // A new search starts again from the first page.
  const asked = params.toString()
  const [more, setMore] = useState({ asked, count: PAGE })
  const count = more.asked === asked ? more.count : PAGE

  function setFilter(key: 'q' | 'person' | 'progress' | 'due', value: string, fallback: string) {
    const next = new URLSearchParams(params)
    if (value && value !== fallback) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  return (
    <Page>
      <Banner title="Search" text="Find any task in an active project.">
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr 1fr', sm: '1fr 1fr 1fr', lg: '2fr 1fr 1fr 1fr' },
            gap: 2,
          }}
        >
        <TextField
          type="search"
          label="Find a task"
          placeholder="Title, notes, project…"
          value={query}
          onChange={(event) => setFilter('q', event.target.value, '')}
          sx={{ gridColumn: { xs: '1 / -1', lg: 'auto' } }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            },
          }}
        />
        <TextField
          select
          label="Person"
          value={person}
          onChange={(event) => setFilter('person', event.target.value, 'all')}
        >
          <MenuItem value="all">Everyone</MenuItem>
          <MenuItem value="me">Only me</MenuItem>
          {MEMBERS.map((item) => (
            <MenuItem key={item.id} value={item.id}>
              {lookup(item.id).shortName}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          label="Progress"
          value={progress}
          onChange={(event) => setFilter('progress', event.target.value, 'unfinished')}
        >
          <MenuItem value="unfinished">Unfinished</MenuItem>
          <MenuItem value="all">All</MenuItem>
          {PROGRESS.map((item) => (
            <MenuItem key={item.key} value={item.key}>
              {item.label}
            </MenuItem>
          ))}
        </TextField>
        <TextField select label="Due" value={due} onChange={(event) => setFilter('due', event.target.value, 'any')}>
          <MenuItem value="any">Any time</MenuItem>
          <MenuItem value="overdue">Overdue</MenuItem>
          <MenuItem value="soon">Due soon</MenuItem>
        </TextField>
        </Box>
      </Banner>

      {tasks.isPending ? (
        <Loading rows={4} height={96} />
      ) : tasks.isError ? (
        <ErrorState error={tasks.error} onRetry={() => void tasks.refetch()} />
      ) : results.length === 0 ? (
        <EmptyState
          icon={<SearchIcon />}
          title="No matching tasks"
          text="Try fewer words or a different filter. Archived projects are not searched."
          action={
            params.size > 0 && (
              <Button variant="outlined" onClick={() => setParams({}, { replace: true })}>
                Clear search
              </Button>
            )
          }
        />
      ) : (
        <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 1.5 }}>
          <Box role="status">
            <SectionLabel>{results.length === 1 ? '1 task' : `${results.length} tasks`}</SectionLabel>
          </Box>
          <Card sx={{ overflow: 'hidden' }}>
            <TaskRows
              tasks={results.slice(0, count)}
              waiting={waitingOn(tasks.data)}
              today={today}
              showPerson
              showProject
              onOpen={(task) => setEditing({ task })}
              onStatus={async (task, status) => {
                const saved = await actions.setStatus(task, status)
                // A blocked task asks why: its form opens at the updates.
                if (saved && status === 'blocked') setEditing({ task: { ...task, status } })
              }}
            />
          </Card>
          {results.length > count && (
            <Button variant="outlined" onClick={() => setMore({ asked, count: count + PAGE })}>
              Show more ({results.length - count} left)
            </Button>
          )}
        </Box>
      )}

      {editing && (
        <TaskDialog
          // Opening another task from this one starts its form afresh.
          key={editing.task.id}
          {...trailProps(editing, tasks.data ?? [], setEditing)}
          projectId={editing.task.projectId}
          projectName={editing.task.projectName}
          showProjectLink
          task={editing.task}
          defaultAssignee={memberId}
          readOnly={false}
          onClose={() => setEditing(null)}
        />
      )}
    </Page>
  )
}
