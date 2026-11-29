// Short dated notes on a task, newest first.
import SendIcon from '@mui/icons-material/SendRounded'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import dayjs from 'dayjs'
import { useState } from 'react'
import { LIMITS } from '../../shared/limits.js'
import { validateUpdate } from '../../shared/validate.js'
import { errorMessage } from '../../shared/errors.js'
import { api } from '../lib/api/index.ts'
import { useChange, useMemberLookup, useUpdates } from '../lib/queries.ts'
import { updateQuestion } from '../lib/questions.ts'
import { BORDER, COLORS, RADIUS } from '../theme/colors.ts'
import { LinkedText } from './LinkedText.tsx'
import { MemberAvatar } from './Member.tsx'
import { useConfirm } from './useConfirm.ts'
import { useMessages } from './useMessages.ts'

interface TaskUpdatesProps {
  taskId: string
  readOnly: boolean
  /** The text being typed, held by the form so leaving can warn about it. */
  draft: string
  onDraftChange: (draft: string) => void
  autoFocus?: boolean
}

export function TaskUpdates({ taskId, readOnly, draft, onDraftChange, autoFocus }: TaskUpdatesProps) {
  const updates = useUpdates(taskId)
  const lookup = useMemberLookup()
  const showMessage = useMessages()
  const ask = useConfirm()
  const post = useChange((body: string) => api.addUpdate(taskId, body))
  const [tried, setTried] = useState(false)
  const error = tried ? validateUpdate(draft).body : undefined

  async function submit() {
    setTried(true)
    if (post.isPending || validateUpdate(draft).body) return
    if (!(await ask(updateQuestion(draft)))) return
    post.mutate(draft, {
      onSuccess: () => {
        onDraftChange('')
        setTried(false)
        showMessage({ text: 'Update posted' })
      },
    })
  }

  return (
    <Box component="section" aria-label="Updates" sx={{ display: 'grid', gap: 1 }}>
      <Typography variant="h3" component="h3">
        Updates
      </Typography>

      {!readOnly && (
        <>
          <TextField
            multiline
            minRows={2}
            autoFocus={autoFocus}
            label="Add an update"
            placeholder="What’s happening?"
            value={draft}
            onChange={(event) => onDraftChange(event.target.value)}
            error={Boolean(error) || post.isError}
            helperText={error ?? (post.isError ? errorMessage(post.error) : undefined)}
            slotProps={{ htmlInput: { maxLength: LIMITS.update } }}
          />
          <Button startIcon={<SendIcon />} loading={post.isPending} onClick={() => void submit()} sx={{ justifySelf: 'start' }}>
            {post.isError ? 'Retry' : 'Post update'}
          </Button>
        </>
      )}

      {updates.isError ? (
        <Button color="error" onClick={() => void updates.refetch()}>
          Updates did not load. Try again
        </Button>
      ) : updates.data?.length === 0 ? (
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          No updates yet.
        </Typography>
      ) : (
        <Box component="ul" sx={{ display: 'grid', gap: 1, m: 0, p: 0, listStyle: 'none' }}>
          {updates.data?.map((update) => (
            <Box
              component="li"
              key={update.id}
              sx={{ display: 'flex', gap: 1.25, p: 1.25, border: BORDER.card, borderRadius: RADIUS.control, bgcolor: COLORS.surface }}
            >
              <MemberAvatar id={update.authorId} size={28} />
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  <strong>{lookup(update.authorId).shortName}</strong> ·{' '}
                  {dayjs(update.createdAt).format('MMM D, h:mm A')}
                </Typography>
                <Typography sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
                  <LinkedText text={update.body} />
                </Typography>
              </Box>
            </Box>
          ))}
        </Box>
      )}
    </Box>
  )
}
