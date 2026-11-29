import ArrowBackIcon from '@mui/icons-material/ArrowBackRounded'
import DeleteForeverIcon from '@mui/icons-material/DeleteForeverRounded'
import DeleteIcon from '@mui/icons-material/DeleteOutlineRounded'
import RestoreIcon from '@mui/icons-material/RestoreRounded'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import Typography from '@mui/material/Typography'
import { useState } from 'react'
import { Link } from 'react-router'
import type { MemberId } from '../../shared/members.js'
import type { TrashType } from '../../shared/types.js'
import { ConfirmDialog } from '../components/ConfirmDialog.tsx'
import { SectionLabel } from '../components/PageTitle.tsx'
import { EmptyState, ErrorState, Loading } from '../components/States.tsx'
import { useActions } from '../components/useActions.ts'
import { api } from '../lib/api/index.ts'
import { formatDay, todayString } from '../lib/dates.ts'
import { useMemberLookup, useTrash } from '../lib/queries.ts'

interface Item {
  type: TrashType
  id: string
  name: string
  detail: string
  deletedAt: string
  deletedBy: MemberId
  canRestore: boolean
}

const PURGE_TEXT: Record<TrashType, string> = {
  project: 'The project and all its tasks are removed. This cannot be undone.',
  task: 'The task is removed. This cannot be undone.',
  milestone: 'The milestone is removed. Its tasks stay. This cannot be undone.',
  announcement: 'The announcement is removed. This cannot be undone.',
}

export function TrashPage() {
  const trash = useTrash()
  const lookup = useMemberLookup()
  const actions = useActions()
  const [purging, setPurging] = useState<Item | null>(null)
  const [busy, setBusy] = useState(false)
  const today = todayString()

  const groups: { title: string; items: Item[] }[] = [
    {
      title: 'Projects',
      items: (trash.data?.projects ?? []).map((project) => ({
        ...project,
        type: 'project',
        detail: project.taskCount === 1 ? '1 task' : `${project.taskCount} tasks`,
        canRestore: true,
      })),
    },
    {
      title: 'Milestones',
      items: (trash.data?.milestones ?? []).map((milestone) => ({
        ...milestone,
        type: 'milestone',
        detail: `In ${milestone.projectName}`,
      })),
    },
    {
      title: 'Tasks',
      items: (trash.data?.tasks ?? []).map((task) => ({
        ...task,
        type: 'task',
        name: task.title,
        detail: `In ${task.projectName}`,
      })),
    },
    {
      title: 'Announcements',
      items: (trash.data?.announcements ?? []).map((item) => ({
        ...item,
        type: 'announcement',
        name: item.title,
        detail: 'Announcement',
        canRestore: true,
      })),
    },
  ]
  const isEmpty = groups.every((group) => group.items.length === 0)

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2, maxWidth: 760, mx: 'auto' }}>
      <Card sx={{ display: 'grid', justifyItems: 'start', gap: 1, p: 2 }}>
        <Button component={Link} to="/more" startIcon={<ArrowBackIcon />}>
          More
        </Button>
        <Typography variant="h1">Trash</Typography>
        <Typography sx={{ color: 'text.secondary' }}>Nothing here is removed automatically.</Typography>
      </Card>

      {trash.isPending ? (
        <Loading height={80} />
      ) : trash.isError ? (
        <ErrorState error={trash.error} onRetry={() => void trash.refetch()} />
      ) : isEmpty ? (
        <EmptyState icon={<DeleteIcon />} title="The trash is empty" text="Deleted items appear here." />
      ) : (
        groups
          .filter((group) => group.items.length > 0)
          .map((group) => (
            <Box component="section" key={group.title} sx={{ display: 'grid', gap: 1.5 }}>
              <SectionLabel>{group.title}</SectionLabel>
              {group.items.map((item) => (
                <Card key={item.id} sx={{ p: 2, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1.5 }}>
                  <Box sx={{ flex: '1 1 240px', minWidth: 0 }}>
                    <Typography sx={{ fontWeight: 500, overflowWrap: 'anywhere' }}>{item.name}</Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary', overflowWrap: 'anywhere' }}>
                      {item.detail} · Deleted by {lookup(item.deletedBy).shortName} on{' '}
                      {formatDay(todayString(new Date(item.deletedAt)), today)}
                    </Typography>
                    {!item.canRestore && (
                      <Typography variant="body2" sx={{ color: 'warning.main' }}>
                        Restore or unarchive its project first.
                      </Typography>
                    )}
                  </Box>
                  <Box sx={{ display: 'flex', gap: 1, ml: 'auto' }}>
                    <Button
                      variant="outlined"
                      startIcon={<RestoreIcon />}
                      disabled={!item.canRestore}
                      onClick={() =>
                        void actions.run(() => api.restore(item.type, item.id), { text: `Restored “${item.name}”` })
                      }
                    >
                      Restore
                    </Button>
                    <Button color="error" startIcon={<DeleteForeverIcon />} onClick={() => setPurging(item)}>
                      Delete forever
                    </Button>
                  </Box>
                </Card>
              ))}
            </Box>
          ))
      )}

      {purging && (
        <ConfirmDialog
          title={`Delete “${purging.name}” forever?`}
          text={PURGE_TEXT[purging.type]}
          confirmLabel="Delete forever"
          busy={busy}
          onClose={() => setPurging(null)}
          onConfirm={async () => {
            setBusy(true)
            await actions.run(() => api.purge(purging.type, purging.id), { text: 'Deleted forever' })
            setBusy(false)
            setPurging(null)
          }}
        />
      )}
    </Box>
  )
}
