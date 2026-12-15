import { computed } from 'vue'
import type { CategoryId, User } from '~/types'
import { CURRENT_USER } from '~/data/users'
import { persistedRef } from './persist'

const session = persistedRef<User | null>('auth', () => null)

/**
 * Mock authentication. Any e-mail / password works; the demo profile
 * (Ishara) is used as the base. Phase 2: replace with real auth API + tokens.
 */
export function useAuth() {
  const user = computed(() => session.value)
  const isAuthenticated = computed(() => !!session.value)
  const isAdmin = computed(() => !!session.value) // every demo user can open the admin preview

  async function login(email: string, _password: string) {
    await new Promise(r => setTimeout(r, 700))
    const handle = email.split('@')[0]?.replace(/[^a-z0-9._]/gi, '') || CURRENT_USER.username
    session.value = {
      ...CURRENT_USER,
      username: handle.toLowerCase() === 'demo' ? CURRENT_USER.username : handle.toLowerCase(),
    }
  }

  async function register(payload: { name: string, username: string, email: string, interests: CategoryId[] }) {
    await new Promise(r => setTimeout(r, 900))
    session.value = {
      ...CURRENT_USER,
      name: payload.name,
      username: payload.username.toLowerCase(),
      interests: payload.interests.length ? payload.interests : CURRENT_USER.interests,
      joinedAt: new Date().toISOString(),
      verified: false,
    }
  }

  function logout() {
    session.value = null
  }

  function updateProfile(patch: Partial<User>) {
    if (!session.value) return
    session.value = { ...session.value, ...patch }
  }

  return { user, isAuthenticated, isAdmin, login, register, logout, updateProfile }
}
