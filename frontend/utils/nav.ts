import { MessageCircle, Compass, Users, UsersRound, Medal, Bell, Settings, Shield, UserRound } from 'lucide-vue-next'

/** Main navigation: short, plain words, always shown with a label under the icon */
export const MAIN_NAV = [
  { to: '/chats', label: 'Chats', icon: MessageCircle, badge: 'chats' as const },
  { to: '/discover', label: 'Discover', icon: Compass },
  { to: '/groups', label: 'Groups', icon: UsersRound },
  { to: '/gappies', label: 'Gappies', icon: Users, badge: 'requests' as const },
  { to: '/rewards', label: 'Badges', icon: Medal },
  { to: '/notifications', label: 'Alerts', icon: Bell, badge: 'notifications' as const },
]

export const SECONDARY_NAV = [
  { to: '/profile', label: 'Me', icon: UserRound },
  { to: '/settings', label: 'Settings', icon: Settings },
  { to: '/admin', label: 'Admin', icon: Shield },
]
