import DeleteIcon from '@mui/icons-material/DeleteOutlineRounded'
import ExpandIcon from '@mui/icons-material/ExpandMoreRounded'
import LinkIcon from '@mui/icons-material/OpenInNewRounded'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Collapse from '@mui/material/Collapse'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import dayjs, { type Dayjs } from 'dayjs'
import { useRef, useState } from 'react'
import { Link } from 'react-router'
import { LIMITS } from '../../shared/limits.js'
import { MEMBERS, type MemberId } from '../../shared/members.js'
import { PROGRESS, progressLabel, type Progress } from '../../shared/progress.js'
import type { Task } from '../../shared/types.js'
import { isWebLink, validateTask } from '../../shared/validate.js'
import { errorMessage } from '../../shared/errors.js'
import { api } from '../lib/api/index.ts'
import { formatDay, todayString } from '../lib/dates.ts'
import { useChange, useMemberLookup, useMilestones } from '../lib/queries.ts'
import { addedLines, addQuestion, changeLines, saveQuestion } from '../lib/questions.ts'
import { shiftedDeadline } from '../lib/taskForm.ts'
import { MemberAvatar } from './Member.tsx'
import { PROGRESS_STYLE } from './progressStyle.ts'
import { DateProvider } from './DateProvider.tsx'
import { ResponsiveDialog } from './ResponsiveDialog.tsx'
import { TaskUpdates } from './TaskUpdates.tsx'
import { useActions } from './useActions.ts'
import { useConfirm } from './useConfirm.ts'
import { useMessages } from './useMessages.ts'

interface TaskDialogProps {
  /** The task's project. Leave empty to let the person choose from `projects`. */
  projectId?: string
  projectName?: string
  /** Projects a new task can go into. */
  projects?: { id: string; name: string }[]
  /** Offer a way to the project, for forms opened from somewhere else. */
  showProjectLink?: boolean
  /** Leave empty to add a new task. */
  task?: Task
  defaultAssignee: MemberId
  /** The milestone a new task starts under. */
  defaultMilestone?: string
  /** Archived projects can be viewed but not changed. */
  readOnly: boolean
  onClose: () => void
}

/** An empty field gives '', and so does a date that is not complete yet. */
const toDate = (value: Dayjs | null) => (value?.isValid() && value.year() >= 2000 ? value.format('YYYY-MM-DD') : '')

