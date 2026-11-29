import FolderIcon from '@mui/icons-material/FolderRounded'
import HomeIcon from '@mui/icons-material/HomeRounded'
import MenuIcon from '@mui/icons-material/MenuRounded'
import BellIcon from '@mui/icons-material/NotificationsRounded'
import PeopleIcon from '@mui/icons-material/PeopleAltRounded'
import SearchIcon from '@mui/icons-material/SearchRounded'
import WifiOffIcon from '@mui/icons-material/WifiOffRounded'
import Alert from '@mui/material/Alert'
import AppBar from '@mui/material/AppBar'
import Badge from '@mui/material/Badge'
import BottomNavigation from '@mui/material/BottomNavigation'
import BottomNavigationAction from '@mui/material/BottomNavigationAction'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import ButtonBase from '@mui/material/ButtonBase'
import Container from '@mui/material/Container'
import IconButton from '@mui/material/IconButton'
import Paper from '@mui/material/Paper'
import Toolbar from '@mui/material/Toolbar'
import Typography from '@mui/material/Typography'
import { useEffect } from 'react'
import { Link, Outlet, useLocation } from 'react-router'
import type { MemberId } from '../../shared/members.js'
import { isSampleData } from '../lib/api/index.ts'
import { useOnline } from '../lib/device.ts'
import { useMemberLookup, useWhatsNew } from '../lib/queries.ts'
import { useIsPhone } from '../lib/screen.ts'
import { BORDER, COLORS, RADIUS } from '../theme/colors.ts'
import { MemberAvatar } from './Member.tsx'

const NAV = [
  { to: '/', label: 'Home', icon: <HomeIcon /> },
  { to: '/projects', label: 'Projects', icon: <FolderIcon /> },
  { to: '/team', label: 'Team', icon: <PeopleIcon /> },
  { to: '/more', label: 'More', icon: <MenuIcon /> },
]

/** The navigation item to mark, or null on pages reached from the top bar. */
function section(path: string) {
  if (path === '/') return '/'
  if (path.startsWith('/projects')) return '/projects'
  if (path.startsWith('/team')) return '/team'
  if (path.startsWith('/more') || path.startsWith('/trash')) return '/more'
  return null
}

const currentPage = {
  backgroundColor: COLORS.selected,
  borderColor: COLORS.outline,
  color: COLORS.selectedText,
  '&:hover': { backgroundColor: COLORS.selected, borderColor: COLORS.outline },
}

/** Navigation items carry an outline only when they are the current page. */
const otherPage = {
  borderColor: 'transparent',
  backgroundColor: 'transparent',
  '&:hover': { backgroundColor: COLORS.soft, borderColor: 'transparent' },
}

export function Layout({ memberId }: { memberId: MemberId }) {
  const phone = useIsPhone()
  const online = useOnline()
  const { pathname } = useLocation()
  const member = useMemberLookup()(memberId)
  const active = section(pathname)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  // On a first visit nothing counts as new; from then on, changes by others do.
  const { seenId, newestId, fresh, markSeen } = useWhatsNew(memberId)
  useEffect(() => {
    if (seenId === null && newestId !== null) markSeen()
  }, [seenId, newestId, markSeen])

  const onHistory = pathname.startsWith('/history')
  const onSearch = pathname.startsWith('/search')
  const newCount = onHistory ? 0 : fresh.length

  return (
    <Box sx={{ minHeight: '100dvh', pb: { xs: 'calc(68px + env(safe-area-inset-bottom))', sm: 0 } }}>
      <AppBar
        position="sticky"
        color="transparent"
        elevation={0}
        sx={{ bgcolor: 'background.paper', borderBottom: BORDER.card, pt: 'env(safe-area-inset-top)' }}
      >
        <Toolbar sx={{ gap: { xs: 0.5, sm: 1 } }}>
          <ButtonBase
            component={Link}
            to="/"
            sx={{ display: 'flex', gap: 1, borderRadius: RADIUS.control, minHeight: 44, pr: 1 }}
          >
            <Box component="img" src="/favicon.svg" alt="" sx={{ width: 32, height: 32 }} />
            <Box component="span" sx={{ fontSize: '1.375rem', fontWeight: 600 }}>
              Resync
            </Box>
          </ButtonBase>

          {!phone && (
            <Box component="nav" sx={{ display: 'flex', gap: 0.5, ml: 2 }}>
              {NAV.map((item) => (
                <Button
                  key={item.to}
                  component={Link}
                  to={item.to}
                  aria-current={active === item.to ? 'page' : undefined}
                  sx={active === item.to ? currentPage : otherPage}
                >
                  {item.label}
                </Button>
              ))}
            </Box>
          )}

          <Box sx={{ flex: 1 }} />

          {isSampleData && !phone && (
            <Typography variant="body2" sx={{ color: 'text.secondary', mr: 1 }}>
              Sample data
            </Typography>
          )}
          <IconButton component={Link} to="/search" aria-label="Search" sx={onSearch ? currentPage : undefined}>
            <SearchIcon />
          </IconButton>
          <IconButton
            component={Link}
            to="/history"
            aria-label={newCount > 0 ? `History, ${newCount} new` : 'History'}
            sx={onHistory ? currentPage : undefined}
          >
            <Badge badgeContent={newCount} max={9} color="primary">
              <BellIcon />
            </Badge>
          </IconButton>
          <ButtonBase
            component={Link}
            to="/more"
            aria-label={`You are ${member.name}. Change name or color`}
            sx={{ minHeight: 44, minWidth: 44, borderRadius: '50%' }}
          >
            <MemberAvatar id={memberId} />
          </ButtonBase>
        </Toolbar>
      </AppBar>

      {!online && (
        <Alert severity="warning" icon={<WifiOffIcon />} sx={{ borderRadius: 0 }}>
          You are offline. Changes may not save until the connection is back.
        </Alert>
      )}

      <Container component="main" maxWidth="xl" sx={{ py: { xs: 2, sm: 3 }, px: { xs: 2, sm: 3 } }}>
        <Outlet />
      </Container>

      {phone && (
        <Paper
          component="nav"
          square
          sx={{
            position: 'fixed',
            insetInline: 0,
            bottom: 0,
            zIndex: 'appBar',
            borderTop: BORDER.card,
            px: 0.5,
            pb: 'env(safe-area-inset-bottom)',
          }}
        >
          <BottomNavigation showLabels value={active ?? false} sx={{ height: 68, bgcolor: 'transparent' }}>
            {NAV.map((item) => (
              <BottomNavigationAction
                key={item.to}
                value={item.to}
                label={item.label}
                icon={item.icon}
                component={Link}
                to={item.to}
              />
            ))}
          </BottomNavigation>
        </Paper>
      )}
    </Box>
  )
}
