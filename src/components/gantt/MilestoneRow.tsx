// A milestone's own chart row: its name, and a bar filled by the share of tasks done.
import ExpandIcon from '@mui/icons-material/ExpandMoreRounded'
import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import IconButton from '@mui/material/IconButton'
import { daysBetween } from '../../lib/dates.ts'
import type { GanttRange } from '../../lib/gantt.ts'
import type { MilestoneGroup } from '../../lib/milestones.ts'
import { COLORS, faded, RADIUS, SMALL_TEXT } from '../../theme/colors.ts'
import { MilestoneMenu, type MilestoneActions } from '../MilestoneMenu.tsx'
import { milestoneLook } from '../milestoneStyle.ts'
import { STATUS_STYLE } from '../statusStyle.ts'
import { cellSx, columns, ellipsis } from './nameColumn.ts'
import { clampLines } from '../clamp.ts'
import { isWide, type GanttLayout } from './sizes.ts'

const BAR_HEIGHT = 12
const DIAMOND = 14

interface MilestoneRowProps {
  group: MilestoneGroup
  layout: GanttLayout
  nameWidth: number
  today: string
  archived: boolean
  range: GanttRange
  dayWidth: number
  actions?: MilestoneActions
  onToggle: (group: MilestoneGroup) => void
  /** A dragged task would be dropped here. */
  targeted?: boolean
  height: number
}

function Timeline({
  group,
  today,
  archived,
  range,
  dayWidth,
  height,
}: Omit<MilestoneRowProps, 'layout' | 'nameWidth' | 'onToggle' | 'targeted'>) {
  const { milestone, state, done, total } = group
  if (!milestone) return null
  const { name, count, due } = milestoneLook(group, today, archived)
  // Both the bar and the diamond end where the due date ends.
  const end = (daysBetween(range.start, milestone.dueDate) + 1) * dayWidth
  const first = group.start && group.start < milestone.dueDate ? group.start : milestone.dueDate
  const left = daysBetween(range.start, first) * dayWidth
  const warning = state === 'overdue' || state === 'soon' ? STATUS_STYLE[state] : null
  const edge = warning?.outline ?? COLORS.primary
  const label = `${name}: ${count.toLowerCase()}, ${state === 'done' ? 'done' : due.toLowerCase()}`

  return (
    <Box role="img" aria-label={label} title={label}>
      {total > 0 && (
        <Box
          sx={{
            position: 'absolute',
            left,
            width: end - left,
            top: (height - 1 - BAR_HEIGHT) / 2,
            height: BAR_HEIGHT,
            border: `2px solid ${edge}`,
            borderRadius: RADIUS.pill,
            bgcolor: COLORS.surface,
            overflow: 'hidden',
          }}
        >
          <Box sx={{ width: `${(done / total) * 100}%`, height: '100%', bgcolor: COLORS.primary }} />
        </Box>
      )}
      <Box
        data-testid="milestone-diamond"
        sx={{
          position: 'absolute',
          left: end - DIAMOND / 2,
          top: (height - 1 - DIAMOND) / 2,
          width: DIAMOND,
          height: DIAMOND,
          transform: 'rotate(45deg)',
          borderRadius: '3px',
          border: `2px solid ${edge}`,
          bgcolor: state === 'done' ? COLORS.primary : (warning?.background ?? COLORS.surface),
        }}
      />
    </Box>
  )
}

