// Account and the things used now and then.
import DeleteIcon from '@mui/icons-material/DeleteOutlineRounded'
import DownloadIcon from '@mui/icons-material/DownloadRounded'
import ChevronIcon from '@mui/icons-material/ChevronRightRounded'
import LogoutIcon from '@mui/icons-material/LogoutRounded'
import GuideIcon from '@mui/icons-material/MenuBookRounded'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import Typography from '@mui/material/Typography'
import { useQueryClient } from '@tanstack/react-query'
import { useEffect, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router'
import type { MemberId } from '../../shared/members.js'
import { ColorPicker } from '../components/ColorPicker.tsx'
import { MemberAvatar } from '../components/Member.tsx'
import { Banner, Page } from '../components/page.tsx'
import { ThemePicker } from '../components/ThemePicker.tsx'
import { useActions } from '../components/useActions.ts'
import { useConfirm } from '../components/useConfirm.ts'
import { useMessages } from '../components/useMessages.ts'
import { useSignOut } from '../components/useSignOut.ts'
import { api, isSampleData, resetSampleData } from '../lib/api/index.ts'
import { todayString } from '../lib/dates.ts'
import { downloadFile } from '../lib/download.ts'
import { useMemberLookup } from '../lib/queries.ts'
import { resetQuestion } from '../lib/questions.ts'

interface SectionProps {
  /** Lets a link lead straight here. */
  id?: string
  title: string
  text?: string
  /** Spans both columns. */
  wide?: boolean
  children: ReactNode
}

function Section({ id, title, text, wide, children }: SectionProps) {
  return (
    <Card
      id={id}
      component="section"
      sx={{ scrollMarginTop: 72, p: { xs: 2, sm: 3 }, display: 'grid', alignContent: 'start', gap: 2, gridColumn: wide ? '1 / -1' : 'auto' }}
    >
      <Box>
        <Typography variant="h3" component="h2">
          {title}
        </Typography>
        {text && <Typography sx={{ color: 'text.secondary', mt: 0.5 }}>{text}</Typography>}
      </Box>
      {children}
    </Card>
  )
}

const steps = (items: string[]) => (
  <Box component="ol" sx={{ m: 0, pl: 2.5, display: 'grid', gap: 0.5 }}>
    {items.map((item) => (
      <li key={item}>{item}</li>
    ))}
  </Box>
)

export function MorePage({ memberId }: { memberId: MemberId }) {
  const actions = useActions()
  const showMessage = useMessages()
  const client = useQueryClient()
  const ask = useConfirm()
  const signOut = useSignOut(memberId)
  const member = useMemberLookup()(memberId)
  const { hash, key } = useLocation()

  useEffect(() => {
    if (!hash) return
    // After the page has been scrolled to its top for the new address.
    const frame = requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView())
    return () => cancelAnimationFrame(frame)
  }, [hash, key])

  async function reset() {
    if (!(await ask(resetQuestion))) return
    resetSampleData()
    void client.resetQueries()
    showMessage({ text: 'Sample data reset' })
  }

  return (
    <Page>
      <Banner title="More" text="Your account, and the things used now and then." />

      <Box
        sx={{
          display: 'grid',
          gap: { xs: 2, md: 3 },
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' },
        }}
      >

      <Section title="Account">
        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1.5 }}>
          <MemberAvatar id={memberId} size={44} />
          <Box sx={{ flex: '1 1 160px', minWidth: 0 }}>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Signed in as
            </Typography>
            <Typography sx={{ fontWeight: 600 }}>{member.name}</Typography>
          </Box>
          <Button variant="outlined" startIcon={<LogoutIcon />} onClick={() => void signOut()}>
            Sign out
          </Button>
        </Box>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          To use another name, sign out first.
        </Typography>
      </Section>

      <Section title="Tutorial" text="New here? See how each part of Resync works.">
        <Button
          component={Link}
          to="/guide"
          variant="contained"
          startIcon={<GuideIcon />}
          endIcon={<ChevronIcon />}
          sx={{ justifySelf: 'start' }}
        >
          Open tutorial
        </Button>
      </Section>

      <Section wide title="Your color" text="Everyone sees this color on your tasks.">
        <ColorPicker memberId={memberId} />
      </Section>

      <Section wide id="appearance" title="Appearance" text="How Resync looks on this device.">
        <ThemePicker />
      </Section>

      <Section title="Trash" text="Restore deleted items, or delete them forever.">
        <Button
          component={Link}
          to="/trash"
          variant="outlined"
          startIcon={<DeleteIcon />}
          endIcon={<ChevronIcon />}
          sx={{ justifySelf: 'start' }}
        >
          Open trash
        </Button>
      </Section>

      <Section title="Backup" text="Download everything, including history, archived and deleted items.">
        <Button
          variant="outlined"
          startIcon={<DownloadIcon />}
          sx={{ justifySelf: 'start' }}
          onClick={() =>
            void actions.run(async () => downloadFile(await api.exportBackup(todayString())), {
              text: 'Backup downloaded',
            })
          }
        >
          Download backup
        </Button>
      </Section>

      <Section wide title="Add to home screen" text="Open Resync like an app. It still needs an internet connection.">
        <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
        <Box>
          <Typography sx={{ fontWeight: 600 }}>iPhone and iPad (Safari)</Typography>
          {steps(['Tap the Share button.', 'Choose Add to Home Screen.', 'Tap Add.'])}
        </Box>
        <Box>
          <Typography sx={{ fontWeight: 600 }}>Android (Chrome)</Typography>
          {steps(['Open the ⋮ menu.', 'Choose Add to Home screen or Install app.', 'Confirm.'])}
        </Box>
        </Box>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          The installed app may ask you to sign in once more.
        </Typography>
      </Section>

      {isSampleData && (
        <Section
          title="Sample data"
          text="This copy is not connected to the server. Everything you see is made up and saved only in this browser."
        >
          <Button variant="outlined" color="warning" sx={{ justifySelf: 'start' }} onClick={() => void reset()}>
            Reset sample data
          </Button>
        </Section>
      )}
      </Box>
    </Page>
  )
}
