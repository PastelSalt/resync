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
import { ProjectDialog, TaskDialog } from '../components/forms.tsx'
import { HomeAnnouncements } from '../components/HomeAnnouncements.tsx'
import { Banner, Page, type Figure } from '../components/page.tsx'
import { ProjectsPanel } from '../components/ProjectsPanel.tsx'
import { ErrorState, Loading } from '../components/States.tsx'
import { TeamNext } from '../components/TeamNext.tsx'
import { TodoPanel } from '../components/TodoPanel.tsx'
import { useActions } from '../components/useActions.ts'
import { useConfirm } from '../components/useConfirm.ts'
import { WelcomePanel } from '../components/WelcomePanel.tsx'
import { todayString } from '../lib/dates.ts'
import { useAnnouncements, useMemberLookup, useProjects, useTasks } from '../lib/queries.ts'
import { needsProjectQuestion } from '../lib/questions.ts'
import { useIsPhone } from '../lib/screen.ts'
import { trailProps, type Visit } from '../lib/taskTrail.ts'
import { attentionText, dueState, waitingOn } from '../lib/status.ts'

/** With fewer tasks than this, Home also shows the team's. */
const FEW = 3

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
  const ask = useConfirm()
  const phone = useIsPhone()
  const navigate = useNavigate()
  const [editing, setEditing] = useState<Visit<AssignedTask> | null>(null)
  const [announcing, setAnnouncing] = useState(false)
  const [addingProject, setAddingProject] = useState(false)
  const today = todayString()

  const tasks = (query.data ?? []).filter(
    (task) => task.assigneeIds.includes(memberId) && task.status !== 'done',
  )
  const count = (state: 'overdue' | 'soon') => tasks.filter((task) => dueState(task, today) === state).length
  /** No project to put a task in yet. */
  const starting = projects.data?.length === 0
  // Phones always have the announcements line, which carries the Announce button.
  const hasNews = phone || news.isError || (news.data?.length ?? 0) > 0
  const announce = () => setAnnouncing(true)

  async function addTask() {
    if (!starting) setEditing({})
    else if (await ask(needsProjectQuestion)) setAddingProject(true)
  }

  const figure = (label: string, value: number, due?: 'overdue' | 'soon'): Figure => ({
    label,
    value: query.data ? value : undefined,
    failed: query.isError,
    tone: due,
    to: `/search?person=me${due ? `&due=${due}` : ''}`,
  })

  const addButton = (
    <Button variant="contained" startIcon={<AddIcon />} onClick={() => void addTask()}>
      Add task
    </Button>
  )

  return (
    <Page>
      <Banner
        title={`Hi, ${member.shortName}`}
        text={
          <>
            {dayjs(today).format('dddd, MMMM D')}
            {query.data && !starting && ` · ${attentionText(tasks, today)}`}
          </>
        }
        actions={
          <>
            <Button variant="outlined" startIcon={<CampaignIcon />} onClick={announce}>
              Announce
            </Button>
            {addButton}
          </>
        }
        phoneAction={addButton}
        figures={
          starting
            ? undefined
            : [
                figure('To do', tasks.length),
                figure('Overdue', count('overdue'), 'overdue'),
                figure('Due soon', count('soon'), 'soon'),
              ]
        }
      />

      {/* On phones: announcements, to-do, projects. On desktop the to-do sits on the left. */}
      <Box
        sx={{
          display: 'grid',
          alignItems: 'start',
          gap: { xs: 2, md: 3 },
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 3fr) minmax(0, 2fr)' },
          gridTemplateAreas: {
            xs: [hasNews && '"news"', '"todo"', !starting && '"projects"'].filter(Boolean).join(' '),
            md: starting
              ? hasNews
                ? '"todo news"'
                : '"todo todo"'
              : hasNews
                ? '"todo news" "todo projects"'
                : '"todo projects"',
          },
          gridTemplateRows: { md: hasNews && !starting ? 'auto 1fr' : 'auto' },
        }}
      >
        {hasNews && (
          <Box sx={{ gridArea: 'news' }}>
            <HomeAnnouncements onAnnounce={announce} />
          </Box>
        )}
        <Box sx={{ gridArea: 'todo', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: { xs: 2, md: 3 } }}>
          {starting ? (
            <WelcomePanel onAddProject={() => setAddingProject(true)} />
          ) : query.isPending ? (
            <Loading rows={1} height={320} />
          ) : query.isError ? (
            <ErrorState error={query.error} onRetry={() => void query.refetch()} />
          ) : (
            <TodoPanel
              tasks={tasks}
              waiting={waitingOn(query.data)}
              today={today}
              onOpen={(task) => setEditing({ task })}
              onDone={(task) => void actions.setStatus(task, 'done')}
              onStatus={async (task, status) => {
                const saved = await actions.setStatus(task, status)
                // A blocked task asks why: its form opens at the updates.
                if (saved && status === 'blocked') setEditing({ task: { ...task, status } })
              }}
            />
          )}
          {/* With little to do yourself, what the others have coming up. */}
          {!starting && query.data && tasks.length < FEW && (
            <TeamNext
              tasks={query.data.filter((task) => task.status !== 'done' && !task.assigneeIds.includes(memberId))}
              today={today}
              onOpen={(task) => setEditing({ task })}
            />
          )}
        </Box>
        {!starting && <ProjectsPanel today={today} sx={{ gridArea: 'projects' }} />}
      </Box>

      {announcing && <AnnouncementDialog onClose={() => setAnnouncing(false)} />}
      {addingProject && (
        <ProjectDialog
          onClose={() => setAddingProject(false)}
          onSaved={(project) => navigate(`/projects/${project.id}`)}
        />
      )}

      {editing && (
        <TaskDialog
          // Opening another task from this one starts its form afresh.
          key={editing.task?.id ?? 'new'}
          {...trailProps(editing, query.data ?? [], setEditing)}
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
