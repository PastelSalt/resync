// Finds tasks across active projects by words, person or progress.
import SearchIcon from '@mui/icons-material/SearchRounded'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import ButtonBase from '@mui/material/ButtonBase'
import Card from '@mui/material/Card'
import InputAdornment from '@mui/material/InputAdornment'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { isMemberId, MEMBERS, type MemberId } from '../../shared/members.js'
import { isProgress, PROGRESS } from '../../shared/progress.js'
import type { AssignedTask } from '../../shared/types.js'
import { DueLabel } from '../components/DueLabel.tsx'
import { MemberChip } from '../components/Member.tsx'
import { PageTitle, SectionLabel } from '../components/PageTitle.tsx'
import { ProgressMenu } from '../components/ProgressMenu.tsx'
import { EmptyState, ErrorState, Loading } from '../components/States.tsx'
import { TaskDialog } from '../components/TaskDialog.tsx'
import { UpdateCount } from '../components/TaskList.tsx'
import { useActions } from '../components/useActions.ts'
import { formatDay, todayString } from '../lib/dates.ts'
import { searchTasks, type PersonFilter, type ProgressFilter } from '../lib/overview.ts'
import { useMemberLookup, useTasks } from '../lib/queries.ts'
import { RADIUS, SMALL_TEXT } from '../theme/colors.ts'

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
  const [editing, setEditing] = useState<{ task: AssignedTask; focusUpdates?: boolean } | null>(null)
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
          <Box component="ul" sx={{ display: 'grid', gap: 1.5, m: 0, p: 0, listStyle: 'none' }}>
            {results.map((task) => (
              <Card
                component="li"
                key={task.id}
                sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1, p: 1 }}
              >
                <ButtonBase
                  onClick={() => setEditing({ task })}
                  sx={{
                    flex: '1 1 260px',
                    minWidth: 0,
                    display: 'grid',
                    justifyItems: 'start',
                    justifyContent: 'stretch',
                    gap: 0.5,
                    p: 1,
                    textAlign: 'left',
                    borderRadius: RADIUS.control,
                  }}
                >
                  <Box component="span" sx={{ fontWeight: 500, overflowWrap: 'anywhere' }}>
                    {task.title}
                  </Box>
                  <Box
                    component="span"
                    sx={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      columnGap: 1,
                      rowGap: 0.5,
                      color: 'text.secondary',
                      fontSize: SMALL_TEXT,
                    }}
                  >
                    <MemberChip id={task.assigneeId} />
                    <span>{task.projectName}</span>
                    <span>Due {formatDay(task.deadline, today)}</span>
                    <DueLabel task={task} today={today} archived={false} />
                    <UpdateCount count={task.updateCount} />
                  </Box>
                </ButtonBase>
                <Box sx={{ px: 1 }}>
                  <ProgressMenu
                    value={task.status}
                    taskTitle={task.title}
                    onChange={(status) =>
                      void actions.setStatus(task, status, () =>
                        setEditing({ task: { ...task, status }, focusUpdates: true }),
                      )
                    }
                  />
                </Box>
              </Card>
            ))}
          </Box>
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
          focusUpdates={editing.focusUpdates}
          onClose={() => setEditing(null)}
        />
      )}
    </Box>
  )
}
