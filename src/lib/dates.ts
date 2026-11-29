import dayjs from 'dayjs'

const DAY_MS = 86_400_000

/** The device's date as YYYY-MM-DD. */
export function todayString(now: Date = new Date()): string {
  return dayjs(now).format('YYYY-MM-DD')
}

// Calendar arithmetic runs in UTC so daylight saving never shifts a day.
function toUtc(date: string): number {
  return Date.parse(`${date}T00:00:00Z`)
}

export function addDays(date: string, amount: number): string {
  return new Date(toUtc(date) + amount * DAY_MS).toISOString().slice(0, 10)
}

export function daysBetween(from: string, to: string): number {
  return Math.round((toUtc(to) - toUtc(from)) / DAY_MS)
}

/** 0 = Sunday */
export function weekday(date: string): number {
  return new Date(toUtc(date)).getUTCDay()
}

/** "Dec 3", with the year when it differs from today's. */
export function formatDay(date: string, today: string): string {
  return dayjs(date).format(date.slice(0, 4) === today.slice(0, 4) ? 'MMM D' : 'MMM D, YYYY')
}

/** "Dec 3 to Dec 8", or one date when both are the same day. */
export function formatRange(start: string, end: string, today: string): string {
  const first = formatDay(start, today)
  return start === end ? first : `${first} to ${formatDay(end, today)}`
}

export function formatTime(timestamp: string): string {
  return dayjs(timestamp).format('h:mm A')
}

/** "Today", "Yesterday" or a date, from a timestamp. */
export function dayHeading(timestamp: string, today: string): string {
  const date = todayString(new Date(timestamp))
  if (date === today) return 'Today'
  if (date === addDays(today, -1)) return 'Yesterday'
  return formatDay(date, today)
}
