import { computed, ref, watch } from 'vue'
import { USERS } from '~/data/users'
import { WEEKLY_STATS, MY_BASE_STATS, type UserStats } from '~/data/stats'
import { persistedRef } from './persist'
import { useGappies } from './useGappies'
import { useGamification } from './useGamification'
import { useNotifications } from './useNotifications'

/**
 * Ranking badges ("promotions").
 * Every week people are ranked in each category. The top 3 in a category
 * earn a badge (#1 gold, #2 silver, #3 bronze) that is shown next to their
 * name everywhere in the app.
 *
 * Fair play: only the first DAILY_MESSAGE_CAP messages per day count towards
 * "Top Messenger", so spamming can't buy a badge.
 */
export type BadgeCategory = 'starter' | 'messenger' | 'loved' | 'connector' | 'builder' | 'goppa' | 'streak'
export type BadgeTier = 1 | 2 | 3

export interface CategoryDef {
  id: BadgeCategory
  title: string
  emoji: string
  stat: keyof UserStats | 'gappies'
  unit: string
  how: string
}

export const BADGE_CATEGORIES: CategoryDef[] = [
  { id: 'starter', title: 'Top Chat Starter', emoji: '🚀', stat: 'chatsStarted', unit: 'chats started', how: 'Start new conversations with your Gappies or create group chats.' },
  { id: 'messenger', title: 'Top Messenger', emoji: '💬', stat: 'messagesSent', unit: 'messages', how: 'Send messages to friends and groups (up to 60 a day count).' },
  { id: 'loved', title: 'Most Loved', emoji: '❤️', stat: 'reactionsReceived', unit: 'reactions', how: 'Get emoji reactions on your messages.' },
  { id: 'connector', title: 'Top Connector', emoji: '🤝', stat: 'gappies', unit: 'Gappies', how: 'Add new Gappies and accept requests.' },
  { id: 'builder', title: 'Group Builder', emoji: '🏠', stat: 'groupsCreated', unit: 'groups made', how: 'Create groups for your people.' },
  { id: 'goppa', title: 'Top Goppa', emoji: '📣', stat: 'goppas', unit: 'Goppas shared', how: 'Share news and updates with "New Goppa".' },
  { id: 'streak', title: 'Streak Star', emoji: '🔥', stat: 'streak', unit: 'day streak', how: 'Open Gappora every day.' },
]

export const TIER_STYLE: Record<BadgeTier, { label: string, chip: string, ring: string }> = {
  1: { label: 'Gold', chip: 'bg-gradient-to-br from-[#FFE08A] to-[#F5A300] text-[#5A3A00]', ring: 'ring-[#F5A300]' },
  2: { label: 'Silver', chip: 'bg-gradient-to-br from-[#F1F3F8] to-[#AEB6C8] text-[#363C4E]', ring: 'ring-[#AEB6C8]' },
  3: { label: 'Bronze', chip: 'bg-gradient-to-br from-[#F6C9A2] to-[#C57A45] text-[#4A2510]', ring: 'ring-[#C57A45]' },
}

export interface EarnedBadge {
  category: CategoryDef
  rank: BadgeTier
  value: number
}

export const DAILY_MESSAGE_CAP = 60

interface MyStats {
  chatsStarted: number
  messagesSent: number
  reactionsReceived: number
  groupsCreated: number
  goppas: number
  day: string
  messagesToday: number
  /** last announced rank per category (to detect promotions) */
  announced: Partial<Record<BadgeCategory, number>>
}

const today = () => new Date().toDateString()
const mine = persistedRef<MyStats>('my-stats', () => ({ ...MY_BASE_STATS, day: today(), messagesToday: 0, announced: {} }))

/** Promotion popup queue */
const promotions = ref<EarnedBadge[]>([])
let watching = false

