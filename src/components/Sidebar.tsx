// The navigation: pages at the top, your projects, and the account at the foot.
import HomeIcon from '@mui/icons-material/HomeRounded'
import CampaignIcon from '@mui/icons-material/CampaignRounded'
import FolderIcon from '@mui/icons-material/FolderRounded'
import HistoryIcon from '@mui/icons-material/HistoryRounded'
import FoldIcon from '@mui/icons-material/MenuOpenRounded'
import UnfoldIcon from '@mui/icons-material/MenuRounded'
import PeopleIcon from '@mui/icons-material/PeopleAltRounded'
import SearchIcon from '@mui/icons-material/SearchRounded'
import Badge from '@mui/material/Badge'
import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router'
import type { MemberId } from '../../shared/members.js'
import { isSampleData } from '../lib/api/index.ts'
import { useProjects } from '../lib/queries.ts'
import { COLORS, RADIUS, SMALL_TEXT } from '../theme/colors.ts'
import { AccountMenu } from './AccountMenu.tsx'
import { sectionOf, type Section } from './nav.ts'

/** How many projects are listed for quick access. */
const LISTED = 8

/** `short` is shown under the picture when the sidebar is folded. */
const PAGES: { to: string; section: Section; label: string; short?: string; icon: ReactNode }[] = [
  { to: '/', section: 'home', label: 'Home', icon: <HomeIcon /> },
  { to: '/projects', section: 'projects', label: 'Projects', icon: <FolderIcon /> },
  { to: '/team', section: 'team', label: 'Team', icon: <PeopleIcon /> },
  { to: '/announcements', section: 'announcements', label: 'Announcements', short: 'News', icon: <CampaignIcon /> },
  { to: '/search', section: 'search', label: 'Search', icon: <SearchIcon /> },
  { to: '/history', section: 'history', label: 'History', icon: <HistoryIcon /> },
]

/** Only the current page is filled and outlined. */
const entry = (current: boolean) => ({
  width: '100%',
  minHeight: 44,
  gap: 1.5,
  justifyContent: 'flex-start',
  textAlign: 'left' as const,
  px: 1.25,
  borderRadius: RADIUS.control,
  fontWeight: current ? 600 : 500,
  color: current ? COLORS.selectedText : COLORS.text,
  border: `2px solid ${current ? COLORS.outline : 'transparent'}`,
  bgcolor: current ? COLORS.selected : 'transparent',
  '&:hover': { bgcolor: current ? COLORS.selected : COLORS.soft },
})

const ellipsis = { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }

interface SidebarProps {
  memberId: MemberId
  /** A narrow strip of icons. */
  folded: boolean
  /** Left out in the phone drawer, which closes instead of folding. */
  onToggle?: () => void
  /** Closes the drawer once something is chosen. */
  onChoose: () => void
  newCount: number
}

