// The sign-in screen. There is no password: it only decides whose name is used.
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import Typography from '@mui/material/Typography'
import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import type { MemberId } from '../../shared/members.js'
import { MemberButtons } from '../components/MemberButtons.tsx'
import { useConfirm } from '../components/useConfirm.ts'
import { takeSignOut } from '../components/useSignOut.ts'
import { DEVICE_KEYS, writeSetting } from '../lib/device.ts'
import { useMemberLookup } from '../lib/queries.ts'
import { signInQuestion } from '../lib/questions.ts'

export function WhoAreYouPage() {
  const ask = useConfirm()
  const lookup = useMemberLookup()
  const navigate = useNavigate()

  useEffect(() => {
    document.title = 'Sign in · Resync'
  }, [])

  async function signIn(id: MemberId) {
    if (!(await ask(signInQuestion(lookup(id).name)))) return
    // A shared link stays open on a first visit; after a sign out, start at Home.
    if (takeSignOut()) await navigate('/', { replace: true })
    writeSetting(DEVICE_KEYS.memberId, id)
  }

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
            Pick your own name to sign in. To change it later, sign out first.
          </Typography>
        </Box>
        <MemberButtons onPick={(id) => void signIn(id)} />
      </Card>
    </Box>
  )
}
