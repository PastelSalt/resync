// How far along each active project is, on Home.
import FolderIcon from '@mui/icons-material/FolderRounded'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import ButtonBase from '@mui/material/ButtonBase'
import Typography from '@mui/material/Typography'
import { Link } from 'react-router'
import type { SxProps, Theme } from '@mui/material/styles'
import { useProjects } from '../lib/queries.ts'
import { summarize, targetInfo, targetText } from '../lib/status.ts'
import { COLORS, SMALL_TEXT } from '../theme/colors.ts'
import { oneLine } from './clamp.ts'
import { Panel, ProgressBar } from './page.tsx'

/** How many projects show before the rest are left to the Projects page. */
const LISTED = 4

export function ProjectsPanel({ today, sx }: { today: string; sx?: SxProps<Theme> }) {
  const projects = useProjects('active')
  if (!projects.data) return null

  return (
    <Box sx={sx}>
      <Panel
        title="Projects"
        icon={<FolderIcon />}
        extra={
          <Button component={Link} to="/projects">
            {projects.data.length === 0 ? 'Add one' : 'See all'}
          </Button>
        }
      >
        {projects.data.length === 0 && (
          <Typography sx={{ p: 2, color: 'text.secondary' }}>No projects yet.</Typography>
        )}
        <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none' }}>
          {projects.data.slice(0, LISTED).map((project) => {
            const { done, total } = summarize(project.tasks, today)
            const target = project.targetDate ? targetInfo(project.targetDate, project.tasks, today) : null
            const count = total === 0 ? 'No tasks yet' : `${done} of ${total} done`
            return (
              <Box component="li" key={project.id} sx={{ '& + &': { borderTop: `1px solid ${COLORS.line}` } }}>
                <ButtonBase
                  component={Link}
                  to={`/projects/${project.id}`}
                  sx={{
                    width: '100%',
                    display: 'grid',
                    justifyContent: 'stretch',
                    gap: 0.75,
                    px: 2,
                    py: 1.5,
                    textAlign: 'left',
                    '&:hover': { bgcolor: COLORS.soft },
                    '&.Mui-focusVisible': { outlineOffset: -3 },
                  }}
                >
                  <Box component="span" title={project.name} sx={{ ...oneLine, fontWeight: 600 }}>
                    {project.name}
                  </Box>
                  <ProgressBar done={done} total={total} label={`${project.name}: ${count}`} />
                  <Box
                    component="span"
                    sx={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'space-between',
                      columnGap: 1.5,
                      fontSize: SMALL_TEXT,
                      color: 'text.secondary',
                    }}
                  >
                    <span>{count}</span>
                    {target && done < total && (
                      <Box component="span" sx={{ color: target.passed ? COLORS.overdue : undefined }}>
                        {targetText(target.daysLeft)}
                      </Box>
                    )}
                  </Box>
                </ButtonBase>
              </Box>
            )
          })}
        </Box>
      </Panel>
    </Box>
  )
}