export function Sidebar({ memberId, folded, onToggle, onChoose, newCount }: SidebarProps) {
  const { pathname } = useLocation()
  const projects = useProjects('active')
  const listed = folded ? [] : (projects.data ?? []).slice(0, LISTED)
  const total = projects.data?.length ?? 0
  // A listed project marks its own line, otherwise the Projects entry is marked.
  const openProject = listed.find((project) => pathname === `/projects/${project.id}`)
  const section = openProject ? null : sectionOf(pathname)

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 1, p: 1.25, minHeight: 0 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: folded ? 'center' : 'space-between', gap: 1 }}>
        {!folded && (
          <ButtonBase
            component={Link}
            to="/"
            onClick={onChoose}
            sx={{ display: 'flex', gap: 1, borderRadius: RADIUS.control, minHeight: 44, px: 0.75 }}
          >
            <Box component="img" src="/favicon.svg" alt="" sx={{ width: 32, height: 32 }} />
            <Box component="span" sx={{ fontSize: '1.375rem', fontWeight: 600 }}>
              Resync
            </Box>
          </ButtonBase>
        )}
        {onToggle && (
          <IconButton
            aria-label={folded ? 'Open sidebar' : 'Fold sidebar'}
            aria-expanded={!folded}
            onClick={onToggle}
          >
            {folded ? <UnfoldIcon /> : <FoldIcon />}
          </IconButton>
        )}
      </Box>

      <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', scrollbarWidth: 'thin' }}>
        <Box component="nav" aria-label="Main" sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 0.25 }}>
          {PAGES.map((page) => {
            const current = section === page.section
            const count = page.section === 'history' ? newCount : 0
            return (
              <Tooltip key={page.to} title={folded && page.short ? page.label : ''} placement="right">
                <ButtonBase
                  component={Link}
                  to={page.to}
                  onClick={onChoose}
                  aria-current={current ? 'page' : undefined}
                  aria-label={count > 0 ? `${page.label}, ${count} new` : folded ? page.label : undefined}
                  sx={{
                    ...entry(current),
                    ...(folded && { flexDirection: 'column', justifyContent: 'center', gap: 0, px: 0, py: 0.5 }),
                  }}
                >
                  {/* No number at all when there is nothing new, or it would be read aloud as "0". */}
                  <Badge badgeContent={folded && count > 0 ? count : null} max={9} color="primary">
                    <Box component="span" sx={{ display: 'flex', color: current ? 'inherit' : COLORS.greenText }}>
                      {page.icon}
                    </Box>
                  </Badge>
                  {folded ? (
                    <Box component="span" aria-hidden sx={{ fontSize: SMALL_TEXT, lineHeight: 1.3 }}>
                      {page.short ?? page.label}
                    </Box>
                  ) : (
                    <Box component="span" sx={{ flex: 1 }}>
                      {page.label}
                    </Box>
                  )}
                  {!folded && count > 0 && (
                    <Box
                      component="span"
                      aria-hidden
                      sx={{
                        minWidth: 24,
                        px: 0.75,
                        textAlign: 'center',
                        borderRadius: RADIUS.pill,
                        bgcolor: COLORS.primary,
                        color: COLORS.onPrimary,
                        fontSize: SMALL_TEXT,
                      }}
                    >
                      {count > 9 ? '9+' : count}
                    </Box>
                  )}
                </ButtonBase>
              </Tooltip>
            )
          })}
        </Box>

        {listed.length > 0 && (
          <Box
            component="nav"
            aria-labelledby="your-projects"
            sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 0.25, mt: 2 }}
          >
            <Typography
              id="your-projects"
              variant="body2"
              component="h2"
              sx={{ fontWeight: 600, color: 'text.secondary', px: 1.25, pb: 0.25 }}
            >
              Your projects
            </Typography>
            {listed.map((project) => {
              const current = project === openProject
              return (
                <ButtonBase
                  key={project.id}
                  component={Link}
                  to={`/projects/${project.id}`}
                  onClick={onChoose}
                  title={project.name}
                  aria-current={current ? 'page' : undefined}
                  sx={{ ...entry(current), fontWeight: current ? 600 : 400 }}
                >
                  <Box component="span" sx={ellipsis}>
                    {project.name}
                  </Box>
                </ButtonBase>
              )
            })}
            {total > LISTED && (
              <ButtonBase
                component={Link}
                to="/projects"
                onClick={onChoose}
                sx={{ ...entry(false), color: COLORS.greenText, textDecoration: 'underline' }}
              >
                All projects ({total})
              </ButtonBase>
            )}
          </Box>
        )}
      </Box>

      <Box sx={{ borderTop: `1px solid ${COLORS.line}`, pt: 1 }}>
        {isSampleData && !folded && (
          <Typography variant="body2" sx={{ color: 'text.secondary', px: 1.25, pb: 0.5 }}>
            Sample data
          </Typography>
        )}
        <AccountMenu memberId={memberId} compact={folded} onChoose={onChoose} />
      </Box>
    </Box>
  )
}
