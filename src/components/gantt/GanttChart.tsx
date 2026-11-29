// One scrolling grid for names and bars, so rows always line up. The date header
// stays at the top and the name column stays at the left.
import FlagIcon from '@mui/icons-material/FlagRounded'
import Box from '@mui/material/Box'
import Portal from '@mui/material/Portal'
import dayjs from 'dayjs'
import {
  Fragment,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type Ref,
} from 'react'
import type { Progress } from '../../../shared/progress.js'
import type { Milestone, Task } from '../../../shared/types.js'
import { daysBetween, weekday } from '../../lib/dates.ts'
import {
  DAY_WIDTH,
  ganttRange,
  monthSegments,
  openingDate,
  rangeDates,
  todayOffset,
  type TaskDates,
  type Zoom,
} from '../../lib/gantt.ts'
import { groupKey, NO_MILESTONE, withDropTargets, type MilestoneGroup } from '../../lib/milestones.ts'
import { BORDER, COLORS, faded, RADIUS, SMALL_TEXT } from '../../theme/colors.ts'
import type { MilestoneActions } from '../MilestoneMenu.tsx'
import { GanttBar } from './GanttBar.tsx'
import { MilestoneRow } from './MilestoneRow.tsx'
import { NameCell, NameHeader } from './NameCell.tsx'
import { ellipsis } from './nameColumn.ts'
import { chartColumns, HEADER_HEIGHT, rowHeight, type Device } from './sizes.ts'
import { useChartHeight } from './useChartHeight.ts'
import { usePan } from './usePan.ts'
import { useRowDrag } from './useRowDrag.ts'

export interface GanttHandle {
  scrollToToday: () => void
  /** Moves most of a screen of dates back (-1) or on (1). */
  pan: (direction: -1 | 1) => void
}

interface GanttChartProps {
  ref?: Ref<GanttHandle>
  /** The rows of a project without milestones. */
  tasks: Task[]
  /** Given instead when the project has milestones. */
  groups?: MilestoneGroup[]
  milestoneActions?: MilestoneActions
  onToggle: (group: MilestoneGroup) => void
  today: string
  archived: boolean
  zoom: Zoom
  device: Device
  /**
   * On computers: 'window' fills the screen below the chart's top and scrolls
   * inside; 'content' shows every row and lets the page scroll.
   */
  fit?: 'window' | 'content'
  /** For tasks that need others first, the titles still unfinished. */
  waiting: Map<string, string[]>
  /** When the whole project is due, drawn as a flagged line. */
  targetDate: string | null
  onOpen: (task: Task) => void
  onStatus: (task: Task, status: Progress) => void
  /** Asks about and saves the dates of a dragged bar. Resolves true when saved. */
  onDates: (task: Task, dates: TaskDates) => Promise<boolean>
  /** Asks about and saves a task dragged to a milestone. Resolves true when saved. */
  onMilestone: (task: Task, from: Milestone | null, to: Milestone | null) => Promise<boolean>
}

/** Puts today a third of the way into the visible dates. */
function todayScroll(element: HTMLElement, todayAt: number, nameWidth: number) {
  return Math.max(0, todayAt - (element.clientWidth - nameWidth) / 3)
}

const MONTH_HEIGHT = 26
/** The widest the label of a dragged task gets. */
const MOVE_LABEL_WIDTH = 280
/** How long a moved row stays tinted, so it can be found after sorting. */
const MOVED_MS = 2500

