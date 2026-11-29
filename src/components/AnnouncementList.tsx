// Announcements as rows, each with its own menu. Used by Home and their page.
import ArchiveIcon from '@mui/icons-material/ArchiveRounded'
import DeleteIcon from '@mui/icons-material/DeleteOutlineRounded'
import EditIcon from '@mui/icons-material/EditRounded'
import MoreIcon from '@mui/icons-material/MoreVertRounded'
import UnarchiveIcon from '@mui/icons-material/UnarchiveRounded'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'
import { useState, type ReactNode } from 'react'
import type { Announcement } from '../../shared/types.js'
import { dayHeading, todayString } from '../lib/dates.ts'
import { withoutEmptyLines } from '../lib/links.ts'
import { useMemberLookup } from '../lib/queries.ts'
import { useIsPhone } from '../lib/screen.ts'
import { BORDER, COLORS, RADIUS } from '../theme/colors.ts'
import { AnnouncementDialog } from './AnnouncementDialog.tsx'
import { clampLines, quietButton, useClipped } from './clamp.ts'
import { LinkedText } from './LinkedText.tsx'
import { MemberAvatar } from './Member.tsx'
import { useActions } from './useActions.ts'

interface RowProps {
  announcement: Announcement
  /** A card of its own, topped with its writer's color. */
  card?: boolean
  onEdit: () => void
}

function AnnouncementRow({ announcement, card, onEdit }: RowProps) {
  const author = useMemberLookup()(announcement.authorId)
  const actions = useActions()
  const phone = useIsPhone()
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const [open, setOpen] = useState(false)
  const archived = Boolean(announcement.archivedAt)
  const { title, body } = announcement
  const [titleRef, titleClipped] = useClipped(title)
  // A short preview skips empty lines, so that it shows words.
  const preview = open ? body : withoutEmptyLines(body)
  const [bodyRef, bodyClipped] = useClipped(preview)
  const long = open || titleClipped || bodyClipped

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
    <Box
      component="li"
      sx={{
        display: 'flex',
        gap: 1,
        pl: 2,
        pr: 1,
        py: 1.5,
        ...(card
          ? {
              border: BORDER.card,
              borderTop: `8px solid ${author.color.hex}`,
              borderRadius: RADIUS.card,
              bgcolor: COLORS.surface,
            }
          : { '& + &': { borderTop: `1px solid ${COLORS.line}` } }),
      }}
    >
      <Box sx={{ flex: 1, minWidth: 0, display: 'grid', justifyItems: 'start', gap: 0.5, py: 0.5 }}>
        <Typography
          ref={titleRef}
          variant="h3"
          // A note of its own sits right under the page title.
          component={card ? 'h2' : 'h3'}
          sx={{ overflowWrap: 'anywhere', ...(!open && clampLines(2)) }}
        >
          {title}
        </Typography>
        {body && (
          <Typography
            ref={bodyRef}
            sx={{
              whiteSpace: 'pre-line',
              overflowWrap: 'anywhere',
              ...(!open && clampLines(phone ? 2 : 3)),
            }}
          >
            <LinkedText text={preview} />
          </Typography>
        )}
        {long && (
          <Button aria-expanded={open} onClick={() => setOpen(!open)} sx={quietButton}>
            {open ? 'Show less' : 'Read more'}
          </Button>
        )}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
          <MemberAvatar id={announcement.authorId} size={24} />
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {author.shortName} · {dayHeading(announcement.createdAt, todayString())}
            {announcement.editedAt && ' · Edited'}
          </Typography>
        </Box>
      </Box>

      <IconButton aria-label={`Options for ${title}`} onClick={(event) => setAnchor(event.currentTarget)}>
        <MoreIcon />
      </IconButton>
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)}>
        {!archived && item('Edit', <EditIcon />, onEdit)}
        {item(
          archived ? 'Unarchive' : 'Archive',
          archived ? <UnarchiveIcon /> : <ArchiveIcon />,
          () => void actions.setAnnouncementArchived(announcement, !archived),
        )}
        {item('Delete', <DeleteIcon />, () => void actions.deleteAnnouncement(announcement))}
      </Menu>
    </Box>
  )
}

interface ListProps {
  announcements: Announcement[]
  /** Side by side as notes, instead of rows in one card. */
  cards?: boolean
}

export function AnnouncementList({ announcements, cards }: ListProps) {
  // Held here so the form stays open even if its row leaves the list.
  const [editing, setEditing] = useState<Announcement | null>(null)

  return (
    <>
      <Box
        component="ul"
        sx={{
          m: 0,
          p: 0,
          listStyle: 'none',
          ...(cards && {
            display: 'grid',
            gap: { xs: 2, md: 3 },
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 360px), 1fr))',
          }),
        }}
      >
        {announcements.map((announcement) => (
          <AnnouncementRow
            key={announcement.id}
            announcement={announcement}
            card={cards}
            onEdit={() => setEditing(announcement)}
          />
        ))}
      </Box>
      {editing && <AnnouncementDialog announcement={editing} onClose={() => setEditing(null)} />}
    </>
  )
}
