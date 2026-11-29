import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import { useState } from 'react'
import { LIMITS } from '../../shared/limits.js'
import type { Announcement } from '../../shared/types.js'
import { validateAnnouncement } from '../../shared/validate.js'
import { errorMessage } from '../../shared/errors.js'
import { api } from '../lib/api/index.ts'
import { changedFields } from '../lib/patch.ts'
import { useChange } from '../lib/queries.ts'
import { addQuestion, changeLines, saveQuestion } from '../lib/questions.ts'
import { ResponsiveDialog } from './ResponsiveDialog.tsx'
import { useConfirm } from './useConfirm.ts'
import { useMessages } from './useMessages.ts'

interface AnnouncementDialogProps {
  /** Leave empty to post a new announcement. */
  announcement?: Announcement
  onClose: () => void
}

export function AnnouncementDialog({ announcement, onClose }: AnnouncementDialogProps) {
  // What the form opened with. The announcement may be reloaded while it is open.
  const [opened] = useState(() => ({ title: announcement?.title ?? '', body: announcement?.body ?? '' }))
  const [title, setTitle] = useState(opened.title)
  const [body, setBody] = useState(opened.body)
  const [submitted, setSubmitted] = useState(false)
  const showMessage = useMessages()
  const ask = useConfirm()
  const values = { title, body }
  const save = useChange((input: typeof values) =>
    announcement
      ? api.updateAnnouncement(announcement.id, changedFields(opened, input))
      : api.createAnnouncement(input),
  )
  const errors = submitted ? validateAnnouncement(values) : {}
  const dirty = Object.keys(changedFields(opened, values)).length > 0

  function question() {
    if (!announcement) return addQuestion('announcement', title.trim(), [])
    const changes = changeLines([
      { label: 'Title', from: opened.title, to: title },
      { label: 'Details', from: opened.body, to: body, long: true },
    ])
    return changes.length > 0 ? saveQuestion(opened.title, changes) : null
  }

  async function submit(requestClose: () => void) {
    setSubmitted(true)
    if (save.isPending || Object.keys(validateAnnouncement(values)).length > 0) return
    const asked = question()
    if (!asked) return requestClose()
    if (!(await ask(asked))) return
    save.mutate(values, {
      onSuccess: () => {
        showMessage({ text: announcement ? 'Announcement saved' : 'Announcement posted' })
        onClose()
      },
    })
  }

  return (
    <ResponsiveDialog
      title={announcement ? 'Edit announcement' : 'New announcement'}
      dirty={dirty}
      onClose={onClose}
      onSubmit={(requestClose) => void submit(requestClose)}
      actions={(requestClose) => (
        <>
          <Button onClick={requestClose}>Cancel</Button>
          <Button type="submit" variant="contained" loading={save.isPending}>
            {save.isError ? 'Retry' : announcement ? 'Save' : 'Post'}
          </Button>
        </>
      )}
    >
      {save.isError && <Alert severity="error">{errorMessage(save.error)}</Alert>}
      <TextField
        autoFocus
        required
        label="Title"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        error={Boolean(errors.title)}
        helperText={errors.title ?? 'What everyone should know'}
        slotProps={{ htmlInput: { maxLength: LIMITS.announcementTitle } }}
      />
      <TextField
        label="Details (optional)"
        value={body}
        onChange={(event) => setBody(event.target.value)}
        multiline
        minRows={4}
        error={Boolean(errors.body)}
        helperText={errors.body}
        slotProps={{ htmlInput: { maxLength: LIMITS.announcementBody } }}
      />
    </ResponsiveDialog>
  )
}
