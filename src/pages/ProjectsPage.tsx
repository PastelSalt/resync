import AddIcon from '@mui/icons-material/AddRounded'
import ArchiveIcon from '@mui/icons-material/ArchiveRounded'
import FolderIcon from '@mui/icons-material/CreateNewFolderRounded'
import ChevronIcon from '@mui/icons-material/ChevronRightRounded'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardActionArea from '@mui/material/CardActionArea'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import Typography from '@mui/material/Typography'
import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import type { ProjectSummary, ProjectView } from '../../shared/types.js'
import { clampLines } from '../components/clamp.ts'
import { MemberAvatar } from '../components/Member.tsx'
import { Banner, Page, ProgressBar } from '../components/page.tsx'
import { ProjectCounts } from '../components/ProjectCounts.tsx'
import { ProjectDialog } from '../components/forms.tsx'
import { ProjectMenu } from '../components/ProjectMenu.tsx'
import { EmptyState, ErrorState, Loading } from '../components/States.tsx'
import { formatDay, todayString } from '../lib/dates.ts'
import { useProjects, useTasks } from '../lib/queries.ts'
import { dueState, summarize, targetInfo, targetText } from '../lib/status.ts'
import { COLORS, SMALL_TEXT } from '../theme/colors.ts'

function ProjectCard({ project, today }: { project: ProjectSummary; today: string }) {
  const summary = summarize(project.tasks, today, Boolean(project.archivedAt))
  const target =
    project.targetDate && !project.archivedAt ? targetInfo(project.targetDate, project.tasks, today) : null

  return (
    <Card component="li" sx={{ position: 'relative', display: 'flex', '&:hover': { borderColor: COLORS.outline } }}>
      <CardActionArea
        component={Link}
        to={`/projects/${project.id}`}
        sx={{ display: 'flex', flexDirection: 'column', alignItems: 'stretch', gap: 1.5, p: 2.5 }}
      >
        <Box sx={{ pr: 6 }}>
          <Typography variant="h3" component="h2" sx={{ ...clampLines(2), overflowWrap: 'anywhere' }}>
            {project.name}
          </Typography>
          {project.description && (
            <Typography
              variant="body2"
              sx={{
                color: 'text.secondary',
                mt: 0.5,
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
              }}
            >
              {project.description}
            </Typography>
          )}
        </Box>

        <Box sx={{ flex: 1 }} />

        <ProgressBar
          done={summary.done}
          total={summary.total}
          label={`${summary.done} of ${summary.total} tasks done`}
        />

        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {summary.total === 0 ? 'No tasks yet' : `${summary.done} of ${summary.total} done`}
          {!project.targetDate &&
            summary.latestDeadline &&
            ` · Latest deadline ${formatDay(summary.latestDeadline, today)}`}
        </Typography>

        {project.targetDate && (
          <Typography
            variant="body2"
            sx={{ fontWeight: 500, color: target?.passed ? 'error.main' : 'text.primary' }}
          >
            Target {formatDay(project.targetDate, today)}
            {target && summary.done < summary.total && ` · ${targetText(target.daysLeft)}`}
          </Typography>
        )}

        {(summary.overdue > 0 || summary.soon > 0 || summary.blocked > 0) && (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 1.5, fontSize: SMALL_TEXT }}>
            <ProjectCounts overdue={summary.overdue} blocked={summary.blocked} soon={summary.soon} />
          </Box>
        )}

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, minHeight: 28 }}>
          {summary.members.map((id) => (
            <MemberAvatar key={id} id={id} size={28} />
          ))}
          <ChevronIcon aria-hidden sx={{ ml: 'auto', color: 'primary.main' }} />
        </Box>
      </CardActionArea>

      {/* Outside the link so that opening the menu never opens the project. */}
      <Box sx={{ position: 'absolute', top: 12, right: 12 }}>
        <ProjectMenu project={project} />
      </Box>
    </Card>
  )
}

export function ProjectsPage() {
  const [params, setParams] = useSearchParams()
  const view: ProjectView = params.get('view') === 'archived' ? 'archived' : 'active'
  const [adding, setAdding] = useState(false)
  const projects = useProjects(view)
  const tasks = useTasks()
  const navigate = useNavigate()
  const today = todayString()
  // The empty screen carries its own button, so the one at the top is hidden then.
  const firstProject = view === 'active' && projects.data?.length === 0

  const open = (tasks.data ?? []).filter((task) => task.status !== 'done')
  const loaded = tasks.data !== undefined
  const due = (state: 'overdue' | 'soon') => open.filter((task) => dueState(task, today) === state).length
  const addProject = (
    <Button variant="contained" startIcon={<AddIcon />} onClick={() => setAdding(true)}>
      Add project
    </Button>
  )

  return (
    <Page>
      <Banner
        title="Projects"
        text="Each project holds its milestones and tasks."
        actions={!firstProject && addProject}
        figures={(
          [
            { label: 'Open tasks', value: loaded ? open.length : undefined, to: '/search' },
            { label: 'Overdue', value: loaded ? due('overdue') : undefined, tone: 'overdue', to: '/search?due=overdue' },
            { label: 'Due soon', value: loaded ? due('soon') : undefined, tone: 'soon', to: '/search?due=soon' },
          ] as const
        ).map((figure) => ({ ...figure, failed: tasks.isError }))}
      />

      <Tabs
        value={view}
        onChange={(_event, next: ProjectView) =>
          setParams(next === 'archived' ? { view: next } : {}, { replace: true })
        }
      >
        <Tab value="active" label="Active" />
        <Tab value="archived" label="Archived" />
      </Tabs>

      {projects.isPending ? (
        <Loading height={170} />
      ) : projects.isError ? (
        <ErrorState error={projects.error} onRetry={() => void projects.refetch()} />
      ) : projects.data.length === 0 ? (
        view === 'active' ? (
          <EmptyState
            icon={<FolderIcon />}
            title="No projects yet"
            text="Add your first project, then give it tasks and deadlines."
            action={addProject}
          />
        ) : (
          <EmptyState
            icon={<ArchiveIcon />}
            title="Nothing archived"
            text="When a project is finished, choose Archive from its menu to move it here."
          />
        )
      ) : (
        <Box
          component="ul"
          sx={{
            display: 'grid',
            gap: { xs: 2, md: 3 },
            m: 0,
            p: 0,
            listStyle: 'none',
            // Cards stretch to fill the row, however few there are.
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))',
          }}
        >
          {projects.data.map((project) => (
            <ProjectCard key={project.id} project={project} today={today} />
          ))}
        </Box>
      )}

      {adding && (
        <ProjectDialog onClose={() => setAdding(false)} onSaved={(project) => navigate(`/projects/${project.id}`)} />
      )}
    </Page>
  )
}
