// The first page: what the group announced and what you need to do next.
import AddIcon from '@mui/icons-material/AddRounded'
import CampaignIcon from '@mui/icons-material/CampaignRounded'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import dayjs from 'dayjs'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import type { MemberId } from '../../shared/members.js'
import type { AssignedTask } from '../../shared/types.js'
import { AnnouncementDialog } from '../components/AnnouncementDialog.tsx'
import { HomeAnnouncements } from '../components/HomeAnnouncements.tsx'
import { Banner, Page } from '../components/page.tsx'
import { ProjectsPanel } from '../components/ProjectsPanel.tsx'
import { ErrorState, Loading } from '../components/States.tsx'
import { TaskDialog } from '../components/TaskDialog.tsx'
import { TodoPanel } from '../components/TodoPanel.tsx'
import { useActions } from '../components/useActions.ts'
import { todayString } from '../lib/dates.ts'
import { useAnnouncements, useMemberLookup, useProjects, useTasks } from '../lib/queries.ts'
import { attentionText, dueState } from '../lib/status.ts'

export function HomePage({ memberId }: { memberId: MemberId }) {
  // A new key closes dialogs and collapses the list when the name changes.
  return <Home key={memberId} memberId={memberId} />
}

function Home({ memberId }: { memberId: MemberId }) {
  const member = useMemberLookup()(memberId)
  const query = useTasks()
  const projects = useProjects('active')
  const news = useAnnouncements('active')
  const actions = useActions()
  const navigate = useNavigate()
  const [editing, setEditing] = useState<{ task?: AssignedTask } | null>(null)
  const [announcing, setAnnouncing] = useState(false)
  const today = todayString()

  const tasks = (query.data ?? []).filter((task) => task.assigneeId === memberId && task.status !== 'done')
  const count = (state: 'overdue' | 'soon') => tasks.filter((task) => dueState(task, today) === state).length
  const hasNews = news.isError || (news.data?.length ?? 0) > 0

  function addTask() {
    // A task belongs to a project, so without one the first step is to make it.
    if (projects.data?.length === 0) navigate('/projects')
    else setEditing({})
  }

  return (
    <Page>
      <Banner
        title={`Hi, ${member.shortName}`}
        text={
          <>
            {dayjs(today).format('dddd, MMMM D')}
            {query.data && ` · ${attentionText(tasks, today)}`}
          </>
        }
        actions={
          <>
            <Button variant="outlined" startIcon={<CampaignIcon />} onClick={() => setAnnouncing(true)}>
              Announce
            </Button>
            <Button variant="contained" startIcon={<AddIcon />} onClick={addTask}>
              Add task
            </Button>
          </>
        }
        figures={[
          { value: tasks.length, label: 'To do' },
          { value: count('overdue'), label: 'Overdue', tone: 'overdue' },
          { value: count('soon'), label: 'Due soon', tone: 'soon' },
        ]}
      />

      {/* On phones: announcements, to-do, projects. On desktop the to-do sits on the left. */}
      <Box
        sx={{
          display: 'grid',
          alignItems: 'start',
          gap: { xs: 2, md: 3 },
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 3fr) minmax(0, 2fr)' },
          gridTemplateAreas: {
            xs: hasNews ? '"news" "todo" "projects"' : '"todo" "projects"',
            md: hasNews ? '"todo news" "todo projects"' : '"todo projects"',
          },
          gridTemplateRows: { md: hasNews ? 'auto 1fr' : 'auto' },
        }}
      >
        {hasNews && (
          <Box sx={{ gridArea: 'news' }}>
            <HomeAnnouncements />
          </Box>
        )}
        <Box sx={{ gridArea: 'todo' }}>
          {query.isPending ? (
            <Loading rows={1} height={320} />
          ) : query.isError ? (
            <ErrorState error={query.error} onRetry={() => void query.refetch()} />
          ) : (
            <TodoPanel
              tasks={tasks}
              today={today}
              onOpen={(task) => setEditing({ task })}
              onDone={(task) => void actions.setStatus(task, 'done')}
            />
          )}
        </Box>
        <ProjectsPanel today={today} sx={{ gridArea: 'projects' }} />
      </Box>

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
    </Page>
  )
}
