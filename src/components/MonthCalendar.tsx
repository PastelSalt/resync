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
import Typography from '@mui/material/Typography'
import dayjs from 'dayjs'
import { useState } from 'react'
import type { Milestone, Task } from '../../shared/types.js'
import { itemsByDate, monthWeeks, shiftMonth, type CalendarItem } from '../lib/calendar.ts'
import { openingDate } from '../lib/gantt.ts'
import { bands } from '../lib/people.ts'
import { useMemberLookup } from '../lib/queries.ts'
import { dueState } from '../lib/status.ts'
import { BORDER, COLORS, doneFill, RADIUS, SMALL_TEXT } from '../theme/colors.ts'

/** How many items a day box lists before "+2 more". */
const SHOWN = 3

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
  // Opens where the chart does: this month, or where the work is.
  const [month, setMonth] = useState(() => openingDate(tasks, today).slice(0, 7))
  /** The day listed under a phone's grid. */
  const [picked, setPicked] = useState('')
  /** The full day being listed over a larger grid. */
  const [full, setFull] = useState<{ date: string; anchor: HTMLElement } | null>(null)
  const lookup = useMemberLookup()
  const dates = itemsByDate(tasks, milestones, targetDate)
  const itemsOn = (date: string) => dates.get(date) ?? []
  const weeks = monthWeeks(month)

  const inMonth = (date: string) => date.startsWith(month)
  const chosen = inMonth(picked)
    ? picked
    : inMonth(today)
      ? today
      : ([...dates.keys()].sort().find(inMonth) ?? `${month}-01`)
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

  const dots = (items: CalendarItem[]) => (
    <Box component="span" aria-hidden sx={{ display: 'flex', alignItems: 'center', gap: '2px', height: 10 }}>
      {items.slice(0, SHOWN).map((item) =>
        item.kind === 'task' ? (
          <Box
            key={keyOf(item)}
            component="span"
            sx={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              border: `1px solid ${COLORS.textSecondary}`,
              background: bands(item.task.assigneeIds.map((id) => lookup(id).color.hex)),
              opacity: item.task.status === 'done' ? 0.45 : 1,
            }}
          />
        ) : (
          <FlagIcon
            key={keyOf(item)}
            sx={{ fontSize: 10, color: item.kind === 'target' ? COLORS.overdue : COLORS.greenText }}
          />
        ),
      )}
      {items.length > SHOWN && (
        <Box component="span" sx={{ fontSize: SMALL_TEXT, lineHeight: '10px' }}>
          +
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
          {compact ? dayjs(`${month}-01`).format('MMM YYYY') : title}
        </Typography>
        <IconButton aria-label="Previous month" onClick={() => setMonth(shiftMonth(month, -1))}>
          <PreviousIcon />
        </IconButton>
        <Button
          onClick={() => {
            setMonth(today.slice(0, 7))
            setPicked(today)
          }}
        >
          Today
        </Button>
        <IconButton aria-label="Next month" onClick={() => setMonth(shiftMonth(month, 1))}>
          <NextIcon />
        </IconButton>
      </Box>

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
                      height: compact ? 52 : 112,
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
                        onClick={() => {
                          setPicked(date)
                          setMonth(date.slice(0, 7))
                        }}
                        sx={{
                          width: '100%',
                          height: 52,
                          flexDirection: 'column',
                          justifyContent: 'center',
                          gap: 0.25,
                          ...(date === chosen && { boxShadow: `inset 0 0 0 2px ${COLORS.outline}` }),
                          '&.Mui-focusVisible': { outlineOffset: -3 },
                        }}
                      >
                        {number(date)}
                        {dots(items)}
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
