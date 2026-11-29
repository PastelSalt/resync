import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogTitle from '@mui/material/DialogTitle'
import { useId } from 'react'
import type { Question } from '../lib/questions.ts'
import { COLORS, RADIUS, SMALL_TEXT } from '../theme/colors.ts'

interface ConfirmDialogProps extends Question {
  onConfirm: () => void
  onClose: () => void
}

export function ConfirmDialog({
  title,
  text,
  details = [],
  confirmLabel,
  cancelLabel = 'Cancel',
  danger,
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  const titleId = useId()
  const textId = useId()

  return (
    <Dialog
      open
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      aria-labelledby={titleId}
      aria-describedby={textId}
    >
      <DialogTitle id={titleId} sx={{ overflowWrap: 'anywhere' }}>
        {title}
      </DialogTitle>
      <DialogContent id={textId}>
        {text && <DialogContentText sx={{ overflowWrap: 'anywhere' }}>{text}</DialogContentText>}
        {details.length > 0 && (
          <Box
            component="ul"
            sx={{
              m: 0,
              mt: 1.5,
              p: 1.5,
              listStyle: 'none',
              display: 'grid',
              gap: 0.5,
              borderRadius: RADIUS.control,
              bgcolor: COLORS.soft,
              fontSize: SMALL_TEXT,
              overflowWrap: 'anywhere',
              whiteSpace: 'pre-line',
            }}
          >
            {details.map((line, index) => (
              <li key={index}>{line}</li>
            ))}
          </Box>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2, flexWrap: 'wrap' }}>
        {/* Enter answers yes, except when something would be deleted. */}
        <Button autoFocus={danger} onClick={onClose}>
          {cancelLabel}
        </Button>
        <Button autoFocus={!danger} variant="contained" color={danger ? 'error' : 'primary'} onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
