// What Home shows before there is any project: where to start.
import FolderIcon from '@mui/icons-material/CreateNewFolderRounded'
import FlagIcon from '@mui/icons-material/FlagRounded'
import GuideIcon from '@mui/icons-material/MenuBookRounded'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import { Link } from 'react-router'
import { COLORS } from '../theme/colors.ts'
import { Panel } from './page.tsx'

const STEPS = [
  'Add a project and give it a target date if it has one.',
  'Open it and add tasks: a title, who is responsible and a deadline.',
  'Your own tasks then show here, soonest deadline first.',
]

export function WelcomePanel({ onAddProject }: { onAddProject: () => void }) {
  return (
    <Panel title="Start your first project" icon={<FlagIcon />}>
      <Box sx={{ display: 'grid', gap: 2, p: { xs: 2, sm: 3 } }}>
        <Box component="ol" sx={{ m: 0, pl: 2.5, display: 'grid', gap: 1, color: COLORS.text }}>
          {STEPS.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </Box>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          <Button variant="contained" startIcon={<FolderIcon />} onClick={onAddProject}>
            Add a project
          </Button>
          <Button component={Link} to="/guide" startIcon={<GuideIcon />}>
            Open tutorial
          </Button>
        </Box>
      </Box>
    </Panel>
  )
}
