// The first page: what the group announced, then what you need to do next.
import AddIcon from '@mui/icons-material/AddRounded'
import CampaignIcon from '@mui/icons-material/CampaignRounded'
import DoneAllIcon from '@mui/icons-material/DoneAllRounded'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import Typography from '@mui/material/Typography'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import type { MemberId } from '../../shared/members.js'
import type { AssignedTask } from '../../shared/types.js'
import { AnnouncementDialog } from '../components/AnnouncementDialog.tsx'
import { HomeAnnouncements } from '../components/HomeAnnouncements.tsx'
import { PageTitle, SectionLabel } from '../components/PageTitle.tsx'
import { ErrorState, Loading } from '../components/States.tsx'
import { TaskDialog } from '../components/TaskDialog.tsx'
import { TaskRows } from '../components/TaskRows.tsx'
import { useActions } from '../components/useActions.ts'
import { todayString } from '../lib/dates.ts'
import { useMemberLookup, useProjects, useTasks } from '../lib/queries.ts'
import { attentionText } from '../lib/status.ts'
import { BORDER } from '../theme/colors.ts'

/** How many tasks show before "Show all". */
const SHORT_LIST = 5

export function HomePage({ memberId }: { memberId: MemberId }) {
  // A new key closes dialogs and collapses the list when the name changes.
  return <Todo key={memberId} memberId={memberId} />
}

function Todo({ memberId }: { memberId: MemberId }) {
  const member = useMemberLookup()(memberId)
  const query = useTasks()
  const projects = useProjects('active')
  const actions = useActions()
  const navigate = useNavigate()
  const [showAll, setShowAll] = useState(false)
  const [editing, setEditing] = useState<{ task?: AssignedTask } | null>(null)
  const [announcing, setAnnouncing] = useState(false)
  const today = todayString()

  const tasks = (query.data ?? []).filter((task) => task.assigneeId === memberId && task.status !== 'done')
  const shown = showAll ? tasks : tasks.slice(0, SHORT_LIST)

  function addTask() {
    // A task belongs to a project, so without one the first step is to make it.
    if (projects.data?.length === 0) navigate('/projects')
    else setEditing({})
  }

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2, maxWidth: 760, mx: 'auto' }}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 2 }}>
        <Box>
          <PageTitle>Hi, {member.shortName}</PageTitle>
          {query.data && <Typography sx={{ color: 'text.secondary' }}>{attentionText(tasks, today)}</Typography>}
        </Box>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          <Button variant="outlined" startIcon={<CampaignIcon />} onClick={() => setAnnouncing(true)}>
            Announce
          </Button>
          <Button variant="contained" startIcon={<AddIcon />} onClick={addTask}>
            Add task
          </Button>
        </Box>
      </Box>

      <HomeAnnouncements />

      <SectionLabel>Your to-do</SectionLabel>

      {query.isPending ? (
        <Loading rows={1} height={200} />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : (
        <Card component="section" aria-label="Your to-do" sx={{ overflow: 'hidden' }}>
          {tasks.length === 0 ? (
            <Box sx={{ display: 'grid', justifyItems: 'center', gap: 1, textAlign: 'center', px: 3, py: 5 }}>
              <DoneAllIcon sx={{ fontSize: 40, color: 'primary.main' }} />
              <Typography variant="h3" component="p">
                You’re all caught up
              </Typography>
              <Typography sx={{ color: 'text.secondary' }}>
                Tasks assigned to you show up here, soonest deadline first.
              </Typography>
            </Box>
          ) : (
            <TaskRows
              tasks={shown}
              today={today}
              showProject
              onOpen={(task) => setEditing({ task })}
              onToggleDone={(task) => void actions.setStatus(task, 'done')}
            />
          )}
          {tasks.length > SHORT_LIST && (
            <Box sx={{ p: 1.5, borderTop: BORDER.card }}>
              <Button fullWidth aria-expanded={showAll} onClick={() => setShowAll(!showAll)}>
                {showAll ? 'Show fewer' : `Show all ${tasks.length}`}
              </Button>
            </Box>
          )}
        </Card>
      )}

      {announcing && <AnnouncementDialog onClose={() => setAnnouncing(false)} />}

      {editing && (
        <TaskDialog
          projectId={editing.task?.projectId}
          projectName={editing.task?.projectName}
          projects={projects.data}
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
