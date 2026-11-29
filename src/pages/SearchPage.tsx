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
import { PageTitle, SectionLabel } from '../components/PageTitle.tsx'
import { EmptyState, ErrorState, Loading } from '../components/States.tsx'
import { TaskDialog } from '../components/TaskDialog.tsx'
import { TaskRows } from '../components/TaskRows.tsx'
import { useActions } from '../components/useActions.ts'
import { todayString } from '../lib/dates.ts'
import { searchTasks, type PersonFilter, type ProgressFilter } from '../lib/overview.ts'
import { useMemberLookup, useTasks } from '../lib/queries.ts'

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
  const [editing, setEditing] = useState<{ task: AssignedTask } | null>(null)
  const today = todayString()
  const results = searchTasks(tasks.data ?? [], { query, person, progress }, memberId)

  function setFilter(key: 'q' | 'person' | 'progress', value: string, fallback: string) {
    const next = new URLSearchParams(params)
    if (value && value !== fallback) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2, maxWidth: 900, mx: 'auto' }}>
      <PageTitle>Search</PageTitle>

      <Card sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', sm: '2fr 1fr 1fr' }, gap: 2, p: 2, pt: 2.5 }}>
        <TextField
          type="search"
          label="Find a task"
          placeholder="Title, notes or project"
          value={query}
          onChange={(event) => setFilter('q', event.target.value, '')}
          sx={{ gridColumn: { xs: '1 / -1', sm: 'auto' } }}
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
      </Card>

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
              tasks={results}
              today={today}
              showPerson
              showProject
              onOpen={(task) => setEditing({ task })}
              onToggleDone={(task) => void actions.setStatus(task, task.status === 'done' ? 'in_progress' : 'done')}
            />
          </Card>
        </Box>
      )}

      {editing && (
        <TaskDialog
          projectId={editing.task.projectId}
          projectName={editing.task.projectName}
          showProjectLink
          task={editing.task}
          defaultAssignee={memberId}
          readOnly={false}
          onClose={() => setEditing(null)}
        />
      )}
    </Box>
  )
}
