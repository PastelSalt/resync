// The shared layout of a page: its width, a banner at the top, and titled panels.
import ArrowBackIcon from '@mui/icons-material/ArrowBackRounded'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import { useId, type ReactNode } from 'react'
import { Link } from 'react-router'
import { PALETTE } from '../../shared/palette.js'
import { COLORS, RADIUS, SMALL_TEXT } from '../theme/colors.ts'

/** The page's column. */
export function Page({ children, width = 1200 }: { children: ReactNode; width?: number }) {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr)',
        alignContent: 'start',
        gap: { xs: 2, md: 3 },
        maxWidth: width,
        mx: 'auto',
        pt: { md: 1 },
      }}
    >
      {children}
    </Box>
  )
}

/** A few chart bars in member colors, where a banner has no numbers to show. */
function BarArt() {
  const bars = [
    { color: PALETTE[0], left: 0, width: 104 },
    { color: PALETTE[1], left: 44, width: 132 },
    { color: PALETTE[2], left: 96, width: 88 },
    { color: PALETTE[3], left: 140, width: 76 },
  ]
  return (
    <Box aria-hidden sx={{ display: { xs: 'none', md: 'grid' }, gap: 1, width: 220, flexShrink: 0 }}>
      {bars.map(({ color, left, width }) => (
        <Box
          key={color.key}
          sx={{
            ml: `${left}px`,
            width: Math.min(width, 220 - left),
            height: 14,
            borderRadius: RADIUS.pill,
            bgcolor: color.hex,
            border: `1.5px solid ${color.edge}`,
          }}
        />
      ))}
    </Box>
  )
}

export interface Figure {
  value: number
  label: string
  /** Colors the number when it needs attention and is not zero. */
  tone?: 'overdue' | 'soon'
}

/** Large numbers separated by thin lines, without boxes of their own. */
function Figures({ figures }: { figures: Figure[] }) {
  return (
    <Box component="dl" sx={{ display: 'flex', m: 0, width: { xs: '100%', sm: 'auto' } }}>
      {figures.map(({ value, label, tone }) => (
        <Box
          key={label}
          sx={{
            display: 'flex',
            flexDirection: 'column-reverse',
            alignItems: 'center',
            flex: { xs: 1, sm: 'none' },
            minWidth: { sm: 92 },
            px: 1,
            '& + &': { borderLeft: `2px solid ${COLORS.line}` },
          }}
        >
          <Box component="dt" sx={{ fontSize: SMALL_TEXT, color: 'text.secondary', textAlign: 'center' }}>
            {label}
          </Box>
          <Box
            component="dd"
            sx={{
              m: 0,
              fontSize: { xs: '1.75rem', md: '2.25rem' },
              fontWeight: 600,
              lineHeight: 1.15,
              color: tone && value > 0 ? COLORS[tone] : COLORS.selectedText,
            }}
          >
            {value}
          </Box>
        </Box>
      ))}
    </Box>
  )
}

interface BannerProps {
  title: string
  /** One line about the page. */
  text?: ReactNode
  /** Where the back arrow leads, for pages reached from another. */
  back?: { to: string; label: string }
  actions?: ReactNode
  /** Numbers on the right. Without them, a small drawing of chart bars. */
  figures?: Figure[]
  /** Extra content across the full width, such as search fields. */
  children?: ReactNode
}

export function Banner({ title, text, back, actions, figures, children }: BannerProps) {
  return (
    <Card
      component="header"
      sx={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr)',
        gap: 2,
        p: { xs: 2, sm: 3 },
        background: `linear-gradient(115deg, ${COLORS.selected} 0%, ${COLORS.soft} 45%, ${COLORS.white} 100%)`,
      }}
    >
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, flex: '1 1 260px', minWidth: 0 }}>
          {back && (
            <IconButton component={Link} to={back.to} aria-label={back.label} sx={{ ml: -1 }}>
              <ArrowBackIcon />
            </IconButton>
          )}
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="h1" sx={{ fontSize: { md: '2.125rem' }, overflowWrap: 'anywhere' }}>
              {title}
            </Typography>
            {text && <Typography sx={{ color: 'text.secondary', mt: 0.5 }}>{text}</Typography>}
            {actions && <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 2 }}>{actions}</Box>}
          </Box>
        </Box>
        {figures ? <Figures figures={figures} /> : <BarArt />}
      </Box>
      {children}
    </Card>
  )
}

interface PanelProps {
  title: string
  icon?: ReactNode
  /** A count or button at the end of the heading. */
  extra?: ReactNode
  children: ReactNode
}

/** A card with its own heading. */
export function Panel({ title, icon, extra, children }: PanelProps) {
  const id = useId()
  return (
    <Card component="section" aria-labelledby={id} sx={{ overflow: 'hidden' }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.25,
          minHeight: 60,
          px: 2,
          py: 1,
          borderBottom: `1px solid ${COLORS.line}`,
        }}
      >
        {icon && (
          <Box aria-hidden sx={{ display: 'flex', color: 'primary.main' }}>
            {icon}
          </Box>
        )}
        <Typography id={id} variant="h3" component="h2" sx={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
          {title}
        </Typography>
        {extra}
      </Box>
      {children}
    </Card>
  )
}

/** A thin bar showing how much of something is done. */
export function ProgressBar({ done, total, label }: { done: number; total: number; label: string }) {
  return (
    <Box
      role="img"
      aria-label={label}
      sx={{
        height: 12,
        borderRadius: RADIUS.pill,
        border: `2px solid ${COLORS.primary}`,
        bgcolor: COLORS.white,
        overflow: 'hidden',
      }}
    >
      <Box sx={{ width: total > 0 ? `${(done / total) * 100}%` : 0, height: '100%', bgcolor: COLORS.primary }} />
    </Box>
  )
}
