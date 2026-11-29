import { QueryClientProvider } from '@tanstack/react-query'
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { BrowserRouter, Route, Routes } from 'react-router'
import { Layout } from './components/Layout.tsx'
import { MessageProvider } from './components/MessageProvider.tsx'
import { useMemberId } from './lib/device.ts'
import { queryClient } from './lib/queries.ts'
import { HistoryPage } from './pages/HistoryPage.tsx'
import { MorePage } from './pages/MorePage.tsx'
import { NotFoundPage } from './pages/NotFoundPage.tsx'
import { ProjectPage } from './pages/ProjectPage.tsx'
import { ProjectsPage } from './pages/ProjectsPage.tsx'
import { TrashPage } from './pages/TrashPage.tsx'
import { WhoAreYouPage } from './pages/WhoAreYouPage.tsx'

function Pages() {
  const memberId = useMemberId()
  // Nothing else is shown until this device knows who is using it.
  if (!memberId) return <WhoAreYouPage />

  return (
    <Routes>
      <Route element={<Layout memberId={memberId} />}>
        <Route index element={<ProjectsPage />} />
        <Route path="projects/:id" element={<ProjectPage memberId={memberId} />} />
        <Route path="history" element={<HistoryPage />} />
        <Route path="more" element={<MorePage memberId={memberId} />} />
        <Route path="trash" element={<TrashPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <MessageProvider>
          <BrowserRouter>
            <Pages />
          </BrowserRouter>
        </MessageProvider>
      </LocalizationProvider>
    </QueryClientProvider>
  )
}
