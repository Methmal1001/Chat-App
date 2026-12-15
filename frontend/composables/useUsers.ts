import type { User } from '~/types'
import { USERS, CURRENT_USER } from '~/data/users'
import { useAuth } from './useAuth'

const map = new Map(USERS.map(u => [u.id, u]))

const UNKNOWN: User = {
  ...CURRENT_USER,
  id: 'unknown',
  name: 'Unknown user',
  username: 'unknown',
  avatar: '',
  status: 'offline',
}

export function useUsers() {
  const { user } = useAuth()

  function byId(id: string | undefined): User {
    if (!id) return UNKNOWN
    if (id === 'me') return user.value ?? CURRENT_USER
    return map.get(id) ?? UNKNOWN
  }

  function firstName(id: string) {
    return id === 'me' ? 'You' : byId(id).name.split(' ')[0]
  }

  return { all: USERS, byId, firstName }
}
