import { computed } from 'vue'
import type { AppNotification, NotificationType } from '~/types'
import { INITIAL_NOTIFICATIONS } from '~/data/notifications'
import { uid } from '~/utils/time'
import { persistedRef } from './persist'

const items = persistedRef<AppNotification[]>('notifications', () => INITIAL_NOTIFICATIONS)

export const NOTIFICATION_PREF_LABELS: Record<NotificationType, { label: string, hint: string }> = {
  message: { label: 'New messages', hint: 'Direct messages from your Gappies' },
  request: { label: 'Gappies requests', hint: 'New and accepted connection requests' },
  invite: { label: 'Group invitations', hint: 'When someone invites you to a group' },
  group: { label: 'Group activity', hint: 'Recaps and activity changes in your groups' },
  reply: { label: 'Replies', hint: 'Replies to your messages' },
  reaction: { label: 'Reactions', hint: 'Emoji reactions on your messages' },
  achievement: { label: 'Achievements', hint: 'Badges, levels and streak rewards' },
  trending: { label: 'Trending in your communities', hint: 'Hot topics in groups you joined' },
  sponsored: { label: 'Sponsored suggestions', hint: 'Occasional relevant offers (max 1 per day)' },
}

const prefs = persistedRef<Record<NotificationType, boolean>>('notification-prefs', () => ({
  message: true, request: true, invite: true, group: true, reply: true, reaction: true, achievement: true, trending: true, sponsored: false,
}))

export function useNotifications() {
  const unreadCount = computed(() => items.value.filter(n => !n.read).length)

  function push(n: Omit<AppNotification, 'id' | 'createdAt' | 'read'>) {
    if (!prefs.value[n.type]) return
    items.value = [{ ...n, id: uid('n'), createdAt: new Date().toISOString(), read: false }, ...items.value]
  }
  const markRead = (id: string) => {
    const n = items.value.find(x => x.id === id)
    if (n) n.read = true
  }
  const toggleRead = (id: string) => {
    const n = items.value.find(x => x.id === id)
    if (n) n.read = !n.read
  }
  const markAllRead = () => items.value.forEach((n) => { n.read = true })
  const remove = (id: string) => { items.value = items.value.filter(n => n.id !== id) }
  const clearAll = () => { items.value = [] }

  return { items, unreadCount, prefs, push, markRead, toggleRead, markAllRead, remove, clearAll }
}
