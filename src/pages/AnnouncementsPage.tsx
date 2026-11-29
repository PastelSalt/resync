import ArchiveIcon from '@mui/icons-material/ArchiveRounded'
import CampaignIcon from '@mui/icons-material/CampaignRounded'
import Button from '@mui/material/Button'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import type { AnnouncementView } from '../../shared/types.js'
import { AnnouncementDialog } from '../components/AnnouncementDialog.tsx'
import { AnnouncementList } from '../components/AnnouncementList.tsx'
import { Banner, Page } from '../components/page.tsx'
import { EmptyState, ErrorState, Loading } from '../components/States.tsx'
import { useAnnouncements } from '../lib/queries.ts'

export function AnnouncementsPage() {
  const [params, setParams] = useSearchParams()
  const view: AnnouncementView = params.get('view') === 'archived' ? 'archived' : 'active'
  const [adding, setAdding] = useState(false)
  const query = useAnnouncements(view)
  // The empty screen carries its own button, so the one at the top is hidden then.
  const nothingActive = view === 'active' && query.data?.length === 0

  const announce = (
    <Button variant="contained" startIcon={<CampaignIcon />} onClick={() => setAdding(true)}>
      Announce
    </Button>
  )

  return (
    <Page>
      <Banner
        title="Announcements"
        text="Messages for the whole group. Active ones also show on Home."
        back={{ to: '/', label: 'Back to home' }}
        actions={!nothingActive && announce}
      />

      <Tabs
        value={view}
        onChange={(_event, next: AnnouncementView) =>
          setParams(next === 'archived' ? { view: next } : {}, { replace: true })
        }
      >
        <Tab value="active" label="Active" />
        <Tab value="archived" label="Archived" />
      </Tabs>

      {query.isPending ? (
        <Loading height={110} />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : query.data.length === 0 ? (
        view === 'active' ? (
          <EmptyState
            icon={<CampaignIcon />}
            title="No announcements"
            text="Post one and everyone sees it at the top of Home."
            action={announce}
          />
        ) : (
          <EmptyState
            icon={<ArchiveIcon />}
            title="Nothing archived"
            text="Choose Archive from an announcement’s menu to move it here."
          />
        )
      ) : (
        <AnnouncementList announcements={query.data} cards />
      )}

      {adding && <AnnouncementDialog onClose={() => setAdding(false)} />}
    </Page>
  )
}
