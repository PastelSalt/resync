// A browser that tried the app on sample data keeps some of it. It is removed once
// the app uses the server.

/**
 * Removes the sample data, and with it the last history entry each member saw:
 * the sample's higher numbers would hide what is new on the server.
 */
export function forgetSampleData(storageOf: () => Storage) {
  try {
    const storage = storageOf()
    const keys = Array.from({ length: storage.length }, (_, index) => storage.key(index) ?? '')
    if (!keys.some((key) => key.startsWith('resync.sample.'))) return
    for (const key of keys) {
      if (key.startsWith('resync.sample.') || key.startsWith('resync.seen.')) storage.removeItem(key)
    }
  } catch {
    // Storage is blocked, so nothing was kept.
  }
}
