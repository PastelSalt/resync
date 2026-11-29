import ArchiveIcon from '@mui/icons-material/ArchiveRounded'
import DeleteIcon from '@mui/icons-material/DeleteOutlineRounded'
import DownloadIcon from '@mui/icons-material/DownloadRounded'
import EditIcon from '@mui/icons-material/EditRounded'
import FlagIcon from '@mui/icons-material/FlagRounded'
import HistoryIcon from '@mui/icons-material/HistoryRounded'
import MoreIcon from '@mui/icons-material/MoreVertRounded'
import UnarchiveIcon from '@mui/icons-material/UnarchiveRounded'
import IconButton from '@mui/material/IconButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import type { Project } from '../../shared/types.js'
import { ConfirmDialog } from './ConfirmDialog.tsx'
import { ProjectDialog } from './ProjectDialog.tsx'
import { useActions } from './useActions.ts'

interface ProjectMenuProps {
  project: Project
  /** Called once the project has moved to the trash. */
  onDeleted?: () => void
  /** Offered here on phones, where there is no room for a button. */
  onAddMilestone?: () => void
}

export function ProjectMenu({ project, onDeleted, onAddMilestone }: ProjectMenuProps) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const [dialog, setDialog] = useState<'edit' | 'delete' | null>(null)
  const [deleting, setDeleting] = useState(false)
  const actions = useActions()
  const navigate = useNavigate()
  const archived = Boolean(project.archivedAt)

  const item = (label: string, icon: ReactNode, onClick: () => void) => (
    <MenuItem
      key={label}
      onClick={() => {
        setAnchor(null)
        onClick()
      }}
    >
      <ListItemIcon>{icon}</ListItemIcon>
      <ListItemText>{label}</ListItemText>
    </MenuItem>
  )

  return (
    <>
      <IconButton aria-label={`Options for ${project.name}`} onClick={(event) => setAnchor(event.currentTarget)}>
        <MoreIcon />
      </IconButton>
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)}>
        {!archived && onAddMilestone && item('Add milestone', <FlagIcon />, onAddMilestone)}
        {!archived && item('Edit', <EditIcon />, () => setDialog('edit'))}
        {item(
          archived ? 'Unarchive' : 'Archive',
          archived ? <UnarchiveIcon /> : <ArchiveIcon />,
          () => void actions.setArchived(project, !archived),
        )}
        {item('Export tasks (CSV)', <DownloadIcon />, () => void actions.exportTasks(project.id))}
        {item('History', <HistoryIcon />, () => navigate(`/history?project=${project.id}`))}
        {item('Delete', <DeleteIcon />, () => setDialog('delete'))}
      </Menu>

      {dialog === 'edit' && <ProjectDialog project={project} onClose={() => setDialog(null)} />}
      {dialog === 'delete' && (
        <ConfirmDialog
          title={`Delete “${project.name}”?`}
          text="The project and its tasks move to the trash. You can restore them from there."
          confirmLabel="Delete project"
          busy={deleting}
          onClose={() => setDialog(null)}
          onConfirm={async () => {
            setDeleting(true)
            const deleted = await actions.deleteProject(project)
            setDeleting(false)
            setDialog(null)
            if (deleted) onDeleted?.()
          }}
        />
      )}
    </>
  )
}
