import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import { useState } from 'react'
import { LIMITS } from '../../shared/limits.js'
import type { Project } from '../../shared/types.js'
import { validateProject } from '../../shared/validate.js'
import { errorMessage } from '../lib/api/errors.ts'
import { api } from '../lib/api/index.ts'
import { useChange } from '../lib/queries.ts'
import { ResponsiveDialog } from './ResponsiveDialog.tsx'
import { useMessages } from './useMessages.ts'

interface ProjectDialogProps {
  /** Leave empty to add a new project. */
  project?: Project
  onClose: () => void
  onSaved?: (project: Project) => void
}

export function ProjectDialog({ project, onClose, onSaved }: ProjectDialogProps) {
  const [name, setName] = useState(project?.name ?? '')
  const [description, setDescription] = useState(project?.description ?? '')
  const [submitted, setSubmitted] = useState(false)
  const showMessage = useMessages()
  const save = useChange((values: { name: string; description: string }) =>
    project ? api.updateProject(project.id, values) : api.createProject(values),
  )
  const errors = submitted ? validateProject({ name, description }) : {}

  function submit() {
    setSubmitted(true)
    if (save.isPending || Object.keys(validateProject({ name, description })).length > 0) return
    save.mutate(
      { name, description },
      {
        onSuccess: (saved) => {
          showMessage({ text: project ? 'Project saved' : 'Project added' })
          onClose()
          onSaved?.(saved)
        },
      },
    )
  }

  return (
    <ResponsiveDialog
      title={project ? 'Edit project' : 'Add project'}
      onClose={onClose}
      onSubmit={submit}
      actions={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="contained" loading={save.isPending}>
            {save.isError ? 'Retry' : project ? 'Save' : 'Add project'}
          </Button>
        </>
      }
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
    </ResponsiveDialog>
  )
}
