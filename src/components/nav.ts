// Where the app's pages are in the navigation.

/** The sidebar entry or account menu that a page belongs to. */
export type Section = 'home' | 'projects' | 'team' | 'announcements' | 'search' | 'history' | 'account'

const SECTIONS: [prefix: string, section: Section][] = [
  ['/projects', 'projects'],
  ['/team', 'team'],
  ['/announcements', 'announcements'],
  ['/search', 'search'],
  ['/history', 'history'],
  ['/more', 'account'],
  ['/guide', 'account'],
  ['/trash', 'account'],
]

export function sectionOf(path: string): Section | null {
  if (path === '/') return 'home'
  return SECTIONS.find(([prefix]) => path === prefix || path.startsWith(`${prefix}/`))?.[1] ?? null
}

const TITLES: Record<string, string> = {
  '/': 'Home',
  '/projects': 'Projects',
  '/team': 'Team',
  '/announcements': 'Announcements',
  '/search': 'Search',
  '/history': 'History',
  '/more': 'More',
  '/guide': 'Tutorial',
  '/trash': 'Trash',
}

/** The browser tab title of a page. A project page sets its own once loaded. */
export const pageTitle = (path: string) => `${TITLES[path] ?? 'Page not found'} · Resync`
