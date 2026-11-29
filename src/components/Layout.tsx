// The frame around every page: a sidebar on desktop, a menu drawer elsewhere.
import MenuIcon from '@mui/icons-material/MenuRounded'
import WifiOffIcon from '@mui/icons-material/WifiOffRounded'
import Alert from '@mui/material/Alert'
import AppBar from '@mui/material/AppBar'
import Badge from '@mui/material/Badge'
import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Container from '@mui/material/Container'
import Drawer from '@mui/material/Drawer'
import IconButton from '@mui/material/IconButton'
import Toolbar from '@mui/material/Toolbar'
import { Suspense, useEffect, useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router'
import type { MemberId } from '../../shared/members.js'
import { useOnline, useSidebarFolded } from '../lib/device.ts'
import { useWhatsNew } from '../lib/queries.ts'
import { useIsDesktop, useIsNarrowDesktop } from '../lib/screen.ts'
import { BORDER, COLORS, RADIUS } from '../theme/colors.ts'
import { PRELOAD_AFTER_MS, preloadAll } from './modules.ts'
import { pageTitle } from './nav.ts'
import { Sidebar } from './Sidebar.tsx'
import { Loading } from './States.tsx'

const SIDEBAR_WIDTH = 264
const FOLDED_WIDTH = 88

export function Layout({ memberId }: { memberId: MemberId }) {
  const desktop = useIsDesktop()
  const online = useOnline()
  const { pathname } = useLocation()
  const narrow = useIsNarrowDesktop()
  const [savedFolded, saveFolded] = useSidebarFolded(narrow)
  // On a small laptop a project folds the sidebar to give its chart room. Opening
  // it there lasts for that visit only, and the saved choice stays as it was.
  const roomy = narrow && pathname.startsWith('/projects/')
  const [openHere, setOpenHere] = useState<string | null>(null)
  const folded = roomy ? openHere !== pathname : savedFolded
  const toggleFolded = () => {
    if (roomy) setOpenHere(folded ? pathname : null)
    else saveFolded(!folded)
  }
  const [drawer, setDrawer] = useState(false)
  const [shownPath, setShownPath] = useState(pathname)

  // Moving to another page, also with the back button, closes the drawer and
  // ends a visit's opened sidebar.
  if (shownPath !== pathname) {
    setShownPath(pathname)
    setDrawer(false)
    setOpenHere(null)
  }

  useEffect(() => {
    window.scrollTo(0, 0)
    // A project page names the tab itself, once the project has loaded.
    if (!pathname.startsWith('/projects/')) document.title = pageTitle(pathname)
  }, [pathname])

  useEffect(() => {
    const timer = setTimeout(preloadAll, PRELOAD_AFTER_MS)
    return () => clearTimeout(timer)
  }, [])

  // On a first visit nothing counts as new; from then on, changes by others do.
  const { seenId, newestId, fresh, markSeen } = useWhatsNew(memberId)
  useEffect(() => {
    if (seenId === null && newestId !== null) markSeen()
  }, [seenId, newestId, markSeen])

  const newCount = pathname.startsWith('/history') ? 0 : fresh.length
  const width = folded ? FOLDED_WIDTH : SIDEBAR_WIDTH

  return (
    <Box sx={{ minHeight: '100dvh', display: 'flex', flexDirection: desktop ? 'row' : 'column' }}>
      {/* Keyboard users can jump over the navigation. */}
      <ButtonBase
        component="a"
        href="#content"
        sx={{
          position: 'fixed',
          left: 8,
          top: -80,
          zIndex: 'tooltip',
          minHeight: 44,
          px: 2,
          border: BORDER.control,
          borderRadius: RADIUS.control,
          bgcolor: COLORS.surface,
          fontWeight: 600,
          '&:focus-visible': { top: 8 },
        }}
      >
        Skip to content
      </ButtonBase>

      {desktop ? (
        <Box
          component="aside"
          sx={{
            width,
            flexShrink: 0,
            position: 'sticky',
            top: 0,
            height: '100dvh',
            bgcolor: COLORS.surface,
            borderRight: BORDER.card,
          }}
        >
          <Sidebar
            memberId={memberId}
            folded={folded}
            onToggle={toggleFolded}
            onChoose={() => {}}
            newCount={newCount}
          />
        </Box>
      ) : (
        <>
          <AppBar
            position="sticky"
            color="transparent"
            elevation={0}
            sx={{ bgcolor: 'background.paper', borderBottom: BORDER.card, pt: 'env(safe-area-inset-top)' }}
          >
            <Toolbar variant="dense" sx={{ gap: 1, minHeight: 56 }}>
              <IconButton
                edge="start"
                aria-label={newCount > 0 ? `Open menu, ${newCount} new in history` : 'Open menu'}
                aria-expanded={drawer}
                onClick={() => setDrawer(true)}
              >
                <Badge variant="dot" invisible={newCount === 0} color="primary">
                  <MenuIcon />
                </Badge>
              </IconButton>
              <ButtonBase
                component={Link}
                to="/"
                sx={{ display: 'flex', gap: 1, borderRadius: RADIUS.control, minHeight: 44, pr: 1 }}
              >
                <Box component="img" src="/favicon.svg" alt="" sx={{ width: 28, height: 28 }} />
                <Box component="span" sx={{ fontSize: '1.25rem', fontWeight: 600 }}>
                  Resync
                </Box>
              </ButtonBase>
            </Toolbar>
          </AppBar>
          <Drawer
            open={drawer}
            onClose={() => setDrawer(false)}
            slotProps={{
              paper: {
                'aria-label': 'Menu',
                sx: {
                  width: 'min(300px, 85vw)',
                  borderRight: BORDER.card,
                  pt: 'env(safe-area-inset-top)',
                  pb: 'env(safe-area-inset-bottom)',
                },
              },
            }}
          >
            <Sidebar
              memberId={memberId}
              folded={false}
              onChoose={() => setDrawer(false)}
              newCount={newCount}
            />
          </Drawer>
        </>
      )}

      <Box sx={{ flex: 1, minWidth: 0 }}>
        {!online && (
          <Alert severity="warning" icon={<WifiOffIcon />} sx={{ borderRadius: 0 }}>
            You are offline. Changes may not save until the connection is back.
          </Alert>
        )}

        <Container
          component="main"
          id="content"
          tabIndex={-1}
          maxWidth="xl"
          sx={{
            py: { xs: 2, sm: 3 },
            px: { xs: 2, sm: 3 },
            pb: 'calc(24px + env(safe-area-inset-bottom))',
            '@media (min-width: 600px) and (max-height: 800px)': { pt: 1.5 },
            '&:focus': { outline: 'none' },
          }}
        >
          <Suspense fallback={<Loading rows={2} height={160} />}>
            <Outlet />
          </Suspense>
        </Container>
      </Box>
    </Box>
  )
}
