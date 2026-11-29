// A plain list of tasks in one card: used by the to-do list, projects and search.
import UpdatesIcon from '@mui/icons-material/ChatBubbleOutlineRounded'
import WaitingIcon from '@mui/icons-material/HourglassEmptyRounded'
import LinkIcon from '@mui/icons-material/OpenInNewRounded'
import NotesIcon from '@mui/icons-material/NotesRounded'
import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Checkbox from '@mui/material/Checkbox'
import IconButton from '@mui/material/IconButton'
import type { Progress } from '../../shared/progress.js'
import type { Task } from '../../shared/types.js'
import { shortList } from '../lib/people.ts'
import { useMemberLookup } from '../lib/queries.ts'
import { useIsPhone } from '../lib/screen.ts'
import { dueLine, dueState } from '../lib/status.ts'
import { COLORS, RADIUS, SMALL_TEXT } from '../theme/colors.ts'
import { clampLines, oneLine } from './clamp.ts'
import { ProgressTag } from './ProgressTag.tsx'
import { StatusMenu } from './StatusMenu.tsx'

type Row = Task & { projectName?: string; milestoneName?: string | null }

interface TaskRowsProps<T extends Row> {
  tasks: T[]
  today: string
  archived?: boolean
  /** Name the responsible person on each row. */
  showPerson?: boolean
  /** Name the project on each row. */
  showProject?: boolean
  onOpen: (task: T) => void
  /** Gives each row a checkbox. */
  onToggleDone?: (task: T) => void
  /** Gives each row a progress dropdown instead. */
  onStatus?: (task: T, status: Progress) => void
  /** For tasks that need others first, the titles still unfinished. */
  waiting?: Map<string, string[]>
}

/** "2 updates" with an icon, or nothing. */
export function UpdateCount({ count }: { count: number }) {
  if (count === 0) return null
  const label = count === 1 ? '1 update' : `${count} updates`
  return (
    <Box component="span" title={label} sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.25 }}>
      <UpdatesIcon titleAccess={label} sx={{ fontSize: 16 }} />
      {count}
    </Box>
  )
}

/** How many tasks this one still waits for, or nothing. */
export function WaitingMark({ titles, words }: { titles: string[] | undefined; words?: boolean }) {
  if (!titles) return null
  const label = `Waiting on: ${titles.join(', ')}`
  return (
    <Box component="span" title={label} sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.25 }}>
      <WaitingIcon titleAccess={label} sx={{ fontSize: 16 }} />
      {words ? `Waiting on ${titles.length}` : titles.length}
    </Box>
  )
}

const dueColor = { overdue: COLORS.overdue, soon: COLORS.soon, open: undefined, done: undefined }

/** The due date in words, colored when it needs attention. */
export function DueText({ task, today, archived = false }: { task: Task; today: string; archived?: boolean }) {
  const color = dueColor[dueState(task, today, archived)]
  return (
    <Box component="span" sx={{ whiteSpace: 'nowrap', color, fontWeight: color ? 600 : 400 }}>
      {dueLine(task, today, archived)}
    </Box>
  )
}

export function TaskRows<T extends Row>({
  tasks,
  today,
  archived = false,
  showPerson,
  showProject,
  onOpen,
  onToggleDone,
  onStatus,
  waiting,
}: TaskRowsProps<T>) {
  const lookup = useMemberLookup()
  const phone = useIsPhone()

  return (
    <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none' }}>
      {tasks.map((task) => {
        const done = task.status === 'done'
        const people = task.assigneeIds.map(lookup)
        return (
          <Box
            component="li"
            key={task.id}
            data-task-row={task.id}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.5,
              pl: onToggleDone ? 0.5 : 1,
              pr: 1.5,
              py: 0.5,
              '& + &': { borderTop: `1px solid ${COLORS.line}` },
            }}
          >
            {onToggleDone && (
              <Checkbox
                checked={done}
                disabled={archived}
                onChange={() => onToggleDone(task)}
                slotProps={{ input: { 'aria-label': `Done: ${task.title}` } }}
                sx={{ width: 48, height: 48 }}
              />
            )}
            <ButtonBase
              onClick={() => onOpen(task)}
              sx={{
                flex: 1,
                minWidth: 0,
                display: 'flex',
                gap: 1.5,
                textAlign: 'left',
                borderRadius: RADIUS.control,
                p: 1,
                '&:hover': { bgcolor: COLORS.soft },
              }}
            >
              <Box
                component="span"
                // The column may not grow past the row, so long names end in "…".
                sx={{ flex: 1, minWidth: 0, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 0.25 }}
              >
                <Box
                  component="span"
                  title={task.title}
                  sx={{
                    ...clampLines(2),
                    fontWeight: 500,
                    overflowWrap: 'anywhere',
                    color: done ? 'text.secondary' : 'text.primary',
                  }}
                >
                  {task.title}
                </Box>
                <Box
                  component="span"
                  sx={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    columnGap: 1.5,
                    color: 'text.secondary',
                    fontSize: SMALL_TEXT,
                  }}
                >
                  {showPerson && (
                    <Box
                      component="span"
                      title={people.map((person) => person.name).join(', ')}
                      sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75 }}
                    >
                      <Box component="span" sx={{ display: 'inline-flex' }}>
                        {people.slice(0, 3).map((person) => (
                          <Box
                            key={person.name}
                            component="span"
                            sx={{
                              width: 12,
                              height: 12,
                              borderRadius: '50%',
                              bgcolor: person.color.hex,
                              '& + &': { ml: '-3px' },
                            }}
                          />
                        ))}
                      </Box>
                      {shortList(people.map((person) => person.shortName))}
                    </Box>
                  )}
                  {showProject && (
                    <Box component="span" sx={oneLine}>
                      {task.projectName}
                      {task.milestoneName && ` › ${task.milestoneName}`}
                    </Box>
                  )}
                  <DueText task={task} today={today} archived={archived} />
                  {task.notes && <NotesIcon titleAccess="Has notes" sx={{ fontSize: 18 }} />}
                  <UpdateCount count={task.updateCount} />
                  <WaitingMark titles={waiting?.get(task.id)} words />
                </Box>
              </Box>
              {!onStatus && <ProgressTag status={task.status} />}
            </ButtonBase>
            {onStatus && (
              <StatusMenu
                title={task.title}
                status={task.status}
                disabled={archived}
                compact={phone}
                onChange={(status) => onStatus(task, status)}
              />
            )}
            {task.link && (
              <IconButton
                component="a"
                href={task.link}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open link for ${task.title}`}
              >
                <LinkIcon />
              </IconButton>
            )}
          </Box>
        )
      })}
    </Box>
  )
}