export function MilestoneRow(props: MilestoneRowProps) {
  const { group, layout, nameWidth, today, archived, actions, onToggle, targeted, height } = props
  const nameBackground = targeted ? COLORS.selected : COLORS.soft
  const { name, Icon, color, shortDate } = milestoneLook(group, today, archived)
  const flagged = group.state === 'overdue' || group.state === 'soon'
  // In words where there is room.
  const share = group.total === 0 ? 'No tasks' : `${group.done}${isWide(layout) ? ' of ' : '/'}${group.total}`
  const tally = group.milestone ? share : ''
  const arrow = <ExpandIcon aria-hidden sx={{ transform: group.folded ? 'rotate(-90deg)' : 'none' }} />
  const toggleLabel = `${group.folded ? 'Open' : 'Fold'} ${name}`

  return (
    <Box
      data-group={group.key}
      sx={{
        display: 'flex',
        height,
        borderBottom: `1px solid ${COLORS.line}`,
        backgroundColor: faded(COLORS.primary, targeted ? 25 : 6),
      }}
    >
      {isWide(layout) ? (
        <Box
          sx={{
            ...cellSx(nameWidth, nameBackground),
            display: 'grid',
            gridTemplateColumns: columns(layout),
            alignItems: 'center',
          }}
        >
          <IconButton
            aria-label={toggleLabel}
            aria-expanded={!group.folded}
            onClick={() => onToggle(group)}
            sx={{ justifySelf: 'center' }}
          >
            {arrow}
          </IconButton>
          {/* The name runs across the title and progress columns. */}
          <Box sx={{ gridColumn: 'span 2', display: 'flex', alignItems: 'center', gap: 0.5, minWidth: 0 }}>
            <ButtonBase
              onClick={() => onToggle(group)}
              tabIndex={-1}
              title={name}
              sx={{
                flex: 1,
                height: 40,
                '@media (pointer: coarse)': { height: 44 },
                minWidth: 0,
                justifyContent: 'flex-start',
                gap: 0.75,
                borderRadius: RADIUS.control,
              }}
            >
              {Icon && <Icon aria-hidden sx={{ color, fontSize: 18 }} />}
              <Box component="span" sx={{ ...ellipsis, fontWeight: 600 }}>
                {name}
              </Box>
              <Box component="span" sx={{ fontSize: SMALL_TEXT, color: 'text.secondary' }}>
                {tally}
              </Box>
            </ButtonBase>
            {group.milestone && actions && <MilestoneMenu small milestone={group.milestone} {...actions} />}
          </Box>
          <Box
            sx={{
              justifySelf: 'end',
              pr: 1.5,
              fontSize: SMALL_TEXT,
              fontWeight: 600,
              whiteSpace: 'nowrap',
              color: flagged ? color : 'text.secondary',
            }}
          >
            {shortDate}
          </Box>
        </Box>
      ) : (
        <Box sx={{ ...cellSx(nameWidth, nameBackground), display: 'flex', alignItems: 'center' }}>
          <ButtonBase
            aria-label={toggleLabel}
            aria-expanded={!group.folded}
            onClick={() => onToggle(group)}
            title={name}
            sx={{
              flex: 1,
              minWidth: 0,
              height: '100%',
              justifyContent: 'flex-start',
              gap: 0.25,
              pl: 0.25,
              pr: 1,
              textAlign: 'left',
              '&.Mui-focusVisible': { outlineOffset: -3 },
            }}
          >
            {arrow}
            <Box component="span" sx={{ minWidth: 0, display: 'grid', fontSize: SMALL_TEXT, lineHeight: 1.3 }}>
              <Box
                component="span"
                sx={{
                  ...ellipsis,
                  fontWeight: 600,
                  ...(layout === 'phone' && { ...clampLines(2), whiteSpace: 'normal', overflowWrap: 'anywhere' }),
                }}
              >
                {name}
              </Box>
              {group.milestone && (
                <Box component="span" sx={{ ...ellipsis, color: flagged ? color : 'text.secondary' }}>
                  {tally} · {shortDate}
                </Box>
              )}
            </Box>
          </ButtonBase>
          {/* Phones and tablets use the Tasks tab for the menu. */}
          {layout === 'slim' && group.milestone && actions && (
            <MilestoneMenu small milestone={group.milestone} {...actions} />
          )}
        </Box>
      )}
      <Box sx={{ position: 'relative', flex: 1 }}>
        <Timeline {...props} />
      </Box>
    </Box>
  )
}
