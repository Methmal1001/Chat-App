import { computed } from 'vue'
import type { ActivityLevel, CategoryId, Group, GroupPrivacy, GroupRole } from '~/types'
import { GROUPS, INITIAL_JOINED } from '~/data/groups'
import { TRENDING_TOPICS } from '~/data/feed'
import { activityScore, classifyActivity } from '~/utils/activity'
import { recommendGroups } from '~/utils/recommend'
import { uid } from '~/utils/time'
import { persistedRef } from './persist'
import { useToast } from './useToast'
import { useGamification } from './useGamification'
import { useAuth } from './useAuth'
import { useChat } from './useChat'
import { useBadges } from './useBadges'

export interface GroupWithActivity extends Group {
  activity: ActivityLevel
  score: number
}

interface GroupState {
  created: Group[]
  joined: string[]
  requested: string[]
}

const state = persistedRef<GroupState>('groups', () => ({
  created: [],
  joined: INITIAL_JOINED,
  requested: [],
}))

const withActivity = (g: Group): GroupWithActivity => ({ ...g, activity: classifyActivity(g), score: activityScore(g) })

export function useGroups() {
  const toast = useToast()
  const game = useGamification()
  const { user } = useAuth()

  const all = computed<GroupWithActivity[]>(() => [...state.value.created, ...GROUPS].map(withActivity))
  const byId = (id: string | undefined) => all.value.find(g => g.id === id)
  const isJoined = (id: string) => state.value.joined.includes(id)
  const isRequested = (id: string) => state.value.requested.includes(id)

  const joined = computed(() => all.value.filter(g => isJoined(g.id)))
  const notJoined = computed(() => all.value.filter(g => !isJoined(g.id) && !g.sponsored))

  // ── Discovery lists (simulated recommendation logic)
  const recommended = computed(() =>
    recommendGroups(notJoined.value, {
      interests: user.value?.interests ?? [],
      joinedGroups: joined.value,
      trending: TRENDING_TOPICS,
    }).map(r => ({ ...r, group: r.group as GroupWithActivity })),
  )
  const trending = computed(() =>
    [...all.value].filter(g => !g.sponsored).sort((a, b) => b.growth * b.score - a.growth * a.score),
  )
  const popular = computed(() => [...all.value].filter(g => !g.sponsored).sort((a, b) => b.memberCount - a.memberCount))
  const newest = computed(() => [...all.value].filter(g => !g.sponsored).sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)))
  const byInterests = computed(() => notJoined.value.filter(g => user.value?.interests.includes(g.category)))
  const byJoined = computed(() => {
    const tags = new Set(joined.value.flatMap(g => g.tags))
    const cats = new Set(joined.value.map(g => g.category))
    return notJoined.value.filter(g => g.tags.some(t => tags.has(t)) || cats.has(g.category))
  })
  const byTrendingTopics = computed(() => {
    const cats = new Set(TRENDING_TOPICS.slice(0, 5).map(t => t.category))
    return notJoined.value.filter(g => cats.has(g.category))
  })
  const sponsored = computed(() => all.value.filter(g => g.sponsored))

  function roleOf(g: Group, userId = 'me'): GroupRole {
    if (g.ownerId === userId) return 'owner'
    if (g.admins.includes(userId)) return 'admin'
    if (g.moderators.includes(userId)) return 'moderator'
    return 'member'
  }

  /** Returns 'joined' | 'requested' | 'invite-only' */
  function join(id: string): 'joined' | 'requested' | 'invite-only' | undefined {
    const g = byId(id)
    if (!g || isJoined(id)) return
    if (g.privacy === 'invite-only') {
      toast.info('Invite only', `Ask a member of ${g.name} for an invitation`)
      return 'invite-only'
    }
    if (g.privacy === 'private') {
      if (!isRequested(id)) state.value.requested.push(id)
      toast.success('Join request sent', `Admins of ${g.name} will review it`)
      // simulate approval
      setTimeout(() => {
        if (!isRequested(id)) return
        state.value.requested = state.value.requested.filter(x => x !== id)
        completeJoin(id)
        toast.info(`Approved! Welcome to ${g.name} 🎉`)
      }, 7000)
      return 'requested'
    }
    completeJoin(id)
    toast.success(`Joined ${g.name}`, 'Say hi in the group chat 👋')
    return 'joined'
  }

  function completeJoin(id: string) {
    if (!isJoined(id)) state.value.joined.push(id)
    useChat().ensureGroupConversation(id, 'You joined the group')
    game.award(20, 'Joined a group')
    game.progress('group-explorer')
  }

  function cancelRequest(id: string) {
    state.value.requested = state.value.requested.filter(x => x !== id)
  }

  function leave(id: string) {
    const g = byId(id)
    state.value.joined = state.value.joined.filter(x => x !== id)
    useChat().removeGroupConversation(id)
    toast.info(`You left ${g?.name ?? 'the group'}`)
  }

  function create(payload: {
    name: string
    description: string
    category: CategoryId
    privacy: GroupPrivacy
    image?: string
    members: string[]
    tags: string[]
    rules?: string[]
  }): Group {
    const id = uid('g')
    const g: Group = {
      id,
      name: payload.name,
      slug: payload.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      image: payload.image || `https://picsum.photos/seed/${id}/400/400`,
      cover: `https://picsum.photos/seed/${id}-cover/1200/400`,
      description: payload.description,
      category: payload.category,
      tags: payload.tags,
      privacy: payload.privacy,
      memberCount: payload.members.length + 1,
      activeMembers: Math.max(1, Math.ceil(payload.members.length / 2)),
      messagesToday: 1,
      growth: 0,
      createdAt: new Date().toISOString(),
      ownerId: 'me',
      admins: ['me'],
      moderators: [],
      members: ['me', ...payload.members],
      trend: [0, 0, 0, 0, 0, 0, 1],
      rules: payload.rules?.length ? payload.rules : ['Be respectful', 'No spam'],
    }
    state.value.created.unshift(g)
    state.value.joined.push(id)
    useChat().ensureGroupConversation(id, `You created "${g.name}"`)
    useBadges().trackGroupCreated()
    useBadges().trackChatStarted()
    game.award(50, 'Created a group')
    game.progress('host-with-the-most', 0)
    game.progress('first-goppa')
    toast.success('Group created 🎉', `${g.name} is live`)
    return g
  }

  return {
    state,
    all,
    byId,
    joined,
    isJoined,
    isRequested,
    recommended,
    trending,
    popular,
    newest,
    byInterests,
    byJoined,
    byTrendingTopics,
    sponsored,
    roleOf,
    join,
    leave,
    cancelRequest,
    create,
  }
}
