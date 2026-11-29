// What the rest of the team has coming up, for a day with little of your own.
import PeopleIcon from '@mui/icons-material/PeopleAltRounded'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import { Link } from 'react-router'
import type { AssignedTask } from '../../shared/types.js'
import { COLORS } from '../theme/colors.ts'
import { Panel } from './page.tsx'
import { TaskRows } from './TaskRows.tsx'

const SHOWN = 5

interface TeamNextProps {
  /** Others' unfinished tasks, soonest deadline first. */
  tasks: AssignedTask[]
  today: string
  onOpen: (task: AssignedTask) => void
}

export function TeamNext({ tasks, today, onOpen }: TeamNextProps) {
  if (tasks.length === 0) return null

  return (
    <Panel title="Coming up for the team" icon={<PeopleIcon />}>
      <TaskRows tasks={tasks.slice(0, SHOWN)} today={today} showPerson showProject onOpen={onOpen} />
      {tasks.length > SHOWN && (
        <Box sx={{ p: 1.5, borderTop: `1px solid ${COLORS.line}` }}>
          <Button component={Link} to="/search" fullWidth>
            See all {tasks.length} in Search
          </Button>
        </Box>
      )}
    </Panel>
  )
}
