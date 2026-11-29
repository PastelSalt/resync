import CloseIcon from '@mui/icons-material/CloseRounded'
import Box from '@mui/material/Box'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import IconButton from '@mui/material/IconButton'
import { useId, type FormEvent, type ReactNode } from 'react'
import { useIsLow, useIsPhone } from '../lib/screen.ts'
import { ConfirmDialog } from './ConfirmDialog.tsx'
import { useFormGuard } from './useFormGuard.ts'

interface ResponsiveDialogProps {
  title: string
  /** True while the form holds typed changes that have not been saved. */
  dirty?: boolean
  onClose: () => void
  /** Receives the close function, for a save with nothing to save. */
  onSubmit?: (requestClose: () => void) => void
  /** Receives the close function that asks before discarding changes. */
  actions: (requestClose: () => void) => ReactNode
  children: ReactNode
}

/** A form dialog that fills the screen on phones, upright or sideways. */
export function ResponsiveDialog({
  title,
  dirty = false,
  onClose,
  onSubmit,
  actions,
  children,
}: ResponsiveDialogProps) {
  const phone = useIsPhone()
  const low = useIsLow()
  const titleId = useId()
  const guard = useFormGuard(dirty, onClose)

  return (
    <>
      <Dialog open onClose={guard.requestClose} fullScreen={phone || low} fullWidth maxWidth="sm" aria-labelledby={titleId}>
        <Box
          component="form"
          noValidate
          onSubmit={(event: FormEvent) => {
            event.preventDefault()
            onSubmit?.(guard.requestClose)
          }}
          sx={{ display: 'flex', flexDirection: 'column', minHeight: 0, flex: 1 }}
        >
          <DialogTitle
            component="div"
            sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, pr: 1.5, ...(low && { py: 0.75 }) }}
          >
            <Box component="h2" id={titleId} sx={{ m: 0, fontSize: '1.25rem' }}>
              {title}
            </Box>
            <IconButton aria-label="Close" onClick={guard.requestClose}>
              <CloseIcon />
            </IconButton>
          </DialogTitle>
          {/* The top padding keeps floating field labels from being cut off. */}
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, '&&': { pt: 1 } }}>
            {children}
          </DialogContent>
          <DialogActions
            sx={{
              px: 3,
              pt: low ? 1 : 2,
              pb: `calc(${low ? 8 : 16}px + env(safe-area-inset-bottom))`,
              flexWrap: 'wrap',
              gap: 1,
              '& > :not(style) ~ :not(style)': { ml: 0 },
            }}
          >
            {actions(guard.requestClose)}
          </DialogActions>
        </Box>
      </Dialog>

      {guard.asking && (
        <ConfirmDialog
          title="Discard changes?"
          text="What you typed in this form will be lost."
          confirmLabel="Discard"
          cancelLabel="Keep editing"
          onClose={guard.keepEditing}
          onConfirm={guard.discard}
        />
      )}
    </>
  )
}
