import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import Typography from '@mui/material/Typography'
import { MemberButtons } from '../components/MemberButtons.tsx'
import { DEVICE_KEYS, writeSetting } from '../lib/device.ts'

export function WhoAreYouPage() {
  return (
    <Box
      component="main"
      sx={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', p: 2 }}
    >
      <Card sx={{ width: '100%', maxWidth: 520, p: { xs: 2.5, sm: 4 }, display: 'grid', gap: 3 }}>
        <Box sx={{ textAlign: 'center' }}>
          <Box component="img" src="/favicon.svg" alt="" sx={{ width: 56, height: 56 }} />
          <Typography variant="h1" sx={{ mt: 1 }}>
            Who are you?
          </Typography>
          <Typography sx={{ color: 'text.secondary', mt: 0.5 }}>
            Pick your name to start. You can change it later.
          </Typography>
        </Box>
        <MemberButtons onPick={(id) => writeSetting(DEVICE_KEYS.memberId, id)} />
      </Card>
    </Box>
  )
}