export function TaskDialog({
  projectId,
  projectName,
  projects = [],
  showProjectLink,
  task,
  defaultAssignee,
  defaultMilestone,
  readOnly,
  onClose,
}: TaskDialogProps) {
  const blank = () => ({
    title: task?.title ?? '',
    assigneeId: task?.assigneeId ?? defaultAssignee,
    status: task?.status ?? ('todo' as Progress),
    startDate: task?.startDate ?? dayjs().format('YYYY-MM-DD'),
    deadline: task?.deadline ?? '',
    notes: task?.notes ?? '',
    link: task?.link ?? '',
    milestoneId: task ? (task.milestoneId ?? '') : (defaultMilestone ?? ''),
  })
  const choosing = !task && !projectId
  const [chosen, setChosen] = useState('')
  // With only one project there is nothing to choose.
  const target = projectId ?? (chosen || (projects.length === 1 ? projects[0].id : ''))

  const [initial, setInitial] = useState(blank)
  const [title, setTitle] = useState(initial.title)
  const [assigneeId, setAssigneeId] = useState<MemberId>(initial.assigneeId)
  const [status, setStatus] = useState<Progress>(initial.status)
  const [start, setStart] = useState<Dayjs | null>(dayjs(initial.startDate))
  const [deadline, setDeadline] = useState<Dayjs | null>(initial.deadline ? dayjs(initial.deadline) : null)
  const [notes, setNotes] = useState(initial.notes)
  const [link, setLink] = useState(initial.link)
  const [picked, setPicked] = useState(initial.milestoneId)
  const milestones = useMilestones(target).data ?? []
  // A milestone that is gone, or belongs to another project, counts as none.
  const milestoneId = milestones.length > 0 && !milestones.some((item) => item.id === picked) ? '' : picked
  // Open from the start when there is something in there worth seeing.
  const [more, setMore] = useState(
    Boolean(task && (task.notes || task.link || task.updateCount > 0 || task.status === 'blocked')),
  )
  const [submitted, setSubmitted] = useState(false)
  const [draft, setDraft] = useState('')
  const [moved, setMoved] = useState(false)
  const lastStart = useRef(initial.startDate)
  const titleInput = useRef<HTMLInputElement>(null)

  const lookup = useMemberLookup()
  const showMessage = useMessages()
  const actions = useActions()
  const ask = useConfirm()

  const values = {
    title,
    assigneeId,
    status,
    startDate: toDate(start),
    deadline: toDate(deadline),
    notes,
    link,
    milestoneId,
  }
  const errors = submitted ? validateTask(values) : {}
  const projectError = submitted && !target ? 'Pick a project' : undefined
  const dirty =
    !readOnly &&
    (draft.trim() !== '' ||
      chosen !== '' ||
      (Object.keys(initial) as (keyof typeof initial)[]).some((key) => initial[key] !== values[key]))

  const save = useChange(({ milestoneId: chosenMilestone, ...input }: typeof values) => {
    const milestone = chosenMilestone || null
    if (!task) return api.createTask(target, { ...input, milestoneId: milestone })
    // Sent only when changed, so saving never moves a task by itself.
    const moving = chosenMilestone !== initial.milestoneId
    return api.updateTask(task.id, moving ? { ...input, milestoneId: milestone } : input)
  })

  function changeStart(next: Dayjs | null) {
    setStart(next)
    const date = toDate(next)
    if (!date) return
    const shifted = shiftedDeadline(lastStart.current, date, toDate(deadline))
    if (shifted) setDeadline(dayjs(shifted))
    setMoved(Boolean(shifted))
    lastStart.current = date
  }

  /** Clears the form for the next task, keeping the project, who and when it starts. */
  function startAnother() {
    const next = { ...blank(), assigneeId, startDate: values.startDate, milestoneId }
    setInitial(next)
    setTitle('')
    setStatus('todo')
    setDeadline(null)
    setNotes('')
    setLink('')
    setMore(false)
    setSubmitted(false)
    setMoved(false)
    save.reset()
    titleInput.current?.focus()
  }

  /** The form's values in words, for the question asked before saving. */
  function words(from: typeof values) {
    const today = todayString()
    const day = (date: string) => (date ? formatDay(date, today) : '')
    return {
      Title: from.title,
      Responsible: lookup(from.assigneeId).shortName,
      Progress: progressLabel(from.status),
      'Start date': day(from.startDate),
      Deadline: day(from.deadline),
      Milestone: milestones.find((item) => item.id === from.milestoneId)?.name ?? '',
      Notes: from.notes,
      Link: from.link,
    }
  }

  function question() {
    const next = words(values)
    if (!task) {
      const shown = ['Responsible', 'Start date', 'Deadline', 'Milestone'] as const
      return addQuestion('task', values.title.trim(), addedLines(shown.map((label) => [label, next[label]])))
    }
    const before = words(initial)
    const changes = changeLines(
      (Object.keys(next) as (keyof typeof next)[]).map((label) => ({
        label,
        from: before[label],
        to: next[label],
        long: label === 'Notes',
      })),
    )
    return changes.length > 0 ? saveQuestion(initial.title, changes) : null
  }

  async function submit(requestClose: () => void, another = false) {
    if (readOnly || save.isPending) return
    setSubmitted(true)
    const found = validateTask(values)
    // Show the hidden part when the problem is in there, or caused by the start date.
    const startsLater = Boolean(values.deadline) && values.deadline < values.startDate
    if (found.notes || found.link || found.startDate || startsLater) setMore(true)
    if (!target || Object.keys(found).length > 0) return
    const asked = question()
    // Nothing to save: close, after asking about anything else that was typed.
    if (!asked) return requestClose()
    if (draft.trim()) {
      setMore(true)
      showMessage({ text: 'Post or clear your update first, or it would be lost.', severity: 'info' })
      return
    }
    if (!(await ask(asked))) return
    save.mutate(values, {
      onSuccess: () => {
        showMessage({ text: task ? 'Task saved' : `Added “${values.title.trim()}”` })
        if (another) startAnother()
        else onClose()
      },
    })
  }

  const progressField = (
    <TextField
      select
      label="Progress"
      value={status}
      onChange={(event) => {
        const next = event.target.value as Progress
        setStatus(next)
        if (next === 'blocked') setMore(true)
      }}
      disabled={readOnly}
      helperText={
        status !== 'blocked' || readOnly
          ? undefined
          : task
            ? 'Say why in an update below'
            : 'After saving, open the task to say why'
      }
    >
      {PROGRESS.map((item) => {
        const { Icon, color } = PROGRESS_STYLE[item.key]
        return (
          <MenuItem key={item.key} value={item.key}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Icon sx={{ color, fontSize: 22 }} />
              {item.label}
            </Box>
          </MenuItem>
        )
      })}
    </TextField>
  )

  return (
    <DateProvider>
      <ResponsiveDialog
        title={readOnly ? 'Task details' : task ? 'Edit task' : 'Add task'}
        dirty={dirty}
        onClose={onClose}
        onSubmit={(requestClose) => void submit(requestClose)}
        actions={(requestClose) =>
          readOnly ? (
            <Button variant="contained" onClick={onClose}>
              Close
            </Button>
          ) : (
            <>
              {task && (
                <Button
                  color="error"
                  startIcon={<DeleteIcon />}
                  sx={{ mr: 'auto' }}
                  onClick={async () => {
                    if (await actions.deleteTask(task)) onClose()
                  }}
                >
                  Delete
                </Button>
              )}
              <Button onClick={requestClose}>Cancel</Button>
              {!task && (
                <Button loading={save.isPending} onClick={() => void submit(requestClose, true)}>
                  Save and add another
                </Button>
              )}
              <Button type="submit" variant="contained" loading={save.isPending}>
                {save.isError ? 'Retry' : task ? 'Save' : 'Add task'}
              </Button>
            </>
          )
        }
      >
        {projectName && (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1 }}>
            <Typography sx={{ flex: 1, minWidth: 0, color: 'text.secondary', overflowWrap: 'anywhere' }}>
              In <strong>{projectName}</strong>
            </Typography>
            {/* Hidden while there are typed changes, which leaving would lose. */}
            {showProjectLink && !dirty && (
              <Button component={Link} to={`/projects/${projectId}`} onClick={onClose}>
                Open project
              </Button>
            )}
          </Box>
        )}

        {save.isError && <Alert severity="error">{errorMessage(save.error)}</Alert>}

        {choosing && (
          <TextField
            select
            required
            label="Project"
            value={target}
            onChange={(event) => setChosen(event.target.value)}
            error={Boolean(projectError)}
            helperText={projectError}
          >
            {projects.map((project) => (
              <MenuItem key={project.id} value={project.id}>
                {project.name}
              </MenuItem>
            ))}
          </TextField>
        )}

        <TextField
          autoFocus={!task}
          required
          label="Title"
          inputRef={titleInput}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          error={Boolean(errors.title)}
          helperText={errors.title}
          slotProps={{ htmlInput: { maxLength: LIMITS.taskTitle, readOnly } }}
        />

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
          <TextField
            select
            label="Responsible"
            value={assigneeId}
            onChange={(event) => setAssigneeId(event.target.value as MemberId)}
            error={Boolean(errors.assigneeId)}
            helperText={errors.assigneeId}
            disabled={readOnly}
          >
            {MEMBERS.map((member) => (
              <MenuItem key={member.id} value={member.id}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <MemberAvatar id={member.id} size={24} />
                  {lookup(member.id).name}
                </Box>
              </MenuItem>
            ))}
          </TextField>

          <DatePicker
            label="Deadline"
            format="MMM D, YYYY"
            value={deadline}
            onChange={(next) => {
              setDeadline(next)
              setMoved(false)
            }}
            minDate={start?.isValid() ? start : undefined}
            readOnly={readOnly}
            slotProps={{
              textField: {
                fullWidth: true,
                required: true,
                error: Boolean(errors.deadline),
                helperText: errors.deadline ?? (moved ? 'Moved to keep the same length' : undefined),
              },
            }}
          />

          {milestones.length > 0 && (
            <TextField
              select
              label="Milestone"
              value={milestoneId}
              onChange={(event) => setPicked(event.target.value)}
              disabled={readOnly}
              slotProps={{ select: { displayEmpty: true }, inputLabel: { shrink: true } }}
            >
              <MenuItem value="">No milestone</MenuItem>
              {milestones.map((item) => (
                <MenuItem key={item.id} value={item.id}>
                  {item.name}
                </MenuItem>
              ))}
            </TextField>
          )}

          {/* An existing task shows its progress up front: this is where it changes. */}
          {task && progressField}
        </Box>

        <Box>
          <Button
            aria-expanded={more}
            onClick={() => setMore(!more)}
            endIcon={<ExpandIcon sx={{ transform: more ? 'rotate(180deg)' : 'none' }} />}
          >
            More details
          </Button>
          <Collapse in={more}>
            <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2, pt: 2 }}>
              {!task && progressField}
              <DatePicker
                label="Start date"
                format="MMM D, YYYY"
                value={start}
                onChange={changeStart}
                readOnly={readOnly}
                slotProps={{
                  textField: {
                    fullWidth: true,
                    required: true,
                    error: Boolean(errors.startDate),
                    helperText: errors.startDate,
                  },
                }}
              />
              <TextField
                label="Notes"
                multiline
                minRows={3}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                error={Boolean(errors.notes)}
                helperText={errors.notes}
                slotProps={{ htmlInput: { maxLength: LIMITS.notes, readOnly } }}
              />
              <TextField
                label="Link"
                type="url"
                placeholder="https://"
                value={link}
                onChange={(event) => setLink(event.target.value)}
                error={Boolean(errors.link)}
                helperText={errors.link}
                slotProps={{ htmlInput: { maxLength: LIMITS.link, readOnly, inputMode: 'url' } }}
              />
              {isWebLink(link.trim()) && (
                <Button
                  href={link.trim()}
                  target="_blank"
                  rel="noopener noreferrer"
                  startIcon={<LinkIcon />}
                  sx={{ justifySelf: 'start' }}
                >
                  Open link
                </Button>
              )}
              {task && <TaskUpdates taskId={task.id} readOnly={readOnly} draft={draft} onDraftChange={setDraft} />}
            </Box>
          </Collapse>
        </Box>
      </ResponsiveDialog>
    </DateProvider>
  )
}
