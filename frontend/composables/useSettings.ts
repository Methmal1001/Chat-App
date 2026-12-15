import { persistedRef } from './persist'

/** Whole-app text size. Scales the root font size, so every rem-based size grows with it. */
export type TextSize = 'normal' | 'large' | 'xlarge'
export const TEXT_SIZES: { id: TextSize, label: string, px: number }[] = [
  { id: 'normal', label: 'Normal', px: 16 },
  { id: 'large', label: 'Large', px: 18 },
  { id: 'xlarge', label: 'Extra large', px: 20 },
]

export interface AppSettings {
  account: { email: string, phone: string, language: string }
  privacy: {
    profileVisibility: 'public' | 'gappies' | 'private'
    whoCanMessage: 'everyone' | 'gappies' | 'nobody'
    whoCanAddToGroups: 'everyone' | 'gappies' | 'nobody'
    showOnlineStatus: boolean
    showLastSeen: boolean
    discoverableByEmail: boolean
  }
  chat: {
    enterToSend: boolean
    readReceipts: boolean
    typingIndicators: boolean
    autoDownloadMedia: boolean
    inAppToasts: boolean
    simulateLiveActivity: boolean
    fontSize: 'sm' | 'md' | 'lg'
  }
  appearance: { reduceMotion: boolean, compact: boolean, textSize?: TextSize }
  security: { twoFactor: boolean, loginAlerts: boolean }
}

const settings = persistedRef<AppSettings>('settings', () => ({
  account: { email: 'ishara@gappora.app', phone: '+94 77 123 4567', language: 'English' },
  privacy: {
    profileVisibility: 'public',
    whoCanMessage: 'gappies',
    whoCanAddToGroups: 'gappies',
    showOnlineStatus: true,
    showLastSeen: true,
    discoverableByEmail: false,
  },
  chat: {
    enterToSend: true,
    readReceipts: true,
    typingIndicators: true,
    autoDownloadMedia: true,
    inAppToasts: true,
    simulateLiveActivity: true,
    fontSize: 'md',
  },
  appearance: { reduceMotion: false, compact: false, textSize: 'normal' },
  security: { twoFactor: false, loginAlerts: true },
}))

export function useSettings() {
  return { settings }
}
