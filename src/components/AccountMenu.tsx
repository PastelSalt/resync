// The signed-in person at the foot of the sidebar: More, the tutorial and signing out.
import LogoutIcon from '@mui/icons-material/LogoutRounded'
import GuideIcon from '@mui/icons-material/MenuBookRounded'
import ThemeIcon from '@mui/icons-material/PaletteRounded'
import MoreIcon from '@mui/icons-material/SettingsRounded'
import UnfoldIcon from '@mui/icons-material/UnfoldMoreRounded'
import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Divider from '@mui/material/Divider'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import { useState } from 'react'
import { Link, useLocation } from 'react-router'
import type { MemberId } from '../../shared/members.js'
import { useMemberLookup } from '../lib/queries.ts'
import { COLORS, RADIUS, SMALL_TEXT } from '../theme/colors.ts'
import { MemberAvatar } from './Member.tsx'
import { sectionOf } from './nav.ts'
import { useSignOut } from './useSignOut.ts'

interface AccountMenuProps {
  memberId: MemberId
  /** Only the picture, for the folded sidebar. */
  compact: boolean
  /** Closes the drawer once something is chosen. */
  onChoose: () => void
}

export function AccountMenu({ memberId, compact, onChoose }: AccountMenuProps) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const member = useMemberLookup()(memberId)
  const signOut = useSignOut(memberId)
  const { pathname } = useLocation()
  const current = sectionOf(pathname) === 'account'

  function close() {
    setAnchor(null)
    onChoose()
  }

  return (
    <>
      <ButtonBase
        aria-label={`Account: ${member.name}. Appearance, more, tutorial and sign out`}
        aria-haspopup="menu"
        onClick={(event) => setAnchor(event.currentTarget)}
        sx={{
          width: '100%',
          minHeight: 56,
          gap: 1.25,
          px: compact ? 0 : 1,
          justifyContent: compact ? 'center' : 'flex-start',
          textAlign: 'left',
          borderRadius: RADIUS.control,
          border: `2px solid ${current ? COLORS.outline : 'transparent'}`,
          bgcolor: current ? COLORS.selected : 'transparent',
          '&:hover': { bgcolor: current ? COLORS.selected : COLORS.soft },
        }}
      >
        <MemberAvatar id={memberId} size={36} />
        {!compact && (
          <>
            <Box component="span" sx={{ flex: 1, minWidth: 0, display: 'grid' }}>
              <Box
                component="span"
                sx={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
              >
                {member.name}
              </Box>
              <Box component="span" sx={{ fontSize: SMALL_TEXT, color: 'text.secondary' }}>
                Signed in
              </Box>
            </Box>
            <UnfoldIcon aria-hidden sx={{ color: 'primary.main' }} />
          </>
        )}
      </ButtonBase>

      <Menu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'top', horizontal: 'left' }}
        transformOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        slotProps={{ paper: { sx: { minWidth: 232 } } }}
      >
        <MenuItem component={Link} to="/more#appearance" onClick={close}>
          <ListItemIcon>
            <ThemeIcon />
          </ListItemIcon>
          <ListItemText>Appearance</ListItemText>
        </MenuItem>
        <MenuItem component={Link} to="/more" selected={pathname === '/more'} onClick={close}>
          <ListItemIcon>
            <MoreIcon />
          </ListItemIcon>
          <ListItemText>More</ListItemText>
        </MenuItem>
        <MenuItem component={Link} to="/guide" selected={pathname === '/guide'} onClick={close}>
          <ListItemIcon>
            <GuideIcon />
          </ListItemIcon>
          <ListItemText>Tutorial</ListItemText>
        </MenuItem>
        <Divider />
        <MenuItem
          onClick={() => {
            close()
            void signOut()
          }}
        >
          <ListItemIcon>
            <LogoutIcon />
          </ListItemIcon>
          <ListItemText>Sign out</ListItemText>
        </MenuItem>
      </Menu>
    </>
  )
}
