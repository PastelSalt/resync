import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import dayjs, { type Dayjs } from 'dayjs'
import { useState } from 'react'
import { LIMITS } from '../../shared/limits.js'
import type { Project } from '../../shared/types.js'
import { validateProject } from '../../shared/validate.js'
import { errorMessage } from '../../shared/errors.js'
import { api } from '../lib/api/index.ts'
import { formatDay, todayString } from '../lib/dates.ts'
import { useChange } from '../lib/queries.ts'
import { addedLines, addQuestion, changeLines, saveQuestion } from '../lib/questions.ts'
import { DateProvider } from './DateProvider.tsx'
import { ResponsiveDialog } from './ResponsiveDialog.tsx'
import { useConfirm } from './useConfirm.ts'
import { useMessages } from './useMessages.ts'

interface ProjectDialogProps {
  /** Leave empty to add a new project. */
  project?: Project
  onClose: () => void
  onSaved?: (project: Project) => void
}

/** No date gives null; a half-typed date gives '', which the check rejects. */
const toTarget = (value: Dayjs | null) => {
  if (!value) return null
  return value.isValid() && value.year() >= 2000 ? value.format('YYYY-MM-DD') : ''
}

export function ProjectDialog({ project, onClose, onSaved }: ProjectDialogProps) {
  const [name, setName] = useState(project?.name ?? '')
  const [description, setDescription] = useState(project?.description ?? '')
  const [target, setTarget] = useState<Dayjs | null>(project?.targetDate ? dayjs(project.targetDate) : null)
  const [submitted, setSubmitted] = useState(false)
  const showMessage = useMessages()
  const ask = useConfirm()
  const values = { name, description, targetDate: toTarget(target) }
  const save = useChange((input: typeof values) =>
    project ? api.updateProject(project.id, input) : api.createProject(input),
  )
  const errors = submitted ? validateProject(values) : {}
  const dirty =
    name !== (project?.name ?? '') ||
    description !== (project?.description ?? '') ||
    values.targetDate !== (project?.targetDate ?? null)

  function question() {
    const day = (date: string | null) => (date ? formatDay(date, todayString()) : '')
    if (!project) {
      return addQuestion('project', name.trim(), addedLines([['Target date', day(values.targetDate)]]))
    }
    const changes = changeLines([
      { label: 'Name', from: project.name, to: name },
      { label: 'Description', from: project.description, to: description, long: true },
      { label: 'Target date', from: day(project.targetDate), to: day(values.targetDate) },
    ])
    return changes.length > 0 ? saveQuestion(project.name, changes) : null
  }

  async function submit(requestClose: () => void) {
    setSubmitted(true)
    if (save.isPending || Object.keys(validateProject(values)).length > 0) return
    const asked = question()
    if (!asked) return requestClose()
    if (!(await ask(asked))) return
    save.mutate(values, {
      onSuccess: (saved) => {
        showMessage({ text: project ? 'Project saved' : 'Project added' })
        onClose()
        onSaved?.(saved)
      },
    })
  }

  return (
    <DateProvider>
      <ResponsiveDialog
        title={project ? 'Edit project' : 'Add project'}
        dirty={dirty}
        onClose={onClose}
        onSubmit={(requestClose) => void submit(requestClose)}
        actions={(requestClose) => (
          <>
            <Button onClick={requestClose}>Cancel</Button>
            <Button type="submit" variant="contained" loading={save.isPending}>
              {save.isError ? 'Retry' : project ? 'Save' : 'Add project'}
            </Button>
          </>
        )}
      >
        {save.isError && <Alert severity="error">{errorMessage(save.error)}</Alert>}
        <TextField
          autoFocus
          required
          label="Project name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          error={Boolean(errors.name)}
          helperText={errors.name}
          slotProps={{ htmlInput: { maxLength: LIMITS.projectName } }}
        />
        <TextField
          label="Description (optional)"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          multiline
          minRows={3}
          error={Boolean(errors.description)}
          helperText={errors.description}
          slotProps={{ htmlInput: { maxLength: LIMITS.projectDescription } }}
        />
        <DatePicker
          label="Target date (optional)"
          format="MMM D, YYYY"
          value={target}
          onChange={setTarget}
          slotProps={{
            field: { clearable: true },
            textField: {
              fullWidth: true,
              error: Boolean(errors.targetDate),
              helperText: errors.targetDate ?? 'When the whole project is due',
            },
          }}
        />
      </ResponsiveDialog>
    </DateProvider>
  )
}
