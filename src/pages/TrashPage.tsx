import DeleteForeverIcon from '@mui/icons-material/DeleteForeverRounded'
import DeleteIcon from '@mui/icons-material/DeleteOutlineRounded'
import RestoreIcon from '@mui/icons-material/RestoreRounded'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import Typography from '@mui/material/Typography'
import type { MemberId } from '../../shared/members.js'
import type { TrashType } from '../../shared/types.js'
import { clampLines } from '../components/clamp.ts'
import { Banner, Page } from '../components/page.tsx'
import { SectionLabel } from '../components/PageTitle.tsx'
import { EmptyState, ErrorState, Loading } from '../components/States.tsx'
import { useActions } from '../components/useActions.ts'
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

export function TrashPage() {
  const trash = useTrash()
  const lookup = useMemberLookup()
  const actions = useActions()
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
    <Page>
      <Banner title="Trash" text="Nothing here is removed automatically." back={{ to: '/more', label: 'Back to More' }} />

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
              <Box
                sx={{
                  display: 'grid',
                  gap: { xs: 1.5, md: 2 },
                  gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 420px), 1fr))',
                }}
              >
              {group.items.map((item) => (
                <Card key={item.id} sx={{ p: 2, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1.5 }}>
                  <Box sx={{ flex: '1 1 240px', minWidth: 0 }}>
                    <Typography sx={{ ...clampLines(2), fontWeight: 500, overflowWrap: 'anywhere' }}>
                      {item.name}
                    </Typography>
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
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 1, ml: 'auto', '& .MuiButton-root': { whiteSpace: 'nowrap' } }}>
                    <Button
                      variant="outlined"
                      startIcon={<RestoreIcon />}
                      disabled={!item.canRestore}
                      onClick={() => void actions.restore(item.type, item.id, item.name)}
                    >
                      Restore
                    </Button>
                    <Button color="error" startIcon={<DeleteForeverIcon />} onClick={() => void actions.purge(item.type, item.id, item.name)}>
                      Delete forever
                    </Button>
                  </Box>
                </Card>
              ))}
              </Box>
            </Box>
          ))
      )}
    </Page>
  )
}
