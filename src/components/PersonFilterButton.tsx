// Chooses whose tasks the project shows.
import ExpandIcon from '@mui/icons-material/ExpandMoreRounded'
import PeopleIcon from '@mui/icons-material/PeopleAltRounded'
import PersonIcon from '@mui/icons-material/PersonRounded'
import Button from '@mui/material/Button'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import { useState, type ReactNode } from 'react'
import { MEMBERS, type MemberId } from '../../shared/members.js'
import type { PersonFilter } from '../lib/overview.ts'
import { useMemberLookup } from '../lib/queries.ts'
import { COLORS } from '../theme/colors.ts'
import { MemberAvatar } from './Member.tsx'

interface PersonFilterButtonProps {
  value: PersonFilter
  /** Phones show only the picture, to keep the toolbar on one line. */
  compact: boolean
  onChange: (next: PersonFilter) => void
}

export function PersonFilterButton({ value, compact, onChange }: PersonFilterButtonProps) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const lookup = useMemberLookup()

  const label = value === 'all' ? 'Everyone' : value === 'me' ? 'Only me' : lookup(value).shortName
  const icon =
    value === 'all' ? <PeopleIcon /> : value === 'me' ? <PersonIcon /> : <MemberAvatar id={value as MemberId} size={24} />

  const item = (key: PersonFilter, text: string, picture: ReactNode) => (
    <MenuItem
      key={key}
      selected={key === value}
      onClick={() => {
        setAnchor(null)
        onChange(key)
      }}
    >
      <ListItemIcon>{picture}</ListItemIcon>
      <ListItemText>{text}</ListItemText>
    </MenuItem>
  )

  return (
    <>
      <Button
        aria-label={`Showing: ${label}. Change whose tasks show`}
        aria-haspopup="menu"
        onClick={(event) => setAnchor(event.currentTarget)}
        sx={{
          gap: 0.5,
          minWidth: 0,
          ...(value !== 'all' && { backgroundColor: COLORS.selected, color: COLORS.selectedText }),
        }}
      >
        {icon}
        {!compact && label}
        <ExpandIcon fontSize="small" />
      </Button>
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)}>
        {item('all', 'Everyone', <PeopleIcon />)}
        {item('me', 'Only me', <PersonIcon />)}
        {MEMBERS.map((member) => item(member.id, lookup(member.id).shortName, <MemberAvatar id={member.id} size={24} />))}
      </Menu>
    </>
  )
}
