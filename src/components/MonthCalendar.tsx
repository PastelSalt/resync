// A month at a time: what is due on each day of a project.
import PreviousIcon from '@mui/icons-material/ChevronLeftRounded'
import NextIcon from '@mui/icons-material/ChevronRightRounded'
import DoneIcon from '@mui/icons-material/CheckRounded'
import FlagIcon from '@mui/icons-material/FlagRounded'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import ButtonBase from '@mui/material/ButtonBase'
import IconButton from '@mui/material/IconButton'
import Popover from '@mui/material/Popover'
import { useTheme } from '@mui/material/styles'
import useMediaQuery from '@mui/material/useMediaQuery'
import Typography from '@mui/material/Typography'
import dayjs from 'dayjs'
import { useState } from 'react'
import type { Milestone, Task } from '../../shared/types.js'
import {
  deadlines,
  itemsByDate,
  monthWeeks,
  openingView,
  shiftMonth,
  type CalendarItem,
  type Deadline,
} from '../lib/calendar.ts'
import { addDays } from '../lib/dates.ts'
import { bands } from '../lib/people.ts'
import { useMemberLookup } from '../lib/queries.ts'
import { dueState } from '../lib/status.ts'
import { BORDER, COLORS, doneFill, RADIUS, SMALL_TEXT } from '../theme/colors.ts'

/** How many items a day box lists before "+2 more". */
const SHOWN = 3
/** How many deadlines "Next up" lists. */
const NEXT = 5

interface MonthCalendarProps {
  /** The tasks to place, already filtered by person. */
  tasks: Task[]
  milestones: Milestone[]
  targetDate: string | null
  today: string
  archived: boolean
  /** Phones: dots in the day boxes, with the chosen day listed underneath. */
  compact: boolean
  onOpen: (task: Task) => void
  /** Left out for archived projects, which cannot be changed. */
  onMilestone?: (milestone: Milestone) => void
}

const keyOf = (item: CalendarItem) =>
  item.kind === 'task' ? item.task.id : item.kind === 'milestone' ? item.milestone.id : 'target'

const dayName = (date: string) => dayjs(date).format('dddd, MMM D')

const countText = (count: number) => (count === 0 ? 'nothing due' : count === 1 ? '1 item' : `${count} items`)

/** One task, milestone or the target date, as a line. */
function Item({
  item,
  today,
  archived,
  onOpen,
  onMilestone,
}: { item: CalendarItem } & Pick<MonthCalendarProps, 'today' | 'archived' | 'onOpen' | 'onMilestone'>) {
  const lookup = useMemberLookup()
  const line = {
    width: '100%',
    minWidth: 0,
    minHeight: 28,
    '@media (pointer: coarse)': { minHeight: 44 },
    justifyContent: 'flex-start',
    gap: 0.5,
    px: 0.75,
    borderRadius: RADIUS.bar,
    fontSize: SMALL_TEXT,
    textAlign: 'left',
  } as const
  const text = (value: string) => (
    <Box component="span" sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
      {value}
    </Box>
  )

  if (item.kind === 'target') {
    return (
      <Box title="Target date" sx={{ ...line, display: 'flex', alignItems: 'center', color: COLORS.overdue }}>
        <FlagIcon aria-hidden sx={{ fontSize: 16 }} />
        {text('Target date')}
      </Box>
    )
  }
  if (item.kind === 'milestone') {
    const { milestone } = item
    return (
      <ButtonBase
        disabled={!onMilestone}
        onClick={() => onMilestone?.(milestone)}
        title={`Milestone: ${milestone.name}`}
        aria-label={`Milestone: ${milestone.name}`}
        sx={{ ...line, border: BORDER.control, fontWeight: 600 }}
      >
        <FlagIcon aria-hidden sx={{ fontSize: 16, color: COLORS.greenText }} />
        {text(milestone.name)}
      </ButtonBase>
    )
  }

  const { task } = item
  const people = task.assigneeIds.map(lookup)
  const done = task.status === 'done'
  const overdue = dueState(task, today, archived) === 'overdue'
  const label = [task.title, ...people.map((person) => person.shortName), done && 'Done', overdue && 'Overdue']
    .filter(Boolean)
    .join(', ')
  return (
    <ButtonBase
      onClick={() => onOpen(task)}
      title={label}
      aria-label={label}
      sx={{
        ...line,
        border: overdue
          ? `2px solid ${COLORS.overdueOutline}`
          : `1.5px solid ${people.length > 1 ? COLORS.textSecondary : people[0].color.edge}`,
        background: bands(people.map(({ color }) => (done ? doneFill(color.hex) : color.hex))),
        color: done ? COLORS.doneText : COLORS.onMember,
      }}
    >
      {done && <DoneIcon aria-hidden sx={{ fontSize: 16 }} />}
      {text(task.title)}
    </ButtonBase>
  )
}

