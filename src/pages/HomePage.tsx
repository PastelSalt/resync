import Box from '@mui/material/Box'
import type { MemberId } from '../../shared/members.js'
import { MyTasks } from '../components/MyTasks.tsx'
import { PageTitle } from '../components/PageTitle.tsx'
import { ProjectsSection } from '../components/ProjectsSection.tsx'
import { TeamOverview } from '../components/TeamOverview.tsx'
import { WhatsNew } from '../components/WhatsNew.tsx'
import { useMemberLookup } from '../lib/queries.ts'

/** The first page: what changed, what you need to do, the team, then the projects. */
export function HomePage({ memberId }: { memberId: MemberId }) {
  const member = useMemberLookup()(memberId)

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: { xs: 2, sm: 3 }, maxWidth: 1200, mx: 'auto' }}>
      <PageTitle>Hi, {member.shortName}</PageTitle>
      {/* New keys close dialogs and collapse lists when the name changes. */}
      <WhatsNew key={`new-${memberId}`} memberId={memberId} />
      <MyTasks key={`todo-${memberId}`} memberId={memberId} />
      <TeamOverview />
      <ProjectsSection />
    </Box>
  )
}
