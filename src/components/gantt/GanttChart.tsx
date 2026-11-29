// One scrolling grid for names and bars, so rows always line up. The date header
// stays at the top and the name column stays at the left.
import FlagIcon from '@mui/icons-material/FlagRounded'
import Box from '@mui/material/Box'
import dayjs from 'dayjs'
import { useImperativeHandle, useLayoutEffect, useRef, type Ref } from 'react'
import type { Progress } from '../../../shared/progress.js'
import type { Task } from '../../../shared/types.js'
import { daysBetween, weekday } from '../../lib/dates.ts'
import {
  DAY_WIDTH,
  ganttRange,
  monthSegments,
  openingDate,
  rangeDates,
  todayOffset,
  type Zoom,
} from '../../lib/gantt.ts'
import { BORDER, COLORS, RADIUS, SMALL_TEXT } from '../../theme/colors.ts'
import { GanttBar } from './GanttBar.tsx'
import { NameCell, NameHeader } from './NameCell.tsx'
import { HEADER_HEIGHT, NAME_WIDTH, ROW_HEIGHT, type GanttLayout } from './sizes.ts'

export interface GanttHandle {
  scrollToToday: () => void
}

interface GanttChartProps {
  ref?: Ref<GanttHandle>
  tasks: Task[]
  today: string
  archived: boolean
  zoom: Zoom
  layout: GanttLayout
  /** When the whole project is due, drawn as a flagged line. */
  targetDate: string | null
  onOpen: (task: Task) => void
  onStatus: (task: Task, status: Progress) => void
}

/** Puts today a third of the way into the visible dates. */
function todayScroll(element: HTMLElement, todayAt: number, nameWidth: number) {
  return Math.max(0, todayAt - (element.clientWidth - nameWidth) / 3)
}

const MONTH_HEIGHT = 26

export function GanttChart({
  ref,
  tasks,
  today,
  archived,
  zoom,
  layout,
  targetDate,
  onOpen,
  onStatus,
}: GanttChartProps) {
  const scroller = useRef<HTMLDivElement>(null)
  const range = ganttRange(tasks, today, zoom, targetDate)
  const dates = rangeDates(range)
  const dayWidth = DAY_WIDTH[zoom]
  const nameWidth = NAME_WIDTH[layout]
  const timelineWidth = range.days * dayWidth
  const todayAt = todayOffset(range.start, today, dayWidth)
  const opening = openingDate(tasks, today)
  const openingAt = daysBetween(range.start, opening) * dayWidth
  // Where the first Monday falls, so that week lines and weekend tints line up.
  const mondayAt = ((8 - weekday(range.start)) % 7) * dayWidth
  const weekWidth = dayWidth * 7
  // The line sits at the end of the target day.
  const targetAt = targetDate ? (daysBetween(range.start, targetDate) + 1) * dayWidth : null

  useLayoutEffect(() => {
    const element = scroller.current
    if (!element) return
    element.scrollLeft =
      opening === today ? todayScroll(element, todayAt, nameWidth) : Math.max(0, openingAt - dayWidth)
  }, [opening, today, todayAt, openingAt, dayWidth, nameWidth])

  useImperativeHandle(ref, () => ({
    scrollToToday: () => {
      const element = scroller.current
      element?.scrollTo({ left: todayScroll(element, todayAt, nameWidth), behavior: 'smooth' })
    },
  }))

  return (
    <Box
      ref={scroller}
      role="region"
      aria-label="Gantt chart"
      tabIndex={0}
      sx={{
        overflow: 'auto',
        isolation: 'isolate',
        maxHeight: { xs: 'max(320px, calc(100dvh - 430px))', sm: 'max(320px, calc(100dvh - 370px))' },
        bgcolor: 'background.paper',
        overscrollBehaviorX: 'contain',
        scrollbarWidth: 'thin',
        scrollbarColor: `${COLORS.cardOutline} transparent`,
        '&:focus-visible': { outline: `3px solid ${COLORS.text}`, outlineOffset: -3 },
      }}
    >
      <Box sx={{ width: nameWidth + timelineWidth }}>
        <Box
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
          <NameHeader layout={layout} />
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
                            ? { bgcolor: COLORS.primary, color: COLORS.white, fontWeight: 600 }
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
                    .filter((_date, index) => index % 7 === 0)
                    .map((date) => (
                      <Box
                        key={date}
                        sx={{ width: weekWidth, flexShrink: 0, pl: 1, fontSize: SMALL_TEXT, color: 'text.secondary' }}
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

          {tasks.map((task) => (
            <Box
              key={task.id}
              sx={{
                display: 'flex',
                height: ROW_HEIGHT,
                borderBottom: `1px solid ${COLORS.line}`,
                '&:last-of-type': { borderBottom: 0 },
                // The tint follows the pointer from the name across to the dates.
                '@media (hover: hover)': {
                  '&:hover': { backgroundColor: `${COLORS.primary}14` },
                  '&:hover .gantt-name': { backgroundColor: COLORS.soft },
                },
              }}
            >
              <NameCell
                task={task}
                layout={layout}
                today={today}
                archived={archived}
                onOpen={onOpen}
                onStatus={onStatus}
              />
              <Box sx={{ position: 'relative', width: timelineWidth, flexShrink: 0 }}>
                <GanttBar
                  task={task}
                  today={today}
                  archived={archived}
                  rangeStart={range.start}
                  dayWidth={dayWidth}
                  nameWidth={nameWidth}
                  onOpen={onOpen}
                />
              </Box>
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  )
}
