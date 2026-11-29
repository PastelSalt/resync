// The parts of the app loaded only when first needed, to start faster.

export const load = {
  projectDialog: () => import('./ProjectDialog.tsx'),
  taskDialog: () => import('./TaskDialog.tsx'),
  milestoneDialog: () => import('./MilestoneDialog.tsx'),
  announcementsPage: () => import('../pages/AnnouncementsPage.tsx'),
  guidePage: () => import('../pages/GuidePage.tsx'),
  historyPage: () => import('../pages/HistoryPage.tsx'),
  morePage: () => import('../pages/MorePage.tsx'),
  projectPage: () => import('../pages/ProjectPage.tsx'),
  projectsPage: () => import('../pages/ProjectsPage.tsx'),
  searchPage: () => import('../pages/SearchPage.tsx'),
  teamPage: () => import('../pages/TeamPage.tsx'),
  trashPage: () => import('../pages/TrashPage.tsx'),
}

/** How long after starting the rest is fetched, so it is ready, also offline. */
export const PRELOAD_AFTER_MS = 1500

export function preloadAll() {
  for (const part of Object.values(load)) {
    // A failure here is retried, and reported, when the part is actually opened.
    void part().catch(() => {})
  }
}
