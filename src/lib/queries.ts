import {
  QueryClient,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { memberSeed, type MemberId } from '../../shared/members.js'
import { colorOf } from '../../shared/palette.js'
import type { HistoryFilters, ProjectDetail, ProjectView, Task } from '../../shared/types.js'
import { ApiError } from './api/errors.ts'
import { api } from './api/index.ts'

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

export const useProject = (id: string) =>
  useQuery({ queryKey: ['project', id], queryFn: () => api.getProject(id) })

export const useHistory = (filters: HistoryFilters) =>
  useInfiniteQuery({
    queryKey: ['history', filters],
    queryFn: ({ pageParam }) => api.getHistory(filters, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.nextCursor ?? undefined,
  })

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

/** Ticks a task at once and puts it back if saving fails. */
export function useToggleDone(projectId: string, onError: (error: unknown, task: Task) => void) {
  const client = useQueryClient()
  const key = ['project', projectId]
  return useMutation({
    mutationFn: (task: Task) => api.updateTask(task.id, { isDone: !task.isDone }),
    onMutate: async (task) => {
      await client.cancelQueries({ queryKey: key })
      const previous = client.getQueryData<ProjectDetail>(key)
      if (previous) {
        client.setQueryData<ProjectDetail>(key, {
          ...previous,
          tasks: previous.tasks.map((item) =>
            item.id === task.id ? { ...item, isDone: !task.isDone } : item,
          ),
        })
      }
      return { previous }
    },
    onError: (error, task, context) => {
      if (context?.previous) client.setQueryData(key, context.previous)
      onError(error, task)
    },
    onSettled: () => {
      void client.invalidateQueries()
    },
  })
}
