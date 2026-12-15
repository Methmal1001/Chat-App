import { computed, ref } from 'vue'
import type { Achievement, Challenge } from '~/types'
import { ACHIEVEMENTS, INITIAL_CHALLENGES, LOGIN_REWARDS, levelFromXp, levelTitle } from '~/data/gamification'
import { CURRENT_USER } from '~/data/users'
import { persistedRef } from './persist'
import { useToast } from './useToast'
import { useNotifications } from './useNotifications'

interface GameState {
  xp: number
  streak: number
  /** day index (0-6) in the weekly login calendar */
  loginDay: number
  lastClaim: string | null
  /** anti-spam: XP earned from messages today */
  messageXpToday: number
  messageXpDate: string
  achievements: Record<string, { progress: number, unlockedAt?: string }>
  challenges: Challenge[]
}

/** Messages give a little XP, capped per day so spamming is never rewarded. */
export const MESSAGE_XP = 2
export const MESSAGE_XP_DAILY_CAP = 20

const today = () => new Date().toDateString()

const state = persistedRef<GameState>('game', () => ({
  xp: CURRENT_USER.xp,
  streak: 6,
  loginDay: 6,
  lastClaim: null,
  messageXpToday: 0,
  messageXpDate: today(),
  achievements: Object.fromEntries(ACHIEVEMENTS.map(a => [a.id, { progress: a.progress, unlockedAt: a.unlockedAt }])),
  challenges: INITIAL_CHALLENGES,
}))

/** Queue of achievements waiting to be shown in the unlock popup */
const popupQueue = ref<Achievement[]>([])
/** Level-up celebration */
const levelUp = ref<number | null>(null)

export function useGamification() {
  const toast = useToast()
  const notifications = useNotifications()

  const level = computed(() => levelFromXp(state.value.xp))
  const title = computed(() => levelTitle(level.value.level))

  const achievements = computed<Achievement[]>(() =>
    ACHIEVEMENTS.map(a => ({ ...a, ...state.value.achievements[a.id] })),
  )
  const unlocked = computed(() => achievements.value.filter(a => a.unlockedAt))
  const canClaimDaily = computed(() => state.value.lastClaim !== today())

  function award(amount: number, reason: string, silent = false) {
    const before = level.value.level
    state.value.xp += amount
    if (!silent) toast.xp(`+${amount} XP`, reason)
    const after = levelFromXp(state.value.xp).level
    if (after > before) {
      levelUp.value = after
      notifications.push({ type: 'achievement', title: 'Level up! ⭐', body: `You reached Level ${after} — ${levelTitle(after)}`, link: '/rewards' })
    }
  }

  /** XP for sending a message – capped daily (anti-spam) */
  function awardMessage() {
    if (state.value.messageXpDate !== today()) {
      state.value.messageXpDate = today()
      state.value.messageXpToday = 0
    }
    if (state.value.messageXpToday >= MESSAGE_XP_DAILY_CAP) return
    state.value.messageXpToday += MESSAGE_XP
    award(MESSAGE_XP, 'Conversation', true)
  }

  function progress(achievementId: string, inc = 1) {
    const def = ACHIEVEMENTS.find(a => a.id === achievementId)
    const s = state.value.achievements[achievementId]
    if (!def || !s || s.unlockedAt) return
    s.progress = Math.min(def.goal, s.progress + inc)
    if (s.progress >= def.goal) {
      s.unlockedAt = new Date().toISOString()
      popupQueue.value.push({ ...def, ...s })
      award(def.xp, `Achievement: ${def.name}`, true)
      notifications.push({ type: 'achievement', title: 'Achievement unlocked 🏆', body: `You earned "${def.name}" (+${def.xp} XP)`, link: '/rewards' })
    }
  }

  function progressChallenge(id: string, inc = 1) {
    const c = state.value.challenges.find(x => x.id === id)
    if (!c || c.progress >= c.goal) return
    c.progress = Math.min(c.goal, c.progress + inc)
    if (c.progress >= c.goal) toast.success('Challenge complete!', `"${c.title}" — claim your ${c.xp} XP in Rewards`)
  }

  function claimChallenge(id: string) {
    const c = state.value.challenges.find(x => x.id === id)
    if (!c || c.claimed || c.progress < c.goal) return
    c.claimed = true
    award(c.xp, `Challenge: ${c.title}`)
  }

  function claimDaily() {
    if (!canClaimDaily.value) return
    const reward = LOGIN_REWARDS[state.value.loginDay % LOGIN_REWARDS.length]!
    state.value.lastClaim = today()
    state.value.streak += 1
    state.value.loginDay = (state.value.loginDay + 1) % LOGIN_REWARDS.length
    award(reward, `Day ${state.value.streak} streak reward`)
    progress('week-warrior')
  }

  function dismissPopup() {
    popupQueue.value.shift()
  }

  return {
    state,
    level,
    title,
    achievements,
    unlocked,
    canClaimDaily,
    popupQueue,
    levelUp,
    award,
    awardMessage,
    progress,
    progressChallenge,
    claimChallenge,
    claimDaily,
    dismissPopup,
  }
}
