import HistoryIcon from '@mui/icons-material/HistoryRounded'
import HomeIcon from '@mui/icons-material/HomeRounded'
import MenuIcon from '@mui/icons-material/MenuRounded'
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
import Chip from '@mui/material/Chip'
import Container from '@mui/material/Container'
import Paper from '@mui/material/Paper'
import Toolbar from '@mui/material/Toolbar'
import { useEffect, type ReactNode } from 'react'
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
  { to: '/search', label: 'Search', icon: <SearchIcon /> },
  { to: '/history', label: 'History', icon: <HistoryIcon /> },
  { to: '/more', label: 'More', icon: <MenuIcon /> },
]

function section(path: string) {
  if (path.startsWith('/search')) return '/search'
  if (path.startsWith('/history')) return '/history'
  if (path.startsWith('/more') || path.startsWith('/trash')) return '/more'
  return '/'
}

const currentPage = {
  backgroundColor: COLORS.selected,
  color: COLORS.selectedText,
  '&:hover': { backgroundColor: COLORS.selected },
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

  const newCount = active === '/history' ? 0 : fresh.length
  const badge = (to: string, content: ReactNode) =>
    to === '/history' && newCount > 0 ? (
      <Badge badgeContent={newCount} max={9} color="primary">
        {content}
      </Badge>
    ) : (
      content
    )
  const navLabel = (to: string, label: string) =>
    to === '/history' && newCount > 0 ? `${label}, ${newCount} new` : undefined

  return (
    <Box sx={{ minHeight: '100dvh', pb: { xs: 'calc(68px + env(safe-area-inset-bottom))', sm: 0 } }}>
      <AppBar
        position="sticky"
        color="transparent"
        elevation={0}
        sx={{ bgcolor: 'background.paper', borderBottom: BORDER.card, pt: 'env(safe-area-inset-top)' }}
      >
        <Toolbar sx={{ gap: 1 }}>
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
            <Box component="nav" sx={{ display: 'flex', gap: 1, ml: 3 }}>
              {NAV.map((item) => (
                <Button
                  key={item.to}
                  component={Link}
                  to={item.to}
                  aria-current={active === item.to ? 'page' : undefined}
                  aria-label={navLabel(item.to, item.label)}
                  sx={active === item.to ? currentPage : undefined}
                >
                  {badge(item.to, <Box component="span" sx={{ px: 0.5 }}>{item.label}</Box>)}
                </Button>
              ))}
            </Box>
          )}

          <Box sx={{ flex: 1 }} />

          {isSampleData && <Chip label="Sample data" size="small" />}
          <ButtonBase
            component={Link}
            to="/more"
            aria-label={`You are ${member.name}. Change name or color`}
            sx={{
              display: 'flex',
              gap: 1,
              minHeight: 44,
              minWidth: 44,
              justifyContent: 'center',
              pl: { sm: 0.5 },
              pr: { sm: 1.5 },
              borderRadius: RADIUS.pill,
              border: { sm: BORDER.control },
              fontWeight: 500,
            }}
          >
            <MemberAvatar id={memberId} />
            {!phone && <span>{member.shortName}</span>}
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
          <BottomNavigation showLabels value={active} sx={{ height: 68, bgcolor: 'transparent' }}>
            {NAV.map((item) => (
              <BottomNavigationAction
                key={item.to}
                value={item.to}
                label={item.label}
                aria-label={navLabel(item.to, item.label)}
                icon={badge(item.to, item.icon)}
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
