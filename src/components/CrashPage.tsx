// Shown instead of the app if a page fails to draw.
import ErrorIcon from '@mui/icons-material/ReportProblemRounded'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import { EmptyState } from './States.tsx'

export function CrashPage() {
  return (
    <Box component="main" sx={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', p: 2 }}>
      <Box sx={{ width: '100%', maxWidth: 520 }}>
        <EmptyState
          main
          icon={<ErrorIcon />}
          title="Something went wrong"
          text="This page could not be shown. Reloading usually fixes it."
          action={
            <Button variant="contained" onClick={() => window.location.assign('/')}>
              Reload
            </Button>
          }
        />
      </Box>
    </Box>
  )
}
