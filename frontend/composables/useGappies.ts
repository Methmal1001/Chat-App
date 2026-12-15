import { computed } from 'vue'
import type { ConnectionRequest, User } from '~/types'
import { USERS, INITIAL_GAPPIES, INITIAL_INCOMING, INITIAL_SENT, INITIAL_BLOCKED } from '~/data/users'
import { uid } from '~/utils/time'
import { persistedRef } from './persist'
import { useToast } from './useToast'
import { useNotifications } from './useNotifications'
import { useGamification } from './useGamification'
import { useAuth } from './useAuth'

interface Graph {
  connected: string[]
  incoming: ConnectionRequest[]
  sent: ConnectionRequest[]
  blocked: string[]
  reported: string[]
}

const graph = persistedRef<Graph>('gappies', () => ({
  connected: INITIAL_GAPPIES,
  incoming: INITIAL_INCOMING,
  sent: INITIAL_SENT,
  blocked: INITIAL_BLOCKED,
  reported: [],
}))

const byId = (id: string) => USERS.find(u => u.id === id)!

export type RelationState = 'self' | 'connected' | 'incoming' | 'sent' | 'blocked' | 'none'

export function useGappies() {
  const toast = useToast()
  const notifications = useNotifications()
  const game = useGamification()
  const { user } = useAuth()

  const gappies = computed<User[]>(() => graph.value.connected.map(byId).filter(Boolean))
  const online = computed(() => gappies.value.filter(u => u.status === 'online'))
  const recentlyActive = computed(() =>
    [...gappies.value].sort((a, b) => new Date(b.lastSeen).getTime() - new Date(a.lastSeen).getTime()),
  )
  const blockedUsers = computed(() => graph.value.blocked.map(byId).filter(Boolean))

  /**
   * Suggestions: not connected / incoming / blocked, scored by mutuals + shared interests.
   * People you already sent a request to stay listed (shown as "Pending") so the card
   * doesn't vanish the moment you tap "Add Gappy".
   */
  const suggested = computed(() => {
    const exclude = new Set([
      ...graph.value.connected,
      ...graph.value.blocked,
      ...graph.value.incoming.map(r => r.userId),
    ])
    const interests = new Set(user.value?.interests ?? [])
    return USERS
      .filter(u => !exclude.has(u.id))
      .map((u) => {
        const shared = u.interests.filter(i => interests.has(i))
        return { user: u, shared, score: (u.mutualGappies ?? 0) * 2 + shared.length * 5 }
      })
      .sort((a, b) => b.score - a.score)
  })

  function relation(id: string): RelationState {
    if (id === 'me') return 'self'
    if (graph.value.blocked.includes(id)) return 'blocked'
    if (graph.value.connected.includes(id)) return 'connected'
    if (graph.value.incoming.some(r => r.userId === id)) return 'incoming'
    if (graph.value.sent.some(r => r.userId === id)) return 'sent'
    return 'none'
  }

  function sendRequest(id: string) {
    if (relation(id) !== 'none') return
    graph.value.sent.unshift({ id: uid('s'), userId: id, createdAt: new Date().toISOString() })
    toast.success('Request sent', `${byId(id).name} will be notified`)
    // Simulate the other person accepting a few seconds later
    setTimeout(() => {
      if (relation(id) !== 'sent') return
      graph.value.sent = graph.value.sent.filter(r => r.userId !== id)
      connect(id)
      notifications.push({ type: 'request', title: 'Connection accepted', body: `${byId(id).name} is now one of your Gappies`, actorId: id, link: `/profile/${id}` })
      toast.info(`${byId(id).name.split(' ')[0]} accepted your request 🎉`)
    }, 6000)
  }

  function cancelRequest(id: string) {
    graph.value.sent = graph.value.sent.filter(r => r.userId !== id)
    toast.info('Request cancelled')
  }

  function connect(id: string) {
    if (!graph.value.connected.includes(id)) graph.value.connected.unshift(id)
    game.award(15, 'New Gappy')
    game.progress('gappies-collector')
    game.progressChallenge('w3')
  }

  function accept(id: string) {
    graph.value.incoming = graph.value.incoming.filter(r => r.userId !== id)
    connect(id)
    toast.success(`You and ${byId(id).name.split(' ')[0]} are now Gappies`)
  }

  function reject(id: string) {
    graph.value.incoming = graph.value.incoming.filter(r => r.userId !== id)
    toast.info('Request declined')
  }

  function remove(id: string) {
    graph.value.connected = graph.value.connected.filter(x => x !== id)
    toast.info(`${byId(id).name} removed from your Gappies`)
  }

  function block(id: string) {
    graph.value.connected = graph.value.connected.filter(x => x !== id)
    graph.value.incoming = graph.value.incoming.filter(r => r.userId !== id)
    graph.value.sent = graph.value.sent.filter(r => r.userId !== id)
    if (!graph.value.blocked.includes(id)) graph.value.blocked.push(id)
    toast.warning(`${byId(id).name} blocked`, 'They can no longer message you or see your activity')
  }

  function unblock(id: string) {
    graph.value.blocked = graph.value.blocked.filter(x => x !== id)
    toast.success(`${byId(id).name} unblocked`)
  }

  function report(id: string, reason: string) {
    if (!graph.value.reported.includes(id)) graph.value.reported.push(id)
    toast.success('Report submitted', `Thanks — our moderators will review "${reason}"`)
  }

  return {
    graph,
    gappies,
    online,
    recentlyActive,
    suggested,
    blockedUsers,
    relation,
    sendRequest,
    cancelRequest,
    accept,
    reject,
    remove,
    block,
    unblock,
    report,
  }
}
