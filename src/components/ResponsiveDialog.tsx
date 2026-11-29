import CloseIcon from '@mui/icons-material/CloseRounded'
import Box from '@mui/material/Box'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import IconButton from '@mui/material/IconButton'
import { useId, type FormEvent, type ReactNode } from 'react'
import { useIsPhone } from '../lib/screen.ts'

interface ResponsiveDialogProps {
  title: string
  onClose: () => void
  onSubmit?: () => void
  actions: ReactNode
  children: ReactNode
}

/** A form dialog that fills the screen on phones. */
export function ResponsiveDialog({ title, onClose, onSubmit, actions, children }: ResponsiveDialogProps) {
  const phone = useIsPhone()
  const titleId = useId()

  return (
    <Dialog open onClose={onClose} fullScreen={phone} fullWidth maxWidth="sm" aria-labelledby={titleId}>
      <Box
        component="form"
        noValidate
        onSubmit={(event: FormEvent) => {
          event.preventDefault()
          onSubmit?.()
        }}
        sx={{ display: 'flex', flexDirection: 'column', minHeight: 0, flex: 1 }}
      >
        <DialogTitle
          component="div"
          sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, pr: 1.5 }}
        >
          <Box component="h2" id={titleId} sx={{ m: 0, fontSize: '1.25rem' }}>
            {title}
          </Box>
          <IconButton aria-label="Close" onClick={onClose}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        {/* The top padding keeps floating field labels from being cut off. */}
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, '&&': { pt: 1 } }}>
          {children}
        </DialogContent>
        <DialogActions
          sx={{ px: 3, py: 2, pb: 'calc(16px + env(safe-area-inset-bottom))', flexWrap: 'wrap', gap: 1 }}
        >
          {actions}
        </DialogActions>
      </Box>
    </Dialog>
  )
}
