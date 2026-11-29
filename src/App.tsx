import { QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { createBrowserRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import type { MemberId } from '../shared/members.js'
import { ConfirmProvider } from './components/ConfirmProvider.tsx'
import { CrashPage } from './components/CrashPage.tsx'
import { Layout } from './components/Layout.tsx'
import { MessageProvider } from './components/MessageProvider.tsx'
import {
  AnnouncementsPage,
  GuidePage,
  HistoryPage,
  MorePage,
  ProjectPage,
  ProjectsPage,
  SearchPage,
  TeamPage,
  TrashPage,
} from './components/pages.tsx'
import { useMemberId } from './lib/device.ts'
import { queryClient } from './lib/queries.ts'
import { HomePage } from './pages/HomePage.tsx'
import { NotFoundPage } from './pages/NotFoundPage.tsx'
import { WhoAreYouPage } from './pages/WhoAreYouPage.tsx'

/** Nothing else is shown until this device knows who is using it. */
function Root() {
  const memberId = useMemberId()
  return memberId ? <Layout memberId={memberId} /> : <WhoAreYouPage />
}

/** Gives a page the chosen name. */
function WithMember({ page }: { page: (memberId: MemberId) => ReactNode }) {
  const memberId = useMemberId()
  return memberId ? page(memberId) : null
}

// A data router, so that an open form can catch the back button.
const router = createBrowserRouter([
  {
    path: '/',
    element: <Root />,
    errorElement: <CrashPage />,
    children: [
      { index: true, element: <WithMember page={(id) => <HomePage memberId={id} />} /> },
      { path: 'announcements', element: <AnnouncementsPage /> },
      { path: 'projects', element: <ProjectsPage /> },
      { path: 'team', element: <TeamPage /> },
      { path: 'projects/:id', element: <WithMember page={(id) => <ProjectPage memberId={id} />} /> },
      { path: 'search', element: <WithMember page={(id) => <SearchPage memberId={id} />} /> },
      // A new key re-reads what is new when the name changes.
      { path: 'history', element: <WithMember page={(id) => <HistoryPage key={id} memberId={id} />} /> },
      { path: 'more', element: <WithMember page={(id) => <MorePage memberId={id} />} /> },
      { path: 'trash', element: <TrashPage /> },
      { path: 'guide', element: <GuidePage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <MessageProvider>
        <ConfirmProvider>
          <RouterProvider router={router} />
        </ConfirmProvider>
      </MessageProvider>
    </QueryClientProvider>
  )
}
