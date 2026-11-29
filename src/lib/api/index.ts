// The one place that chooses where data comes from: the server, or made-up data
// kept in this browser. vite.config.ts decides which when the app is built.
import type { ApiClient } from '../../../shared/api.js'
import { DEVICE_KEYS, readSetting } from '../device.ts'
import { createHttpApi } from './http.ts'
import { createMockApi } from './mock.ts'
import { forgetSampleData } from './switchover.ts'

export const isSampleData = import.meta.env.VITE_SAMPLE_DATA === '1'

const getActorId = () => readSetting(DEVICE_KEYS.memberId)

const sample = isSampleData
  ? createMockApi({
      storage: {
        getItem: (key) => window.localStorage.getItem(key),
        setItem: (key, value) => window.localStorage.setItem(key, value),
        removeItem: (key) => window.localStorage.removeItem(key),
      },
      getActorId,
    })
  : null

if (!isSampleData) forgetSampleData(() => window.localStorage)

export const api: ApiClient = sample ?? createHttpApi({ getActorId })
export const resetSampleData = () => sample?.reset()
