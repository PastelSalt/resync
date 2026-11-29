// The one place that chooses where data comes from.
// Replace the sample data with the HTTP client once PLAN-B-01 is finished.
import type { ApiClient } from '../../../shared/api.js'
import { DEVICE_KEYS, readSetting } from '../device.ts'
import { createMockApi } from './mock.ts'

const sample = createMockApi({
  storage: {
    getItem: (key) => window.localStorage.getItem(key),
    setItem: (key, value) => window.localStorage.setItem(key, value),
    removeItem: (key) => window.localStorage.removeItem(key),
  },
  getActorId: () => readSetting(DEVICE_KEYS.memberId),
})

export const api: ApiClient = sample
export const isSampleData = true
export const resetSampleData = () => sample.reset()
