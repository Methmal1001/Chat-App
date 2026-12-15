const MIN = 60_000
const HOUR = 60 * MIN
const DAY = 24 * HOUR

/** ISO timestamp `n` minutes before now (used by dummy data). */
export const minutesAgo = (n: number) => new Date(Date.now() - n * MIN).toISOString()
export const hoursAgo = (n: number) => minutesAgo(n * 60)
export const daysAgo = (n: number) => minutesAgo(n * 60 * 24)

/** "just now", "5m", "3h", "Yesterday", "Mon", "12 Mar" */
export function timeAgo(iso: string, long = false): string {
  const diff = Date.now() - new Date(iso).getTime()
  if (diff < MIN) return 'just now'
  if (diff < HOUR) {
    const m = Math.floor(diff / MIN)
    return long ? `${m} min ago` : `${m}m`
  }
  if (diff < DAY) {
    const h = Math.floor(diff / HOUR)
    return long ? `${h} hr${h > 1 ? 's' : ''} ago` : `${h}h`
  }
  if (diff < 2 * DAY) return 'Yesterday'
  if (diff < 7 * DAY) {
    const d = Math.floor(diff / DAY)
    return long ? `${d} days ago` : new Date(iso).toLocaleDateString('en-GB', { weekday: 'short' })
  }
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

export function formatClock(iso: string): string {
  return new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
}

export function formatDate(iso: string, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' }) {
  return new Date(iso).toLocaleDateString('en-GB', opts)
}

/** Day separator label for chat: Today / Yesterday / Monday 12 May */
export function dayLabel(iso: string): string {
  const d = new Date(iso)
  const today = new Date()
  const y = new Date(today)
  y.setDate(today.getDate() - 1)
  if (d.toDateString() === today.toDateString()) return 'Today'
  if (d.toDateString() === y.toDateString()) return 'Yesterday'
  return d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' })
}

export function lastSeenLabel(iso: string, status: string): string {
  if (status === 'online') return 'Online'
  const ago = timeAgo(iso, true)
  return ago === 'just now' ? 'Last seen just now' : `Last seen ${ago}`
}

export function compactNumber(n: number): string {
  return new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n)
}

export function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60)
  const s = Math.floor(sec % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}

export const uid = (prefix = 'id') => `${prefix}_${Math.random().toString(36).slice(2, 9)}${Date.now().toString(36).slice(-3)}`
