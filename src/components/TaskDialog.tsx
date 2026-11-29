import DeleteIcon from '@mui/icons-material/DeleteOutlineRounded'
import ExpandIcon from '@mui/icons-material/ExpandMoreRounded'
import LinkIcon from '@mui/icons-material/OpenInNewRounded'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import Collapse from '@mui/material/Collapse'
import FormControlLabel from '@mui/material/FormControlLabel'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import dayjs, { type Dayjs } from 'dayjs'
import { useState } from 'react'
import { LIMITS } from '../../shared/limits.js'
import { MEMBERS, type MemberId } from '../../shared/members.js'
import type { Task } from '../../shared/types.js'
import { isWebLink, validateTask } from '../../shared/validate.js'
import { errorMessage } from '../lib/api/errors.ts'
import { api } from '../lib/api/index.ts'
import { useChange, useMemberLookup } from '../lib/queries.ts'
import { MemberAvatar } from './Member.tsx'
import { ResponsiveDialog } from './ResponsiveDialog.tsx'
import { useMessages } from './useMessages.ts'
import { useActions } from './useActions.ts'

interface TaskDialogProps {
  projectId: string
  /** Leave empty to add a new task. */
  task?: Task
  defaultAssignee: MemberId
  /** Archived projects can be viewed but not changed. */
  readOnly: boolean
  onClose: () => void
}

const toDate = (value: Dayjs | null) => (value?.isValid() ? value.format('YYYY-MM-DD') : '')

export function TaskDialog({ projectId, task, defaultAssignee, readOnly, onClose }: TaskDialogProps) {
  const [title, setTitle] = useState(task?.title ?? '')
  const [assigneeId, setAssigneeId] = useState<MemberId>(task?.assigneeId ?? defaultAssignee)
  const [start, setStart] = useState<Dayjs | null>(task ? dayjs(task.startDate) : dayjs())
  const [deadline, setDeadline] = useState<Dayjs | null>(task ? dayjs(task.deadline) : null)
  const [isDone, setIsDone] = useState(task?.isDone ?? false)
  const [notes, setNotes] = useState(task?.notes ?? '')
  const [link, setLink] = useState(task?.link ?? '')
  const [more, setMore] = useState(Boolean(task?.notes || task?.link))
  const [submitted, setSubmitted] = useState(false)

  const lookup = useMemberLookup()
  const showMessage = useMessages()
  const actions = useActions()

  const values = {
    title,
    assigneeId,
    startDate: toDate(start),
    deadline: toDate(deadline),
    notes,
    link,
  }
  const errors = submitted ? validateTask(values) : {}

  const save = useChange((input: typeof values & { isDone: boolean }) => {
    if (task) return api.updateTask(task.id, input)
    const { isDone: _isDone, ...fields } = input
    return api.createTask(projectId, fields)
  })

  function submit() {
    if (readOnly || save.isPending) return
    setSubmitted(true)
    const found = validateTask(values)
    if (found.notes || found.link) setMore(true)
    if (Object.keys(found).length > 0) return
    save.mutate(
      { ...values, isDone },
      {
        onSuccess: () => {
          showMessage({ text: task ? 'Task saved' : 'Task added' })
          onClose()
        },
      },
    )
  }

  const dateProps = (error: string | undefined) => ({
    textField: { fullWidth: true, required: true, error: Boolean(error), helperText: error },
  })

  return (
    <ResponsiveDialog
      title={readOnly ? 'Task details' : task ? 'Edit task' : 'Add task'}
      onClose={onClose}
      onSubmit={submit}
      actions={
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
            <Button onClick={onClose}>Cancel</Button>
            <Button type="submit" variant="contained" loading={save.isPending}>
              {save.isError ? 'Retry' : task ? 'Save' : 'Add task'}
            </Button>
          </>
        )
      }
    >
      {save.isError && <Alert severity="error">{errorMessage(save.error)}</Alert>}

      <TextField
        autoFocus={!task}
        required
        label="Title"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        error={Boolean(errors.title)}
        helperText={errors.title}
        slotProps={{ htmlInput: { maxLength: LIMITS.taskTitle, readOnly } }}
      />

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

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
        <DatePicker
          label="Start date"
          format="MMM D, YYYY"
          value={start}
          onChange={setStart}
          readOnly={readOnly}
          slotProps={dateProps(errors.startDate)}
        />
        <DatePicker
          label="Deadline"
          format="MMM D, YYYY"
          value={deadline}
          onChange={setDeadline}
          minDate={start?.isValid() ? start : undefined}
          readOnly={readOnly}
          slotProps={dateProps(errors.deadline)}
        />
      </Box>

      {task && (
        <FormControlLabel
          label="Done"
          control={
            <Checkbox checked={isDone} disabled={readOnly} onChange={(event) => setIsDone(event.target.checked)} />
          }
        />
      )}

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
                variant="outlined"
                startIcon={<LinkIcon />}
                sx={{ justifySelf: 'start' }}
              >
                Open link
              </Button>
            )}
          </Box>
        </Collapse>
      </Box>
    </ResponsiveDialog>
  )
}
