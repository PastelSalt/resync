import { QueryClient, useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback } from 'react'
import { memberSeed, type MemberId } from '../../shared/members.js'
import { colorOf } from '../../shared/palette.js'
import type { AnnouncementView, HistoryFilters, ProjectView } from '../../shared/types.js'
import { ApiError } from '../../shared/errors.js'
import { api } from './api/index.ts'
import { useSeenId, writeSetting } from './device.ts'
import { newEntries } from './overview.ts'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Retrying cannot fix a missing item or a broken rule.
      retry: (count, error) => !(error instanceof ApiError && error.status < 500) && count < 1,
      networkMode: 'always',
    },
    mutations: { networkMode: 'always' },
  },
})

export const useMembers = () => useQuery({ queryKey: ['members'], queryFn: () => api.getMembers() })

/** Name and current color of a member. Falls back to the default color while loading. */
export function useMemberLookup() {
  const { data } = useMembers()
  return (id: MemberId) => {
    const seed = memberSeed(id)
    const key = data?.find((member) => member.id === id)?.color ?? seed.defaultColor
    return { ...seed, color: colorOf(key) }
  }
}

export const useProjects = (view: ProjectView) =>
  useQuery({ queryKey: ['projects', view], queryFn: () => api.listProjects(view) })

/** Every task from active projects: used by the to-do list, team view and search. */
export const useTasks = () => useQuery({ queryKey: ['tasks'], queryFn: () => api.listTasks() })

export const useProject = (id: string) =>
  useQuery({ queryKey: ['project', id], queryFn: () => api.getProject(id) })

/** A project's milestones, for the task form. Nothing is loaded until a project is known. */
export const useMilestones = (projectId: string) =>
  useQuery({
    queryKey: ['project', projectId],
    queryFn: () => api.getProject(projectId),
    enabled: projectId !== '',
    select: (project) => project.milestones,
  })

export const useUpdates = (taskId: string) =>
  useQuery({ queryKey: ['updates', taskId], queryFn: () => api.listUpdates(taskId) })

/** A project's tasks, for the form's list of prerequisites. */
export const useProjectTasks = (projectId: string) =>
  useQuery({
    queryKey: ['project', projectId],
    queryFn: () => api.getProject(projectId),
    enabled: projectId !== '',
    select: (project) => project.tasks,
  })

export const useAnnouncements = (view: AnnouncementView) =>
  useQuery({ queryKey: ['announcements', view], queryFn: () => api.listAnnouncements(view) })

export const useHistory = (filters: HistoryFilters) =>
  useInfiniteQuery({
    queryKey: ['history', filters],
    queryFn: ({ pageParam }) => api.getHistory(filters, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.nextCursor ?? undefined,
  })

/** What others changed since this person last looked, from the newest page of history. */
export function useWhatsNew(memberId: MemberId) {
  const [seenId] = useSeenId(memberId)
  const latest = useQuery({ queryKey: ['history-latest'], queryFn: () => api.getHistory({}) })
  const entries = latest.data?.entries ?? []
  const newestId = entries.length > 0 ? Number(entries[0].id) : null
  const fresh = seenId === null ? [] : newEntries(entries, seenId, memberId)
  const markSeen = useCallback(() => {
    if (newestId !== null) writeSetting(`resync.seen.${memberId}`, String(newestId))
  }, [memberId, newestId])

  return {
    seenId,
    newestId,
    fresh,
    markSeen,
  }
}

export const useTrash = () => useQuery({ queryKey: ['trash'], queryFn: () => api.getTrash() })

/** A change to the data. Everything on screen reloads afterwards. */
export function useChange<Input, Output>(change: (input: Input) => Promise<Output>) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: change,
    onSettled: () => {
      void client.invalidateQueries()
    },
  })
}
