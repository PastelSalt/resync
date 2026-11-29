import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import dayjs, { type Dayjs } from 'dayjs'
import { useState } from 'react'
import { LIMITS } from '../../shared/limits.js'
import type { Milestone } from '../../shared/types.js'
import { validateMilestone } from '../../shared/validate.js'
import { errorMessage } from '../lib/api/errors.ts'
import { api } from '../lib/api/index.ts'
import { useChange } from '../lib/queries.ts'
import { ResponsiveDialog } from './ResponsiveDialog.tsx'
import { useMessages } from './useMessages.ts'

interface MilestoneDialogProps {
  projectId: string
  /** Leave empty to add a new milestone. */
  milestone?: Milestone
  onClose: () => void
}

/** An empty field gives '', and so does a date that is not complete yet. */
const toDate = (value: Dayjs | null) => (value?.isValid() && value.year() >= 2000 ? value.format('YYYY-MM-DD') : '')

export function MilestoneDialog({ projectId, milestone, onClose }: MilestoneDialogProps) {
  const [name, setName] = useState(milestone?.name ?? '')
  const [due, setDue] = useState<Dayjs | null>(milestone ? dayjs(milestone.dueDate) : null)
  const [submitted, setSubmitted] = useState(false)
  const showMessage = useMessages()
  const values = { name, dueDate: toDate(due) }
  const save = useChange((input: typeof values) =>
    milestone ? api.updateMilestone(milestone.id, input) : api.createMilestone(projectId, input),
  )
  const errors = submitted ? validateMilestone(values) : {}
  const dirty = name !== (milestone?.name ?? '') || values.dueDate !== (milestone?.dueDate ?? '')

  function submit() {
    setSubmitted(true)
    if (save.isPending || Object.keys(validateMilestone(values)).length > 0) return
    save.mutate(values, {
      onSuccess: () => {
        showMessage({ text: milestone ? 'Milestone saved' : `Added the milestone “${values.name.trim()}”` })
        onClose()
      },
    })
  }

  return (
    <ResponsiveDialog
      title={milestone ? 'Edit milestone' : 'Add milestone'}
      dirty={dirty}
      onClose={onClose}
      onSubmit={submit}
      actions={(requestClose) => (
        <>
          <Button onClick={requestClose}>Cancel</Button>
          <Button type="submit" variant="contained" loading={save.isPending}>
            {save.isError ? 'Retry' : milestone ? 'Save' : 'Add milestone'}
          </Button>
        </>
      )}
    >
      {save.isError && <Alert severity="error">{errorMessage(save.error)}</Alert>}
      <TextField
        autoFocus
        required
        label="Milestone name"
        value={name}
        onChange={(event) => setName(event.target.value)}
        error={Boolean(errors.name)}
        helperText={errors.name ?? 'A long-term goal, such as “Prototype ready”'}
        slotProps={{ htmlInput: { maxLength: LIMITS.milestoneName } }}
      />
      <DatePicker
        label="Due date"
        format="MMM D, YYYY"
        value={due}
        onChange={setDue}
        slotProps={{
          textField: {
            fullWidth: true,
            required: true,
            error: Boolean(errors.dueDate),
            helperText: errors.dueDate,
          },
        }}
      />
    </ResponsiveDialog>
  )
}
