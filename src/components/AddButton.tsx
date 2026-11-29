import AddIcon from '@mui/icons-material/AddRounded'
import Button from '@mui/material/Button'
import Fab from '@mui/material/Fab'
import { useSyncExternalStore } from 'react'
import { useIsPhone } from '../lib/screen.ts'

function watchScroll(listener: () => void) {
  window.addEventListener('scroll', listener, { passive: true })
  return () => window.removeEventListener('scroll', listener)
}

/** A floating button on phones, a normal button elsewhere. */
export function AddButton({ label, onClick }: { label: string; onClick: () => void }) {
  const phone = useIsPhone()
  // Scrolled down, it covers less of the list.
  const scrolled = useSyncExternalStore(watchScroll, () => window.scrollY > 40)

  if (!phone) {
    return (
      <Button variant="contained" startIcon={<AddIcon />} onClick={onClick}>
        {label}
      </Button>
    )
  }
  return (
    <Fab
      variant={scrolled ? 'circular' : 'extended'}
      aria-label={label}
      color="primary"
      onClick={onClick}
      sx={{
        position: 'fixed',
        right: 16,
        bottom: 'calc(16px + env(safe-area-inset-bottom))',
        zIndex: 'appBar',
        textTransform: 'none',
        fontSize: '1rem',
      }}
    >
      <AddIcon sx={{ mr: scrolled ? 0 : 1 }} />
      {!scrolled && label}
    </Fab>
  )
}
