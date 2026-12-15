import type { AppNotification } from '~/types'
import { daysAgo, hoursAgo, minutesAgo } from '~/utils/time'

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  { id: 'n1', type: 'message', title: 'Nethmi Jayasinghe', body: 'Because we NEED to talk about that ending 😭', createdAt: minutesAgo(8), read: false, actorId: 'u1', link: '/chats/c1' },
  { id: 'n2', type: 'request', title: 'New Gappies request', body: 'Nadeesha Rathnayake wants to connect with you', createdAt: minutesAgo(25), read: false, actorId: 'u21', link: '/gappies?tab=requests' },
  { id: 'n3', type: 'reaction', title: 'Reaction on your message', body: 'Sachini Perera reacted 👑 to your message in Office Tea Time', createdAt: minutesAgo(58), read: false, actorId: 'u5', groupId: 'g9', link: '/chats/gc9' },
  { id: 'n4', type: 'invite', title: 'Group invitation', body: 'Sachini invited you to join Weekend Events Radar', createdAt: hoursAgo(2), read: false, actorId: 'u5', groupId: 'g13', link: '/groups/g13' },
  { id: 'n5', type: 'achievement', title: 'Achievement unlocked 🏆', body: 'You earned "Group Explorer" (+150 XP)', createdAt: hoursAgo(3), read: true, link: '/rewards' },
  { id: 'n6', type: 'trending', title: 'Trending now 🔥', body: '#FinaleWeek is blowing up in K-Drama Spill Room', createdAt: hoursAgo(4), read: true, groupId: 'g3', link: '/chats/gc3' },
  { id: 'n7', type: 'reply', title: 'New reply', body: 'Dinuka replied: "Drawing the timelines on paper ✍️"', createdAt: hoursAgo(5), read: true, actorId: 'u4', groupId: 'g14', link: '/chats/gc14' },
  { id: 'n8', type: 'group', title: 'Tech Talk Lanka', body: 'Your group just became TOOPING 🔥 — 2.4k messages today', createdAt: hoursAgo(7), read: true, groupId: 'g2', link: '/groups/g2' },
  { id: 'n9', type: 'request', title: 'Connection accepted', body: 'Chamod Dissanayake is now one of your Gappies', createdAt: hoursAgo(20), read: true, actorId: 'u14', link: '/profile/u14' },
  { id: 'n10', type: 'sponsored', title: 'Sponsored · Colombo Lights Fest', body: 'Early-bird tickets for an event your groups are talking about', createdAt: daysAgo(1), read: true, link: '/discover' },
  { id: 'n11', type: 'group', title: 'Office Tea Time', body: 'Weekly recap: 6.1k messages and 38 new members', createdAt: daysAgo(2), read: true, groupId: 'g9', link: '/groups/g9' },
  { id: 'n12', type: 'achievement', title: 'Level up! ⭐', body: 'You reached Level 12 — new profile frame unlocked', createdAt: daysAgo(3), read: true, link: '/rewards' },
]