export function useBadges() {
  const gappies = useGappies()
  const game = useGamification()

  function statsOf(userId: string): Record<CategoryDef['stat'], number> {
    if (userId === 'me') {
      return {
        chatsStarted: mine.value.chatsStarted,
        messagesSent: mine.value.messagesSent,
        reactionsReceived: mine.value.reactionsReceived,
        groupsCreated: mine.value.groupsCreated,
        goppas: mine.value.goppas,
        streak: game.state.value.streak,
        gappies: gappies.gappies.value.length * 12, // weekly "connection activity" scale for the demo user
      }
    }
    const s = WEEKLY_STATS[userId]
    const u = USERS.find(x => x.id === userId)
    return {
      chatsStarted: s?.chatsStarted ?? 0,
      messagesSent: s?.messagesSent ?? 0,
      reactionsReceived: s?.reactionsReceived ?? 0,
      groupsCreated: s?.groupsCreated ?? 0,
      goppas: s?.goppas ?? 0,
      streak: s?.streak ?? 0,
      gappies: Math.round((u?.gappiesCount ?? 0) / 2),
    }
  }

  /** Full ranking for a category, highest first */
  function leaderboard(cat: BadgeCategory) {
    const def = BADGE_CATEGORIES.find(c => c.id === cat)!
    return ['me', ...USERS.map(u => u.id)]
      .map(id => ({ userId: id, value: statsOf(id)[def.stat] }))
      .sort((a, b) => b.value - a.value || (a.userId === 'me' ? -1 : 1))
      .map((e, i) => ({ ...e, rank: i + 1 }))
  }

  const boards = computed(() => Object.fromEntries(BADGE_CATEGORIES.map(c => [c.id, leaderboard(c.id)])) as Record<BadgeCategory, ReturnType<typeof leaderboard>>)

  /** Badges a user currently holds (top 3 in any category), best first */
  function badgesFor(userId: string): EarnedBadge[] {
    const out: EarnedBadge[] = []
    for (const c of BADGE_CATEGORIES) {
      const entry = boards.value[c.id].find(e => e.userId === userId)
      if (entry && entry.rank <= 3) out.push({ category: c, rank: entry.rank as BadgeTier, value: entry.value })
    }
    return out.sort((a, b) => a.rank - b.rank)
  }

  function rankOf(userId: string, cat: BadgeCategory) {
    return boards.value[cat].find(e => e.userId === userId)?.rank ?? 99
  }

  // ── live tracking for the signed-in user
  function rollDay() {
    if (mine.value.day !== today()) {
      mine.value.day = today()
      mine.value.messagesToday = 0
    }
  }
  function trackMessage() {
    rollDay()
    if (mine.value.messagesToday >= DAILY_MESSAGE_CAP) return
    mine.value.messagesToday += 1
    mine.value.messagesSent += 1
  }
  const trackChatStarted = () => { mine.value.chatsStarted += 1 }
  const trackGroupCreated = () => { mine.value.groupsCreated += 1 }
  const trackGoppa = () => { mine.value.goppas += 1 }
  const trackReaction = () => { mine.value.reactionsReceived += 1 }

  // ── promotion detection (set up once)
  if (!watching) {
    watching = true
    // seed announced ranks so existing badges don't pop up on first load
    for (const c of BADGE_CATEGORIES) mine.value.announced[c.id] ??= rankOf('me', c.id)
    watch(boards, () => {
      for (const c of BADGE_CATEGORIES) {
        const r = rankOf('me', c.id)
        const prev = mine.value.announced[c.id] ?? 99
        if (r < prev && r <= 3) {
          const value = statsOf('me')[c.stat]
          promotions.value.push({ category: c, rank: r as BadgeTier, value })
          useNotifications().push({ type: 'achievement', title: 'You were promoted! 🎉', body: `You are now #${r} ${c.title} this week`, link: '/rewards' })
          game.award(r === 1 ? 100 : 50, `Promoted: #${r} ${c.title}`, true)
        }
        mine.value.announced[c.id] = r
      }
    }, { deep: true })
  }

  return {
    mine,
    statsOf,
    leaderboard,
    boards,
    badgesFor,
    rankOf,
    promotions,
    trackMessage,
    trackChatStarted,
    trackGroupCreated,
    trackGoppa,
    trackReaction,
  }
}