export function GanttChart({
  ref,
  tasks,
  groups,
  milestoneActions,
  onToggle,
  today,
  archived,
  zoom,
  device,
  fit,
  targetDate,
  waiting,
  onOpen,
  onStatus,
  onDates,
  onMilestone,
}: GanttChartProps) {
  const scroller = useRef<HTMLDivElement>(null)
  const shown = groups ? groups.flatMap((group) => (group.folded ? [] : group.tasks)) : tasks
  // A milestone reaches from its first task to its due date, even while folded.
  const spans = (groups ?? []).flatMap(({ milestone, start, state }) =>
    milestone
      ? [
          {
            startDate: start && start < milestone.dueDate ? start : milestone.dueDate,
            deadline: milestone.dueDate,
            finished: state === 'done',
          },
        ]
      : [],
  )
  const range = ganttRange([...shown, ...spans], today, zoom, targetDate)
  const dates = rangeDates(range)
  // The room the chart has, measured. The window is only a first guess.
  const [room, setRoom] = useState(() => window.innerWidth - 300)
  const { layout, nameWidth } = chartColumns(device, room)
  const dayWidth = zoom === 'project' ? Math.max(2, (room - nameWidth) / range.days) : DAY_WIDTH[zoom]
  const height = rowHeight(device)
  /** Weeks between date labels, so that they never run into each other. */
  const labelEvery = Math.ceil(56 / (dayWidth * 7))
  const timelineWidth = range.days * dayWidth
  const todayAt = todayOffset(range.start, today, dayWidth)
  const opening = openingDate([...shown, ...spans.filter((span) => !span.finished)], today)
  const openingAt = daysBetween(range.start, opening) * dayWidth
  // Where the first Monday falls, so that week lines and weekend tints line up.
  const mondayAt = ((8 - weekday(range.start)) % 7) * dayWidth
  const weekWidth = dayWidth * 7
  // The line sits at the end of the target day.
  const targetAt = targetDate ? (daysBetween(range.start, targetDate) + 1) * dayWidth : null

  useLayoutEffect(() => {
    const element = scroller.current
    if (!element) return
    const measure = () => setRoom(element.clientWidth)
    // Once before the first paint, then on every change of size.
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  // The chart goes to its opening date when first shown, on a new zoom or screen
  // size, and when other tasks are shown. A change of dates leaves the view where
  // it is, even when the chart's range grows or shrinks.
  const shownIds = [...shown.map((task) => task.id), ...(groups ?? []).map((group) => group.key)]
    .sort()
    .join()
  const view = useRef<{ start: string; ids: string; opening: string; dayWidth: number; nameWidth: number }>(null)
  useLayoutEffect(() => {
    const element = scroller.current
    if (!element) return
    const before = view.current
    view.current = { start: range.start, ids: shownIds, opening, dayWidth, nameWidth }
    const reopen =
      !before ||
      before.dayWidth !== dayWidth ||
      before.nameWidth !== nameWidth ||
      (before.ids !== shownIds && before.opening !== opening)
    if (reopen) {
      element.scrollLeft =
        opening === today ? todayScroll(element, todayAt, nameWidth) : Math.max(0, openingAt - dayWidth)
    } else {
      element.scrollLeft += daysBetween(range.start, before.start) * dayWidth
    }
  }, [range.start, shownIds, opening, today, todayAt, openingAt, dayWidth, nameWidth])

  const [moved, setMoved] = useState<{ id: string } | null>(null)
  useEffect(() => {
    if (!moved) return
    const timer = setTimeout(() => setMoved(null), MOVED_MS)
    return () => clearTimeout(timer)
  }, [moved])
  const maxHeight = useChartHeight(scroller, fit)
  const startPan = usePan(nameWidth)
  const drop = (task: Task, next: TaskDates) =>
    onDates(task, next).then((saved) => {
      if (saved) setMoved({ id: task.id })
    })

  const movable = device === 'desktop' && !archived && Boolean(groups?.some((group) => group.milestone))
  const rowDrag = useRowDrag(scroller, (dragged, key) => {
    // The task as it is now: someone may have changed it during the drag.
    const task = shown.find((item) => item.id === dragged.id)
    if (!task || !groups || key === groupKey(task)) return
    const milestoneOf = (wanted: string) => groups.find((group) => group.key === wanted)?.milestone ?? null
    const to = milestoneOf(key)
    if (key !== NO_MILESTONE && !to) return
    void onMilestone(task, milestoneOf(groupKey(task)), to).then((saved) => {
      if (saved) setMoved({ id: task.id })
    })
  })
  const dragged = rowDrag.drag
  const rows = groups && dragged ? withDropTargets(groups) : groups
  const targetName = dragged?.target
    ? (rows?.find((group) => group.key === dragged.target)?.milestone?.name ?? 'No milestone')
    : null

  const taskRow = (task: Task, indent: boolean, group?: string) => (
    <Box
      key={task.id}
      data-group={group}
      sx={{
        display: 'flex',
        height,
        borderBottom: `1px solid ${COLORS.line}`,
        '&:last-of-type': { borderBottom: 0 },
        // The tint follows the pointer from the name across to the dates.
        '@media (hover: hover)': {
          '&:hover': { backgroundColor: faded(COLORS.primary, 8) },
          '&:hover .gantt-name': { backgroundColor: COLORS.soft },
          '&:hover .row-grip': { opacity: 1 },
        },
        ...(dragged && dragged.target === group && {
          '&, &:hover': { backgroundColor: faded(COLORS.primary, 15) },
          '& .gantt-name, &:hover .gantt-name': { backgroundColor: COLORS.selected },
        }),
        ...(dragged?.task.id === task.id && { opacity: 0.5 }),
        ...(moved?.id === task.id && {
          '&, &:hover': { backgroundColor: faded(COLORS.primary, 15) },
          '& .gantt-name, &:hover .gantt-name': { backgroundColor: COLORS.selected },
        }),
      }}
    >
      <NameCell
        task={task}
        layout={layout}
        nameWidth={nameWidth}
        today={today}
        archived={archived}
        indent={indent}
        onOpen={onOpen}
        onStatus={onStatus}
        waiting={waiting.get(task.id)}
        onGrip={movable ? (event) => rowDrag.start(task, event) : undefined}
      />
      <Box sx={{ position: 'relative', width: timelineWidth, flexShrink: 0 }}>
        <GanttBar
          task={task}
          today={today}
          archived={archived}
          range={range}
          dayWidth={dayWidth}
          nameWidth={nameWidth}
          scroller={scroller}
          // Too narrow a day cannot be placed by hand.
          draggable={device === 'desktop' && dayWidth >= 8}
          rowHeight={height}
          onOpen={onOpen}
          onDrop={drop}
        />
      </Box>
    </Box>
  )

  useImperativeHandle(ref, () => ({
    scrollToToday: () => {
      const element = scroller.current
      element?.scrollTo({ left: todayScroll(element, todayAt, nameWidth), behavior: 'smooth' })
    },
    pan: (direction) => {
      const element = scroller.current
      element?.scrollBy({ left: direction * (element.clientWidth - nameWidth) * 0.8, behavior: 'smooth' })
    },
  }))

  return (
    <Box
      ref={scroller}
      role="region"
      aria-label="Gantt chart"
      tabIndex={0}
      onPointerDown={startPan}
      sx={{
        overflow: 'auto',
        isolation: 'isolate',
        // On a low screen it still fits under the top bar.
        maxHeight: maxHeight ?? {
          xs: 'max(min(320px, calc(100dvh - 80px)), calc(100dvh - 290px))',
          sm: 'max(min(320px, calc(100dvh - 80px)), calc(100dvh - 360px))',
        },
        // The dates can be taken hold of and moved with a mouse.
        '@media (hover: hover)': { cursor: 'grab', '& .gantt-name, & .gantt-head': { cursor: 'default' } },
        bgcolor: 'background.paper',
        overscrollBehaviorX: 'contain',
        // The chart keeps its own place when its range changes.
        overflowAnchor: 'none',
        scrollbarWidth: 'thin',
        scrollbarColor: `${COLORS.cardOutline} transparent`,
        '&:focus-visible': { outline: `3px solid ${COLORS.text}`, outlineOffset: -3 },
        ...(dragged && { userSelect: 'none', '&, & *': { cursor: 'grabbing !important' } }),
      }}
    >
      <Box sx={{ width: nameWidth + timelineWidth }}>
        <Box
          className="gantt-head"
          sx={{
            position: 'sticky',
            top: 0,
            zIndex: 4,
            display: 'flex',
            height: HEADER_HEIGHT,
            bgcolor: COLORS.soft,
            borderBottom: BORDER.card,
          }}
        >
          <NameHeader layout={layout} nameWidth={nameWidth} />
          <Box aria-hidden sx={{ width: timelineWidth, flexShrink: 0, position: 'relative' }}>
            {targetAt !== null && (
              <FlagIcon
                titleAccess="Target date"
                sx={{ position: 'absolute', top: 3, left: targetAt - 10, fontSize: 20, color: COLORS.overdue }}
              />
            )}
            <Box sx={{ display: 'flex', height: MONTH_HEIGHT }}>
              {monthSegments(dates).map(({ month, length }) => (
                <Box key={month} sx={{ width: length * dayWidth, flexShrink: 0 }}>
                  {length * dayWidth >= 72 && (
                    <Box
                      component="span"
                      sx={{
                        position: 'sticky',
                        left: nameWidth + 8,
                        display: 'inline-block',
                        pl: 1,
                        pt: '4px',
                        fontSize: SMALL_TEXT,
                        fontWeight: 600,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {dayjs(`${month}-01`).format(month.slice(0, 4) === today.slice(0, 4) ? 'MMMM' : 'MMM YYYY')}
                    </Box>
                  )}
                </Box>
              ))}
            </Box>
            <Box sx={{ display: 'flex', height: HEADER_HEIGHT - MONTH_HEIGHT - 2, alignItems: 'center' }}>
              {zoom === 'day'
                ? dates.map((date) => (
                    <Box key={date} sx={{ width: dayWidth, flexShrink: 0, display: 'grid', placeItems: 'center' }}>
                      <Box
                        sx={{
                          minWidth: 28,
                          py: '1px',
                          textAlign: 'center',
                          fontSize: SMALL_TEXT,
                          borderRadius: RADIUS.pill,
                          ...(date === today
                            ? { bgcolor: COLORS.primary, color: COLORS.onPrimary, fontWeight: 600 }
                            : { color: COLORS.textSecondary }),
                          ...(date === targetDate && {
                            outline: `2px solid ${COLORS.overdueOutline}`,
                            fontWeight: 600,
                          }),
                        }}
                      >
                        {Number(date.slice(8))}
                      </Box>
                    </Box>
                  ))
                : dates
                    .filter((_date, index) => index % (7 * labelEvery) === 0)
                    .map((date) => (
                      <Box
                        key={date}
                        sx={{
                          width: weekWidth * labelEvery,
                          flexShrink: 0,
                          overflow: 'hidden',
                          whiteSpace: 'nowrap',
                          pl: 0.5,
                          fontSize: SMALL_TEXT,
                          color: 'text.secondary',
                        }}
                      >
                        {dayjs(date).format('MMM D')}
                      </Box>
                    ))}
            </Box>
          </Box>
        </Box>

        <Box sx={{ position: 'relative', zIndex: 0 }}>
          {/* Behind the rows: weekend tint, week lines and today. */}
          <Box
            aria-hidden
            sx={{
              position: 'absolute',
              zIndex: -1,
              top: 0,
              bottom: 0,
              left: nameWidth,
              width: timelineWidth,
              backgroundImage: `linear-gradient(to right, ${COLORS.line} 0 1px, transparent 1px ${dayWidth * 5}px, ${COLORS.weekend} ${dayWidth * 5}px ${weekWidth}px)`,
              backgroundSize: `${weekWidth}px 100%`,
              backgroundPosition: `${mondayAt}px 0`,
            }}
          >
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                left: todayAt - dayWidth / 2,
                width: dayWidth,
                bgcolor: COLORS.soft,
              }}
            />
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                left: todayAt - 1,
                borderLeft: `2px solid ${COLORS.primary}`,
              }}
            />
            {targetAt !== null && (
              <Box
                data-testid="target-line"
                sx={{
                  position: 'absolute',
                  top: 0,
                  bottom: 0,
                  left: targetAt - 2,
                  borderLeft: `3px dashed ${COLORS.overdueOutline}`,
                }}
              />
            )}
          </Box>

          {rows
            ? rows.map((group) => (
                <Fragment key={group.key}>
                  <MilestoneRow
                    group={group}
                    layout={layout}
                    nameWidth={nameWidth}
                    today={today}
                    archived={archived}
                    range={range}
                    dayWidth={dayWidth}
                    actions={milestoneActions}
                    onToggle={onToggle}
                    targeted={dragged?.target === group.key}
                    height={height}
                  />
                  {!group.folded && group.tasks.map((task) => taskRow(task, true, group.key))}
                </Fragment>
              ))
            : tasks.map((task) => taskRow(task, false))}
        </Box>
      </Box>
      {dragged && (
        <Portal>
          <Box
            aria-hidden
            data-testid="move-label"
            sx={{
              position: 'fixed',
              zIndex: 'tooltip',
              left: Math.min(dragged.x + 14, window.innerWidth - MOVE_LABEL_WIDTH),
              top: dragged.y + 14,
              maxWidth: MOVE_LABEL_WIDTH - 8,
              px: 1.5,
              py: 0.5,
              border: BORDER.card,
              borderRadius: RADIUS.control,
              bgcolor: COLORS.surface,
              fontSize: SMALL_TEXT,
              pointerEvents: 'none',
            }}
          >
            <Box sx={{ ...ellipsis, fontWeight: 600 }}>{dragged.task.title}</Box>
            <Box sx={{ ...ellipsis, color: 'text.secondary' }}>
              {targetName ? `To ${targetName}` : 'Drop on a milestone'}
            </Box>
          </Box>
        </Portal>
      )}
    </Box>
  )
}
