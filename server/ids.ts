// What the database will accept as an id.

export const isUuid = (value: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)

/** A history number small enough for the database. */
export const isHistoryId = (value: string) => /^\d{1,18}$/.test(value)