/** When a deadline is, in words. */
function whenText(date: string, today: string) {
  if (date < today) return `Overdue · ${dayjs(date).format('MMM D')}`
  if (date === today) return 'Today'
  if (date === addDays(today, 1)) return 'Tomorrow'
  return dayjs(date).format('ddd, MMM D')
}

/** What the boxes in the grid look like. */
function Legend() {
  const sample = (look: object) => (
    <Box aria-hidden component="span" sx={{ width: 22, height: 14, borderRadius: '4px', ...look }} />
  )
  const flag = (color: string) => <FlagIcon aria-hidden sx={{ fontSize: 16, color }} />
  const entries = [
    [sample({ bgcolor: '#A6D3EE', border: '1.5px solid #4794C2' }), 'Task, in its person’s color'],
    [flag(COLORS.greenText), 'Milestone'],
    [flag(COLORS.overdue), 'Target date'],
    [<DoneIcon key="done" aria-hidden sx={{ fontSize: 16 }} />, 'Done'],
    [sample({ border: `2px solid ${COLORS.overdueOutline}` }), 'Overdue'],
  ] as const
  return (
    <Box
      component="ul"
      aria-label="Key"
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        columnGap: 2,
        rowGap: 0.25,
        m: 0,
        px: { xs: 1.5, sm: 2 },
        pb: 1,
        listStyle: 'none',
        fontSize: SMALL_TEXT,
        color: 'text.secondary',
      }}
    >
      {entries.map(([picture, text]) => (
        <Box component="li" key={text} sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
          {picture}
          {text}
        </Box>
      ))}
    </Box>
  )
}

