import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import { COLORS, faded } from '../theme/colors.ts'
import Button from '@mui/material/Button'
import Snackbar from '@mui/material/Snackbar'
import { useCallback, useState, type ReactNode } from 'react'
import { clampLines } from './clamp.ts'
import { MessageContext, type Message } from './useMessages.ts'

export function MessageProvider({ children }: { children: ReactNode }) {
  const [current, setCurrent] = useState<(Message & { key: number }) | null>(null)
  const [open, setOpen] = useState(false)

  const show = useCallback((message: Message) => {
    setCurrent({ ...message, key: Date.now() })
    setOpen(true)
  }, [])

  return (
    <MessageContext.Provider value={show}>
      {children}
      <Snackbar
        key={current?.key}
        open={open}
        // Messages with a button stay longer so there is time to press it.
        autoHideDuration={current?.actionLabel ? 8000 : 4000}
        onClose={(_event, reason) => {
          if (reason !== 'clickaway') setOpen(false)
        }}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        // Phones keep messages above the floating button.
        sx={{ bottom: { xs: 'calc(84px + env(safe-area-inset-bottom))', sm: 24 } }}
      >
        <Alert
          severity={current?.severity ?? 'success'}
          sx={{ width: '100%', boxShadow: `0 6px 18px ${faded(COLORS.shadow, 20)}` }}
          action={
            current?.actionLabel ? (
              <Button
                color="inherit"
                onClick={() => {
                  setOpen(false)
                  current.onAction?.()
                }}
              >
                {current.actionLabel}
              </Button>
            ) : undefined
          }
        >
          {/* A long task name must not make the message cover the page. */}
          <Box component="span" sx={{ ...clampLines(3), overflowWrap: 'anywhere' }}>
            {current?.text}
          </Box>
        </Alert>
      </Snackbar>
    </MessageContext.Provider>
  )
}
