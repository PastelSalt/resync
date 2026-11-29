import TaskIcon from '@mui/icons-material/AddTaskRounded'
import DeleteIcon from '@mui/icons-material/DeleteOutlineRounded'
import EditIcon from '@mui/icons-material/EditRounded'
import MoreIcon from '@mui/icons-material/MoreVertRounded'
import IconButton from '@mui/material/IconButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import { useState, type ReactNode } from 'react'
import type { Milestone } from '../../shared/types.js'

export interface MilestoneActions {
  onAddTask: (milestone: Milestone) => void
  onEdit: (milestone: Milestone) => void
  onDelete: (milestone: Milestone) => void
}

interface MilestoneMenuProps extends MilestoneActions {
  milestone: Milestone
  /** A smaller button, for a chart row. */
  small?: boolean
}

export function MilestoneMenu({ milestone, small, onAddTask, onEdit, onDelete }: MilestoneMenuProps) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)

  const item = (label: string, icon: ReactNode, onClick: (milestone: Milestone) => void) => (
    <MenuItem
      key={label}
      onClick={() => {
        setAnchor(null)
        onClick(milestone)
      }}
    >
      <ListItemIcon>{icon}</ListItemIcon>
      <ListItemText>{label}</ListItemText>
    </MenuItem>
  )

  return (
    <>
      <IconButton
        aria-label={`Options for ${milestone.name}`}
        onClick={(event) => setAnchor(event.currentTarget)}
        sx={
          small
            ? {
                width: 36,
                height: 36,
                minWidth: 36,
                minHeight: 36,
                '@media (pointer: coarse)': { width: 44, height: 44, minWidth: 44, minHeight: 44 },
              }
            : undefined
        }
      >
        <MoreIcon />
      </IconButton>
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)}>
        {item('Add task', <TaskIcon />, onAddTask)}
        {item('Edit', <EditIcon />, onEdit)}
        {item('Delete', <DeleteIcon />, onDelete)}
      </Menu>
    </>
  )
}