export function MonthCalendar({
  tasks,
  milestones,
  targetDate,
  today,
  archived,
  compact,
  onOpen,
  onMilestone,
}: MonthCalendarProps) {
  const [opening] = useState(() => openingView(tasks, milestones, today))
  const [month, setMonth] = useState(opening.month)
  /** The day listed under a phone's grid: at first, that of the next deadline. */
  const [picked, setPicked] = useState(opening.date)
  /** The full day being listed over a larger grid. */
  const [full, setFull] = useState<{ date: string; anchor: HTMLElement } | null>(null)
  const theme = useTheme()
  /** Wide screens list what is next beside the grid, others above it, and phones below. */
  const beside = useMediaQuery(theme.breakpoints.up('lg'), { noSsr: true })
  const next: Deadline[] = deadlines(tasks, milestones).slice(0, NEXT)
  const dates = itemsByDate(tasks, milestones, targetDate)
  const itemsOn = (date: string) => dates.get(date) ?? []
  const weeks = monthWeeks(month)

  const inMonth = (date: string) => date.startsWith(month)
  // The grid also shows a few days of the months beside it, which can be chosen.
  const chosen = weeks.flat().includes(picked)
    ? picked
    : inMonth(today)
      ? today
      : ([...dates.keys()].sort().find(inMonth) ?? `${month}-01`)
  /** Moving to another month forgets the chosen day. */
  const turn = (by: number) => {
    setMonth(shiftMonth(month, by))
    setPicked('')
  }
  const title = dayjs(`${month}-01`).format('MMMM YYYY')
  const itemProps = {
    today,
    archived,
    onMilestone,
    onOpen: (task: Task) => {
      setFull(null)
      onOpen(task)
    },
  }
  const list = (items: CalendarItem[]) =>
    items.map((item) => <Item key={keyOf(item)} item={item} {...itemProps} />)

  const number = (date: string) => (
    <Box
      component="span"
      aria-hidden
      sx={{
        display: 'inline-grid',
        placeItems: 'center',
        minWidth: 28,
        height: 28,
        borderRadius: RADIUS.pill,
        fontSize: SMALL_TEXT,
        ...(date === today
          ? { bgcolor: COLORS.primary, color: COLORS.onPrimary, fontWeight: 600 }
          : { color: inMonth(date) ? COLORS.text : COLORS.textSecondary }),
      }}
    >
      {Number(date.slice(8))}
    </Box>
  )

  /** On phones: how many things a day holds, colored by how urgent they are. */
  const mark = (items: CalendarItem[]) => {
    const late = items.some((item) => item.kind === 'task' && dueState(item.task, today, archived) === 'overdue')
    const finished = items.every((item) => item.kind === 'task' && item.task.status === 'done')
    const flagged = items.some((item) => item.kind !== 'task')
    return (
      <Box
        component="span"
        aria-hidden
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '2px',
          height: 18,
          visibility: items.length > 0 ? 'visible' : 'hidden',
          px: '5px',
          borderRadius: RADIUS.pill,
          fontSize: SMALL_TEXT,
          fontWeight: 600,
          lineHeight: 1,
          border: `1.5px solid ${late ? COLORS.overdueOutline : finished ? COLORS.cardOutline : COLORS.primary}`,
          bgcolor: late ? COLORS.overdueSoft : finished ? 'transparent' : COLORS.selected,
          color: late ? COLORS.overdue : finished ? COLORS.textSecondary : COLORS.selectedText,
        }}
      >
        {flagged && <FlagIcon sx={{ fontSize: 12 }} />}
        {finished && <DoneIcon sx={{ fontSize: 12 }} />}
        {items.length}
      </Box>
    )
  }

  const upcoming = (
    <Box
      component="section"
      aria-label="Next up"
      sx={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr)',
        alignContent: 'start',
        gap: 0.75,
        p: 1.5,
        borderTop: `1px solid ${COLORS.line}`,
        ...(beside && { width: 280, flexShrink: 0, borderLeft: `1px solid ${COLORS.line}` }),
      }}
    >
      <Typography variant="h3" component="h3">
        Next up
      </Typography>
      {next.length === 0 ? (
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Nothing left to do.
        </Typography>
      ) : (
        <Box
          component="ul"
          sx={{
            m: 0,
            p: 0,
            listStyle: 'none',
            display: 'grid',
            gap: 0.75,
            // Above the grid they share the width, to keep the month near the top.
            gridTemplateColumns: beside || compact ? 'minmax(0, 1fr)' : 'repeat(auto-fill, minmax(200px, 1fr))',
          }}
        >
          {next.map((item) => (
            <Box component="li" key={keyOf(item)} sx={{ minWidth: 0 }}>
              <Box
                sx={{
                  fontSize: SMALL_TEXT,
                  fontWeight: 600,
                  color: item.date < today ? COLORS.overdue : 'text.secondary',
                }}
              >
                {whenText(item.date, today)}
              </Box>
              <Item item={item} {...itemProps} />
            </Box>
          ))}
        </Box>
      )}
    </Box>
  )

  return (
    <Box component="section" aria-label="Month">
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: { xs: 0.5, sm: 1 },
          p: { xs: 0.75, sm: 1.5 },
        }}
      >
        <Typography variant="h3" component="h2" aria-live="polite" sx={{ flex: 1, pl: 0.5 }}>
          {/* Shortened on phones, to stay on one line. */}
          {compact ? dayjs(`${month}-01`).format('MMM YYYY') : `Deadlines · ${title}`}
        </Typography>
        <IconButton aria-label="Previous month" onClick={() => turn(-1)}>
          <PreviousIcon />
        </IconButton>
        <Button
          onClick={() => {
            setMonth(today.slice(0, 7))
            setPicked(today)
          }}
        >
          {/* Not “Today”, which the chart's button above already says. */}
          {compact ? 'Today' : 'This month'}
        </Button>
        <IconButton aria-label="Next month" onClick={() => turn(1)}>
          <NextIcon />
        </IconButton>
      </Box>

      {!compact && <Legend />}

      <Box sx={{ display: 'flex', flexDirection: beside ? 'row' : 'column' }}>
        {!beside && !compact && upcoming}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Box
            component="table"
            aria-label={`Due dates in ${title}`}
            sx={{ width: '100%', tableLayout: 'fixed', borderCollapse: 'collapse' }}
          >
            <thead>
              <tr>
                {weeks[0].map((date) => (
                  <Box
                    component="th"
                    scope="col"
                    key={date}
                    abbr={dayjs(date).format('dddd')}
                    sx={{
                      py: 0.5,
                      borderTop: `1px solid ${COLORS.line}`,
                      fontSize: SMALL_TEXT,
                      fontWeight: 600,
                      color: 'text.secondary',
                    }}
                  >
                    {dayjs(date).format('ddd')}
                  </Box>
                ))}
              </tr>
            </thead>
            <tbody>
              {weeks.map((week) => (
                <tr key={week[0]}>
                  {week.map((date, day) => {
                    const items = itemsOn(date)
                    const weekend = day === 0 || day === 6
                    return (
                      <Box
                        component="td"
                        key={date}
                        data-date={date}
                        sx={{
                          verticalAlign: 'top',
                          // Weeks with nothing due take half the height.
                          height: compact ? 56 : week.some((day) => itemsOn(day).length > 0) ? 104 : 48,
                          p: compact ? 0 : 0.5,
                          border: `1px solid ${COLORS.line}`,
                          '&:first-of-type': { borderLeft: 0 },
                          '&:last-of-type': { borderRight: 0 },
                          bgcolor: weekend ? COLORS.weekend : undefined,
                        }}
                      >
                        {compact ? (
                          <ButtonBase
                            aria-label={`${dayName(date)}: ${countText(items.length)}`}
                            aria-pressed={date === chosen}
                            onClick={() => setPicked(date)}
                            sx={{
                              width: '100%',
                              height: 56,
                              flexDirection: 'column',
                              justifyContent: 'center',
                              gap: 0.25,
                              ...(date === chosen && { boxShadow: `inset 0 0 0 2px ${COLORS.outline}` }),
                              '&.Mui-focusVisible': { outlineOffset: -3 },
                            }}
                          >
                            {number(date)}
                            {mark(items)}
                          </ButtonBase>
                        ) : (
                          <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 0.25 }}>
                            <Box sx={{ justifySelf: 'end' }}>
                              {number(date)}
                              <Box component="span" sx={hidden}>
                                {dayName(date)}
                              </Box>
                            </Box>
                            {/* A day with one item too many shows them all rather than "+1 more". */}
                            {list(items.length > SHOWN + 1 ? items.slice(0, SHOWN) : items)}
                            {items.length > SHOWN + 1 && (
                              <ButtonBase
                                aria-haspopup="dialog"
                                aria-label={`${items.length - SHOWN} more on ${dayName(date)}`}
                                onClick={(event) => setFull({ date, anchor: event.currentTarget })}
                                sx={{
                                  minHeight: 28,
                                  borderRadius: RADIUS.bar,
                                  fontSize: SMALL_TEXT,
                                  fontWeight: 600,
                                  color: COLORS.greenText,
                                }}
                              >
                                +{items.length - SHOWN} more
                              </ButtonBase>
                            )}
                          </Box>
                        )}
                      </Box>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </Box>

          {compact && (
            <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 0.75, p: 1.5 }}>
              <Typography sx={{ fontWeight: 600 }}>{dayName(chosen)}</Typography>
              {itemsOn(chosen).length === 0 ? (
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  Nothing due.
                </Typography>
              ) : (
                list(itemsOn(chosen))
              )}
            </Box>
          )}
        </Box>
        {beside && upcoming}
        {/* Phones see the grid first: it already opens on the next deadline. */}
        {compact && !beside && upcoming}
      </Box>
      {compact && <Legend />}

      <Popover
        open={Boolean(full)}
        anchorEl={full?.anchor}
        onClose={() => setFull(null)}
        anchorOrigin={{ vertical: 'center', horizontal: 'center' }}
        transformOrigin={{ vertical: 'center', horizontal: 'center' }}
        slotProps={{
          paper: {
            role: 'dialog',
            'aria-label': full ? dayName(full.date) : undefined,
            sx: { width: 280, p: 1.5, border: BORDER.card, borderRadius: RADIUS.control, boxShadow: 'none' },
          },
        }}
      >
        {full && (
          <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 0.75 }}>
            <Typography sx={{ fontWeight: 600 }}>{dayName(full.date)}</Typography>
            {list(itemsOn(full.date))}
          </Box>
        )}
      </Popover>
    </Box>
  )
}

/** Read aloud but not shown. */
const hidden = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  overflow: 'hidden',
  clipPath: 'inset(50%)',
  whiteSpace: 'nowrap',
} as const
