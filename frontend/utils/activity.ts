import type { ActivityLevel, Group } from '~/types'

/**
 * Group activity classification (frontend simulation).
 *
 * score (0–100) =
 *   50% message velocity   – messages today per 100 members, capped at 25
 *   35% active-member ratio – active members ÷ members, capped at 30 %
 *   15% momentum           – week-over-week growth, mapped from −20 % … +40 %
 *
 *   ≥ 60  → TOOPING  (highly active)
 *   ≥ 30  → MIDING   (moderately active)
 *   else  → LOODING  (low activity)
 *
 * In Phase 2 the backend will compute this from real message counts.
 */
export function activityScore(g: Pick<Group, 'messagesToday' | 'memberCount' | 'activeMembers' | 'growth'>): number {
  const members = Math.max(1, g.memberCount)
  const velocity = Math.min(1, (g.messagesToday / members) * 100 / 25)
  const activeRatio = Math.min(1, g.activeMembers / members / 0.3)
  const momentum = Math.min(1, Math.max(0, (g.growth + 20) / 60))
  return Math.round((velocity * 0.5 + activeRatio * 0.35 + momentum * 0.15) * 100)
}

export function classifyActivity(g: Pick<Group, 'messagesToday' | 'memberCount' | 'activeMembers' | 'growth'>): ActivityLevel {
  const s = activityScore(g)
  if (s >= 60) return 'tooping'
  if (s >= 30) return 'miding'
  return 'looding'
}

export interface ActivityMeta {
  label: string
  short: string
  description: string
  icon: 'flame' | 'zap' | 'moon'
  /** badge classes */
  badge: string
  /** solid dot / bar colour */
  dot: string
  text: string
  ring: string
}

export const ACTIVITY_META: Record<ActivityLevel, ActivityMeta> = {
  tooping: {
    label: 'Tooping',
    short: 'TOOPING',
    description: 'Highly active – the buzz never stops',
    icon: 'flame',
    badge: 'bg-tooping-soft text-tooping dark:bg-tooping/15 dark:text-[#FF8A6B] ring-1 ring-tooping/20',
    dot: 'bg-tooping',
    text: 'text-tooping',
    ring: 'ring-tooping',
  },
  miding: {
    label: 'Miding',
    short: 'MIDING',
    description: 'Moderately active – steady conversations',
    icon: 'zap',
    badge: 'bg-miding-soft text-[#B87400] dark:bg-miding/15 dark:text-miding ring-1 ring-miding/25',
    dot: 'bg-miding',
    text: 'text-miding',
    ring: 'ring-miding',
  },
  looding: {
    label: 'Looding',
    short: 'LOODING',
    description: 'Low activity – calm and quiet',
    icon: 'moon',
    badge: 'bg-looding-soft text-[#1F7AD6] dark:bg-looding/15 dark:text-[#7CC0FF] ring-1 ring-looding/20',
    dot: 'bg-looding',
    text: 'text-looding',
    ring: 'ring-looding',
  },
}
