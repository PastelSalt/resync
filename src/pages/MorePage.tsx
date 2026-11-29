import CampaignIcon from '@mui/icons-material/CampaignRounded'
import DeleteIcon from '@mui/icons-material/DeleteOutlineRounded'
import DownloadIcon from '@mui/icons-material/DownloadRounded'
import HistoryIcon from '@mui/icons-material/HistoryRounded'
import ChevronIcon from '@mui/icons-material/ChevronRightRounded'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import Typography from '@mui/material/Typography'
import { useQueryClient } from '@tanstack/react-query'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import type { MemberId } from '../../shared/members.js'
import { ColorPicker } from '../components/ColorPicker.tsx'
import { ConfirmDialog } from '../components/ConfirmDialog.tsx'
import { MemberButtons } from '../components/MemberButtons.tsx'
import { PageTitle } from '../components/PageTitle.tsx'
import { useActions } from '../components/useActions.ts'
import { useMessages } from '../components/useMessages.ts'
import { api, isSampleData, resetSampleData } from '../lib/api/index.ts'
import { todayString } from '../lib/dates.ts'
import { DEVICE_KEYS, writeSetting } from '../lib/device.ts'
import { downloadFile } from '../lib/download.ts'

function Section({ title, text, children }: { title: string; text?: string; children: ReactNode }) {
  return (
    <Card component="section" sx={{ p: { xs: 2, sm: 3 }, display: 'grid', gap: 2 }}>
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
  const [resetting, setResetting] = useState(false)

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2, maxWidth: 760, mx: 'auto' }}>
      <PageTitle>More</PageTitle>

      <Section title="History" text="Everything that changed, by whom and when.">
        <Button
          component={Link}
          to="/history"
          startIcon={<HistoryIcon />}
          endIcon={<ChevronIcon />}
          sx={{ justifySelf: 'start' }}
        >
          Open history
        </Button>
      </Section>

      <Section title="Announcements" text="Current and archived messages for the group.">
        <Button
          component={Link}
          to="/announcements"
          variant="outlined"
          startIcon={<CampaignIcon />}
          endIcon={<ChevronIcon />}
          sx={{ justifySelf: 'start' }}
        >
          Open announcements
        </Button>
      </Section>

      <Section title="Your name" text="Used for new tasks and for the history on this device.">
        <MemberButtons selected={memberId} onPick={(id) => writeSetting(DEVICE_KEYS.memberId, id)} />
      </Section>

      <Section title="Your color" text="Everyone sees this color on your tasks.">
        <ColorPicker memberId={memberId} />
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

      <Section title="Add to home screen" text="Open Resync like an app. It still needs an internet connection.">
        <Box>
          <Typography sx={{ fontWeight: 600 }}>iPhone and iPad (Safari)</Typography>
          {steps(['Tap the Share button.', 'Choose Add to Home Screen.', 'Tap Add.'])}
        </Box>
        <Box>
          <Typography sx={{ fontWeight: 600 }}>Android (Chrome)</Typography>
          {steps(['Open the ⋮ menu.', 'Choose Add to Home screen or Install app.', 'Confirm.'])}
        </Box>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          The installed app may ask who you are once more.
        </Typography>
      </Section>

      {isSampleData && (
        <Section
          title="Sample data"
          text="The backend is not built yet. Everything you see is made up and saved only in this browser."
        >
          <Button variant="outlined" color="warning" sx={{ justifySelf: 'start' }} onClick={() => setResetting(true)}>
            Reset sample data
          </Button>
        </Section>
      )}

      {resetting && (
        <ConfirmDialog
          title="Reset sample data?"
          text="Your changes on this device are replaced with the original sample projects."
          confirmLabel="Reset"
          onClose={() => setResetting(false)}
          onConfirm={() => {
            resetSampleData()
            void client.resetQueries()
            setResetting(false)
            showMessage({ text: 'Sample data reset' })
          }}
        />
      )}
    </Box>
  )
}
