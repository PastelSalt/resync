import { describeApi } from '../../../tests/apiContract.ts'
import { createMockApi } from './mock.ts'

describeApi('sample data API', () => {
  const store = new Map<string, string>()
  let actor: string | null = 'kyle'
  const api = createMockApi({
    storage: {
      getItem: (key) => store.get(key) ?? null,
      setItem: (key, value) => void store.set(key, value),
      removeItem: (key) => void store.delete(key),
    },
    getActorId: () => actor,
    delayMs: 0,
  })
  return { api, actAs: (id) => (actor = id) }
})
