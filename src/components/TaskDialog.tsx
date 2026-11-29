import DeleteIcon from '@mui/icons-material/DeleteOutlineRounded'
import ExpandIcon from '@mui/icons-material/ExpandMoreRounded'
import BackIcon from '@mui/icons-material/ArrowBackRounded'
import LinkIcon from '@mui/icons-material/OpenInNewRounded'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Autocomplete from '@mui/material/Autocomplete'
import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import Chip from '@mui/material/Chip'
import Collapse from '@mui/material/Collapse'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import dayjs, { type Dayjs } from 'dayjs'
import { useRef, useState } from 'react'
import { Link } from 'react-router'
import { LIMITS } from '../../shared/limits.js'
import { inTeamOrder, MEMBERS, type MemberId } from '../../shared/members.js'
import { dependsOn } from '../../shared/prerequisites.js'
import { PROGRESS, progressLabel, type Progress } from '../../shared/progress.js'
import type { Task } from '../../shared/types.js'
import { isWebLink, validateTask } from '../../shared/validate.js'
import { ApiError, errorMessage } from '../../shared/errors.js'
import { api } from '../lib/api/index.ts'
import { formatDay, todayString } from '../lib/dates.ts'
import { useChange, useMemberLookup, useMilestones, useProjectTasks } from '../lib/queries.ts'
import { addedLines, addQuestion, changeLines, discardQuestion, saveQuestion } from '../lib/questions.ts'
import { linksIn } from '../lib/links.ts'
import { sameValue, taskPatch } from '../lib/patch.ts'
import { shiftedDeadline } from '../lib/taskForm.ts'
import { TextLink } from './LinkedText.tsx'
import { MemberAvatar } from './Member.tsx'
import { PROGRESS_STYLE } from './progressStyle.ts'
import { DateProvider } from './DateProvider.tsx'
import { ResponsiveDialog } from './ResponsiveDialog.tsx'
import { NameField } from './NameField.tsx'
import { TaskUpdates } from './TaskUpdates.tsx'
import { useActions } from './useActions.ts'
import { useConfirm } from './useConfirm.ts'
import { useMessages } from './useMessages.ts'
import { COLORS } from '../theme/colors.ts'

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
  /** Shows another task of the same project, chosen among the prerequisites. */
  onOpenTask?: (id: string) => void
  /** The title of the task this one was opened from, and the way back to it. */
  backTo?: string
  onBack?: () => void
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
  onOpenTask,
  backTo,
  onBack,
}: TaskDialogProps) {
  const blank = () => ({
    title: task?.title ?? '',
    assigneeIds: task?.assigneeIds ?? [defaultAssignee],
    prerequisiteIds: task?.prerequisiteIds ?? [],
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
  const [assigneeIds, setAssigneeIds] = useState<MemberId[]>(initial.assigneeIds)
  const [needed, setNeeded] = useState(initial.prerequisiteIds)
  const [status, setStatus] = useState<Progress>(initial.status)
  const [start, setStart] = useState<Dayjs | null>(dayjs(initial.startDate))
  const [deadline, setDeadline] = useState<Dayjs | null>(initial.deadline ? dayjs(initial.deadline) : null)
  const [notes, setNotes] = useState(initial.notes)
  const [link, setLink] = useState(initial.link)
  const [picked, setPicked] = useState(initial.milestoneId)
  const milestones = useMilestones(target).data ?? []
  // A milestone that is gone, or belongs to another project, counts as none.
  const milestoneId = milestones.length > 0 && !milestones.some((item) => item.id === picked) ? '' : picked
  const projectTasks = useProjectTasks(target).data
  const others = (projectTasks ?? []).filter((item) => item.id !== task?.id)
  // A new pick that has since gone is dropped. What the task already needed is left alone.
  const prerequisiteIds = needed.filter(
    (id) => !projectTasks || initial.prerequisiteIds.includes(id) || others.some((item) => item.id === id),
  )
  const chosenTasks = prerequisiteIds.flatMap((id) => others.find((item) => item.id === id) ?? [])
  // Tasks that already need this one are not offered: that would make a loop.
  const links = (projectTasks ?? []).map((item) => ({ id: item.id, needs: item.prerequisiteIds }))
  const offered = others.filter((item) => !task || !dependsOn(links, item.id, task.id))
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
    assigneeIds,
    prerequisiteIds,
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
      (Object.keys(initial) as (keyof typeof initial)[]).some((key) => !sameValue(initial[key], values[key])))

  const save = useChange((input: typeof values) => {
    if (task) return api.updateTask(task.id, taskPatch(initial, input))
    return api.createTask(target, { ...input, milestoneId: input.milestoneId || null })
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
    const next = { ...blank(), assigneeIds, startDate: values.startDate, milestoneId }
    setInitial(next)
    setNeeded([])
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
      Responsible: from.assigneeIds.map((id) => lookup(id).shortName).join(', '),
      Progress: progressLabel(from.status),
      'Start date': day(from.startDate),
      Deadline: day(from.deadline),
      Milestone: milestones.find((item) => item.id === from.milestoneId)?.name ?? '',
      Prerequisites: others
        .filter((item) => from.prerequisiteIds.includes(item.id))
        .map((item) => item.title)
        .join(', '),
      Notes: from.notes,
      Link: from.link,
    }
  }

  function question() {
    const next = words(values)
    if (!task) {
      const shown = ['Responsible', 'Start date', 'Deadline', 'Milestone', 'Prerequisites'] as const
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
    // Show the hidden part when the problem is in there.
    if (found.notes || found.link) setMore(true)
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

  async function leaveFor(go: () => void) {
    if (dirty && !(await ask(discardQuestion))) return
    go()
  }
  const openOther = (id: string) => leaveFor(() => onOpenTask?.(id))

  const refused = save.error instanceof ApiError ? save.error.fields?.prerequisiteIds : undefined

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
        {onBack && (
          <Button
            startIcon={<BackIcon />}
            onClick={() => void leaveFor(onBack)}
            sx={{ justifySelf: 'start', alignSelf: 'flex-start', maxWidth: '100%', textAlign: 'left' }}
          >
            Back to {backTo}
          </Button>
        )}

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
            onChange={(event) => {
              setChosen(event.target.value)
              // Prerequisites belong to one project.
              setNeeded([])
            }}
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

        <NameField
          autoFocus={!task}
          required
          label="Title"
          inputRef={titleInput}
          value={title}
          onChange={setTitle}
          error={Boolean(errors.title)}
          helperText={errors.title}
          maxLength={LIMITS.taskTitle}
          readOnly={readOnly}
        />

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))' }, gap: 2 }}>
          <TextField
            select
            required
            label="Responsible"
            value={assigneeIds}
            onChange={(event) => {
              const next = event.target.value as string | MemberId[]
              setAssigneeIds(inTeamOrder(typeof next === 'string' ? (next.split(',') as MemberId[]) : next))
            }}
            error={Boolean(errors.assigneeIds)}
            helperText={errors.assigneeIds}
            disabled={readOnly}
            sx={{ gridColumn: '1 / -1' }}
            slotProps={{
              select: {
                multiple: true,
                renderValue: (value) => (
                  <Box component="span" sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {(value as MemberId[]).map((id) => {
                      const { shortName, color } = lookup(id)
                      return (
                        <Chip
                          key={id}
                          component="span"
                          size="small"
                          label={shortName}
                          sx={{ bgcolor: color.hex, borderColor: color.edge, color: COLORS.onMember }}
                        />
                      )
                    })}
                  </Box>
                ),
              },
            }}
          >
            {MEMBERS.map((member) => (
              <MenuItem key={member.id} value={member.id}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Checkbox
                    checked={assigneeIds.includes(member.id)}
                    tabIndex={-1}
                    disableRipple
                    slotProps={{ input: { 'aria-hidden': true } }}
                    sx={{ p: 0 }}
                  />
                  <MemberAvatar id={member.id} size={24} />
                  {lookup(member.id).name}
                </Box>
              </MenuItem>
            ))}
          </TextField>

          {/* Beside each other where there is room; on phones the start comes first. */}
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

          {(readOnly ? chosenTasks.length > 0 : others.length > 0) && (
            <Autocomplete
              multiple
              disableCloseOnSelect
              options={offered}
              value={chosenTasks}
              readOnly={readOnly}
              getOptionLabel={(item) => item.title}
              getOptionKey={(item) => item.id}
              isOptionEqualToValue={(item, value) => item.id === value.id}
              // Links to tasks that are not listed here, such as ones in the trash, stay.
              onChange={(_event, next) =>
                setNeeded([
                  ...needed.filter((id) => !others.some((item) => item.id === id)),
                  ...next.map((item) => item.id),
                ])
              }
              noOptionsText="No other tasks to pick"
              sx={{ gridColumn: '1 / -1' }}
              renderOption={({ key, ...props }, item, { selected }) => (
                <Box component="li" {...props} key={key} sx={{ gap: 1.5 }}>
                  <Checkbox
                    checked={selected}
                    tabIndex={-1}
                    disableRipple
                    slotProps={{ input: { 'aria-hidden': true } }}
                    sx={{ p: 0 }}
                  />
                  <Box component="span" sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
                    {item.title}
                  </Box>
                </Box>
              )}
              renderValue={(items, getItemProps) =>
                items.map((item, index) => {
                  const { key: _key, onDelete, ...props } = getItemProps({ index })
                  const { Icon, color } = PROGRESS_STYLE[item.status]
                  return (
                    <Chip
                      {...props}
                      key={item.id}
                      icon={<Icon titleAccess={progressLabel(item.status)} sx={{ '&&': { color } }} />}
                      label={item.title}
                      title={`Open ${item.title}`}
                      onMouseDown={(event) => event.stopPropagation()}
                      onClick={(event) => {
                        event.stopPropagation()
                        void openOther(item.id)
                      }}
                      onDelete={readOnly ? undefined : onDelete}
                    />
                  )
                })
              }
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Prerequisites"
                  error={Boolean(refused)}
                  helperText={
                    refused ?? (chosenTasks.length > 0 ? 'Choose one to open it' : 'Tasks to finish before this one')
                  }
                />
              )}
            />
          )}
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
              {linksIn(notes).length > 0 && (
                <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 0.5 }}>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    Links in the notes
                  </Typography>
                  {linksIn(notes).map((href) => (
                    <TextLink key={href} href={href}>
                      {href}
                    </TextLink>
                  ))}
                </Box>
              )}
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
