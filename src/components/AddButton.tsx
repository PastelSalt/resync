import AddIcon from '@mui/icons-material/AddRounded'
import Button from '@mui/material/Button'
import Fab from '@mui/material/Fab'
import { useIsPhone } from '../lib/screen.ts'

/** A floating button on phones, a normal button elsewhere. */
export function AddButton({ label, onClick }: { label: string; onClick: () => void }) {
  const phone = useIsPhone()

  if (!phone) {
    return (
      <Button variant="contained" startIcon={<AddIcon />} onClick={onClick}>
        {label}
      </Button>
    )
  }
  return (
    <Fab
      variant="extended"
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
      <AddIcon sx={{ mr: 1 }} />
      {label}
    </Fab>
  )
}
