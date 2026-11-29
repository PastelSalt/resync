// Pages loaded when first visited. The layout shows a placeholder meanwhile.
import { lazy } from 'react'
import { load } from './modules.ts'

export const AnnouncementsPage = lazy(() =>
  load.announcementsPage().then((part) => ({ default: part.AnnouncementsPage })),
)
export const GuidePage = lazy(() => load.guidePage().then((part) => ({ default: part.GuidePage })))
export const HistoryPage = lazy(() => load.historyPage().then((part) => ({ default: part.HistoryPage })))
export const MorePage = lazy(() => load.morePage().then((part) => ({ default: part.MorePage })))
export const ProjectPage = lazy(() => load.projectPage().then((part) => ({ default: part.ProjectPage })))
export const ProjectsPage = lazy(() => load.projectsPage().then((part) => ({ default: part.ProjectsPage })))
export const SearchPage = lazy(() => load.searchPage().then((part) => ({ default: part.SearchPage })))
export const TeamPage = lazy(() => load.teamPage().then((part) => ({ default: part.TeamPage })))
export const TrashPage = lazy(() => load.trashPage().then((part) => ({ default: part.TrashPage })))
