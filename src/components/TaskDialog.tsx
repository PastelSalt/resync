import DeleteIcon from '@mui/icons-material/DeleteOutlineRounded'
import ExpandIcon from '@mui/icons-material/ExpandMoreRounded'
import FolderIcon from '@mui/icons-material/FolderRounded'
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
import { PROGRESS, type Progress } from '../../shared/progress.js'
import type { Task } from '../../shared/types.js'
import { isWebLink, validateTask } from '../../shared/validate.js'
import { errorMessage } from '../lib/api/errors.ts'
import { api } from '../lib/api/index.ts'
import { useChange, useMemberLookup } from '../lib/queries.ts'
import { shiftedDeadline } from '../lib/taskForm.ts'
import { MemberAvatar } from './Member.tsx'
import { PROGRESS_STYLE } from './progressStyle.ts'
import { ResponsiveDialog } from './ResponsiveDialog.tsx'
import { TaskUpdates } from './TaskUpdates.tsx'
import { useActions } from './useActions.ts'
import { useMessages } from './useMessages.ts'

interface TaskDialogProps {
  projectId: string
  projectName: string
  /** Offer a way to the project, for forms opened from somewhere else. */
  showProjectLink?: boolean
  /** Leave empty to add a new task. */
  task?: Task
  defaultAssignee: MemberId
  /** Archived projects can be viewed but not changed. */
  readOnly: boolean
  /** Put the cursor in the update box, after "Say why". */
  focusUpdates?: boolean
  onClose: () => void
}

/** An empty field gives '', and so does a date that is not complete yet. */
const toDate = (value: Dayjs | null) => (value?.isValid() && value.year() >= 2000 ? value.format('YYYY-MM-DD') : '')

export function TaskDialog({
  projectId,
  projectName,
  showProjectLink,
  task,
  defaultAssignee,
  readOnly,
  focusUpdates,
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
  })
  const [initial, setInitial] = useState(blank)
  const [title, setTitle] = useState(initial.title)
  const [assigneeId, setAssigneeId] = useState<MemberId>(initial.assigneeId)
  const [status, setStatus] = useState<Progress>(initial.status)
  const [start, setStart] = useState<Dayjs | null>(dayjs(initial.startDate))
  const [deadline, setDeadline] = useState<Dayjs | null>(initial.deadline ? dayjs(initial.deadline) : null)
  const [notes, setNotes] = useState(initial.notes)
  const [link, setLink] = useState(initial.link)
  const [more, setMore] = useState(Boolean(task?.notes || task?.link))
  const [submitted, setSubmitted] = useState(false)
  const [draft, setDraft] = useState('')
  const [moved, setMoved] = useState(false)
  const lastStart = useRef(initial.startDate)
  const titleInput = useRef<HTMLInputElement>(null)

  const lookup = useMemberLookup()
  const showMessage = useMessages()
  const actions = useActions()

  const values = {
    title,
    assigneeId,
    status,
    startDate: toDate(start),
    deadline: toDate(deadline),
    notes,
    link,
  }
  const errors = submitted ? validateTask(values) : {}
  const dirty =
    !readOnly &&
    (draft.trim() !== '' || (Object.keys(initial) as (keyof typeof initial)[]).some((key) => initial[key] !== values[key]))

  const save = useChange((input: typeof values) =>
    task ? api.updateTask(task.id, input) : api.createTask(projectId, input),
  )

  function changeStart(next: Dayjs | null) {
    setStart(next)
    const date = toDate(next)
    if (!date) return
    const shifted = shiftedDeadline(lastStart.current, date, toDate(deadline))
    if (shifted) setDeadline(dayjs(shifted))
    setMoved(Boolean(shifted))
    lastStart.current = date
  }

  /** Clears the form for the next task, keeping who and when it starts. */
  function startAnother() {
    const next = { ...blank(), assigneeId, startDate: values.startDate }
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

  function submit(another = false) {
    if (readOnly || save.isPending) return
    setSubmitted(true)
    const found = validateTask(values)
    if (found.notes || found.link) setMore(true)
    if (Object.keys(found).length > 0) return
    save.mutate(values, {
      onSuccess: () => {
        showMessage({ text: task ? 'Task saved' : `Added “${values.title.trim()}”` })
        if (another) startAnother()
        else onClose()
      },
    })
  }

  const dateProps = (error: string | undefined, help?: string) => ({
    textField: { fullWidth: true, required: true, error: Boolean(error), helperText: error ?? help },
  })

  return (
    <ResponsiveDialog
      title={readOnly ? 'Task details' : task ? 'Edit task' : 'Add task'}
      dirty={dirty}
      onClose={onClose}
      onSubmit={() => submit()}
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
                onClick={() => {
                  onClose()
                  void actions.deleteTask(task)
                }}
              >
                Delete
              </Button>
            )}
            <Button onClick={requestClose}>Cancel</Button>
            {!task && (
              <Button loading={save.isPending} onClick={() => submit(true)}>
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
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1 }}>
        <FolderIcon aria-hidden sx={{ color: 'primary.main' }} />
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

      {save.isError && <Alert severity="error">{errorMessage(save.error)}</Alert>}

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

        <TextField
          select
          label="Progress"
          value={status}
          onChange={(event) => setStatus(event.target.value as Progress)}
          disabled={readOnly}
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

        <DatePicker
          label="Start date"
          format="MMM D, YYYY"
          value={start}
          onChange={changeStart}
          readOnly={readOnly}
          slotProps={dateProps(errors.startDate)}
        />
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
          slotProps={dateProps(errors.deadline, moved ? 'Moved to keep the same length' : undefined)}
        />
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
          <Box sx={{ display: 'grid', gap: 2, pt: 2 }}>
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
          </Box>
        </Collapse>
      </Box>

      {task && (
        <TaskUpdates
          taskId={task.id}
          readOnly={readOnly}
          draft={draft}
          onDraftChange={setDraft}
          autoFocus={focusUpdates}
        />
      )}
    </ResponsiveDialog>
  )
}
