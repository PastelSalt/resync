// The shared layout of a page: its width, a banner at the top, and titled panels.
import ArrowBackIcon from '@mui/icons-material/ArrowBackRounded'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import IconButton from '@mui/material/IconButton'
import Skeleton from '@mui/material/Skeleton'
import Typography from '@mui/material/Typography'
import { useId, type ReactNode } from 'react'
import { Link } from 'react-router'
import { PALETTE } from '../../shared/palette.js'
import { useIsPhone, useIsShort } from '../lib/screen.ts'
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
        '@media (max-height: 800px)': { pt: 0, gap: 2 },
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
  /** Leave undefined while it is still loading. */
  value: number | undefined
  /** The number could not be loaded. */
  failed?: boolean
  label: string
  /** Colors the number when it needs attention and is not zero. */
  tone?: 'overdue' | 'soon'
  /** Opens the matching list. Only numbers with this look tappable. */
  to?: string
}

const figureColor = ({ value, tone }: Figure) => (tone && value ? COLORS[tone] : COLORS.selectedText)

const waiting = <Skeleton width={28} sx={{ display: 'inline-block' }} />

const unknown = <span title="Not loaded">–</span>

/** Large numbers separated by thin lines; on phones, one line of text. */
function Figures({ figures, phone }: { figures: Figure[]; phone: boolean }) {
  // Phones and short screens put each number beside its words.
  return (
    <Box
      component="ul"
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        m: 0,
        // Phones line the first number up with the title, which keeps all three on one line.
        ml: phone ? -0.5 : 0,
        p: 0,
        listStyle: 'none',
        '& > li + li': phone ? {} : { borderLeft: `2px solid ${COLORS.line}` },
      }}
    >
      {figures.map((figure) => {
        const { value, label, to } = figure
        return (
          <Box component="li" key={label} sx={{ px: phone ? 0 : 0.5 }}>
            <Box
              {...(to ? { component: Link, to } : {})}
              sx={{
                display: 'flex',
                flexDirection: phone ? 'row' : 'column',
                alignItems: 'center',
                justifyContent: 'center',
                columnGap: 0.75,
                minHeight: 44,
                minWidth: phone ? 0 : 92,
                px: phone ? 0.5 : 1,
                borderRadius: RADIUS.control,
                color: 'inherit',
                textDecoration: 'none',
                ...(to && {
                  '&:hover': { bgcolor: COLORS.surface },
                  '&:focus-visible': { outline: `3px solid ${COLORS.text}`, outlineOffset: 2 },
                }),
              }}
            >
              <Box
                component="span"
                sx={{
                  fontSize: phone ? '1.25rem' : { md: '2.25rem', xs: '1.75rem' },
                  fontWeight: 600,
                  lineHeight: 1.15,
                  color: figureColor(figure),
                }}
              >
                {value ?? (figure.failed ? unknown : waiting)}
              </Box>
              <Box
                component="span"
                sx={{
                  fontSize: SMALL_TEXT,
                  color: 'text.secondary',
                  textDecoration: to ? 'underline' : 'none',
                  textUnderlineOffset: 3,
                }}
              >
                {phone ? label.toLowerCase() : label}
              </Box>
            </Box>
          </Box>
        )
      })}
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
  /**
   * The one button phones show beside the title, in place of the other actions
   * and the line of text, so that the page's content starts higher.
   */
  phoneAction?: ReactNode
  /** Numbers on the right. Without them, a small drawing of chart bars. */
  figures?: Figure[]
  /** Extra content across the full width, such as search fields. */
  children?: ReactNode
}

export function Banner({ title, text, back, actions, phoneAction, figures, children }: BannerProps) {
  const phone = useIsPhone()
  const short = phone && phoneAction !== undefined
  /** A low screen: one band, with the buttons beside the title. */
  const low = useIsShort()

  return (
    <Card
      component="header"
      sx={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr)',
        gap: { xs: 1.5, sm: 2 },
        p: { xs: 2, sm: 3 },
        ...(short && { gap: 0.5, py: 1.5 }),
        ...(low && { gap: 1, p: 2, py: 1 }),
        background: `linear-gradient(115deg, ${COLORS.selected} 0%, ${COLORS.soft} 45%, ${COLORS.surface} 100%)`,
      }}
    >
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: short ? 0.5 : 2 }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: short || low ? 'center' : 'flex-start',
            gap: 1,
            flex: short ? '1 1 100%' : '1 1 260px',
            minWidth: 0,
          }}
        >
          {back && (
            <IconButton component={Link} to={back.to} aria-label={back.label} sx={{ ml: -1 }}>
              <ArrowBackIcon />
            </IconButton>
          )}
          <Box
            sx={{
              flex: 1,
              minWidth: 0,
              ...(low && { display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: 2 }),
            }}
          >
            <Typography
              variant="h1"
              sx={{ fontSize: { md: low ? '1.5rem' : '2.125rem' }, overflowWrap: 'anywhere' }}
            >
              {title}
            </Typography>
            {!short && text && (
              <Typography
                variant={low ? 'body2' : 'body1'}
                sx={{ color: 'text.secondary', mt: low ? 0 : 0.5 }}
              >
                {text}
              </Typography>
            )}
            {!short && actions && (
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: low ? 0 : 2, ml: low ? 'auto' : 0 }}>
                {actions}
              </Box>
            )}
          </Box>
          {short && phoneAction}
        </Box>
        {figures ? <Figures figures={figures} phone={phone || low} /> : !low && <BarArt />}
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
        bgcolor: COLORS.surface,
        overflow: 'hidden',
      }}
    >
      <Box sx={{ width: total > 0 ? `${(done / total) * 100}%` : 0, height: '100%', bgcolor: COLORS.primary }} />
    </Box>
  )
}
