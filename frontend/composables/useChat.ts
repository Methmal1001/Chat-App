import { computed, ref } from 'vue'
import type { Attachment, Conversation, Message } from '~/types'
import { INITIAL_CONVERSATIONS, INITIAL_MESSAGES, AUTO_REPLIES } from '~/data/conversations'
import { USERS } from '~/data/users'
import { uid } from '~/utils/time'
import { persistedRef } from './persist'
import { useToast } from './useToast'
import { useNotifications } from './useNotifications'
import { useGamification } from './useGamification'
import { useGroups } from './useGroups'
import { useSettings } from './useSettings'
import { useBadges } from './useBadges'

const conversations = persistedRef<Conversation[]>('conversations', () => INITIAL_CONVERSATIONS)
const messages = persistedRef<Message[]>('messages', () => INITIAL_MESSAGES)
/** The conversation currently on screen (not persisted) */
const activeId = ref<string | null>(null)
/** Simulated "typing…" state per conversation (not persisted) */
const typing = ref<Record<string, string[]>>({})

const userName = (id: string) => USERS.find(u => u.id === id)?.name ?? 'Someone'
const pick = <T>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)]!

export interface ConversationMeta {
  title: string
  avatar: string
  subtitle: string
  isGroup: boolean
  userId?: string
  groupId?: string
}

export function useChat() {
  const toast = useToast()
  const notifications = useNotifications()
  const game = useGamification()

  // ── Derived data ──────────────────────────────────────────
  const byConversation = computed(() => {
    const map: Record<string, Message[]> = {}
    for (const msg of messages.value) (map[msg.conversationId] ??= []).push(msg)
    for (const k in map) map[k]!.sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt))
    return map
  })

  const messagesFor = (id: string) => byConversation.value[id] ?? []
  const lastMessage = (id: string) => {
    const list = messagesFor(id)
    return list[list.length - 1]
  }

  const sorted = computed(() =>
    [...conversations.value].sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
      const ta = lastMessage(a.id)?.createdAt ?? '0'
      const tb = lastMessage(b.id)?.createdAt ?? '0'
      return +new Date(tb) - +new Date(ta)
    }),
  )

  const totalUnread = computed(() =>
    conversations.value.filter(c => !c.archived && !c.muted).reduce((s, c) => s + c.unread, 0),
  )

  const byId = (id: string) => conversations.value.find(c => c.id === id)

  function meta(c: Conversation): ConversationMeta {
    if (c.type === 'group') {
      const g = useGroups().byId(c.groupId)
      return {
        title: g?.name ?? 'Group',
        avatar: g?.image ?? '',
        subtitle: g ? `${g.memberCount.toLocaleString()} members` : '',
        isGroup: true,
        groupId: c.groupId,
      }
    }
    const u = USERS.find(x => x.id === c.participantId)
    return { title: u?.name ?? 'Unknown', avatar: u?.avatar ?? '', subtitle: u?.username ?? '', isGroup: false, userId: u?.id }
  }

  function previewText(m?: Message) {
    if (!m) return 'No messages yet'
    if (m.deleted) return 'Message deleted'
    if (m.system) return m.text
    const who = m.senderId === 'me' ? 'You: ' : ''
    const att = m.attachments?.[0]
    if (!m.text && att) {
      const label = att.type === 'image' ? '📷 Photo' : att.type === 'voice' ? '🎤 Voice message' : att.type === 'document' ? `📄 ${att.name}` : '🔗 Link'
      return who + label
    }
    return who + m.text
  }

  // ── Internal helpers ──────────────────────────────────────
  function setTyping(convId: string, userId: string, on: boolean) {
    const list = typing.value[convId] ?? []
    typing.value = { ...typing.value, [convId]: on ? [...new Set([...list, userId])] : list.filter(x => x !== userId) }
  }

  function receive(convId: string, senderId: string, text: string, attachments?: Attachment[]) {
    const c = byId(convId)
    if (!c) return
    messages.value.push({
      id: uid('m'), conversationId: convId, senderId, text, attachments,
      createdAt: new Date().toISOString(), status: 'read', reactions: [],
    })
    if (activeId.value !== convId) {
      c.unread += 1
      if (!c.muted) {
        const m = meta(c)
        notifications.push({
          type: 'message',
          title: m.isGroup ? `${m.title}` : userName(senderId),
          body: m.isGroup ? `${userName(senderId).split(' ')[0]}: ${text}` : text,
          actorId: senderId,
          link: `/chats/${convId}`,
        })
        if (useSettings().settings.value.chat.inAppToasts)
          toast.info(m.isGroup ? `${userName(senderId).split(' ')[0]} in ${m.title}` : userName(senderId), text)
      }
    }
  }

  /** Simulates the other side: typing… then a canned reply */
  function simulateReply(convId: string) {
    const c = byId(convId)
    if (!c || c.blocked) return
    let responder: string | undefined
    if (c.type === 'direct') {
      responder = c.participantId
    }
    else {
      const g = useGroups().byId(c.groupId)
      const others = (g?.members ?? []).filter(id => id !== 'me' && USERS.some(u => u.id === id))
      if (!others.length || Math.random() < 0.25) return
      responder = pick(others)
    }
    if (!responder) return
    const who = responder
    setTimeout(() => setTyping(convId, who, true), 1400)
    setTimeout(() => {
      setTyping(convId, who, false)
      receive(convId, who, pick(AUTO_REPLIES))
      // sometimes they also react to your last message (counts towards "Most Loved")
      if (Math.random() < 0.4) {
        const mineLast = [...messages.value].reverse().find(m => m.conversationId === convId && m.senderId === 'me' && !m.system && !m.deleted)
        if (mineLast && !mineLast.reactions.some(r => r.userIds.includes(who))) {
          const emoji = pick(['❤️', '😂', '👍', '🔥'])
          const r = mineLast.reactions.find(x => x.emoji === emoji)
          if (r) r.userIds.push(who)
          else mineLast.reactions.push({ emoji, userIds: [who] })
          useBadges().trackReaction()
        }
      }
    }, 1400 + 2200 + Math.random() * 1500)
  }

  // ── Message actions ───────────────────────────────────────
  function send(convId: string, text: string, opts: { replyToId?: string, attachments?: Attachment[] } = {}) {
    const c = byId(convId)
    if (!c || (!text.trim() && !opts.attachments?.length)) return
    const msg: Message = {
      id: uid('m'),
      conversationId: convId,
      senderId: 'me',
      text: text.trim(),
      createdAt: new Date().toISOString(),
      status: 'sending',
      reactions: [],
      replyToId: opts.replyToId,
      attachments: opts.attachments,
    }
    messages.value.push(msg)
    c.draft = ''
    c.archived = false
    const advance = (status: Message['status'], delay: number) =>
      setTimeout(() => {
        const m = messages.value.find(x => x.id === msg.id)
        if (m && !m.deleted) m.status = status
      }, delay)
    advance('sent', 350)
    advance('delivered', 1100)
    advance('read', 2600)

    game.awardMessage()
    useBadges().trackMessage()
    game.progress('first-goppa')
    if (c.type === 'direct') game.progressChallenge('d1')
    simulateReply(convId)
  }

  function react(msgId: string, emoji: string) {
    const m = messages.value.find(x => x.id === msgId)
    if (!m) return
    const existing = m.reactions.find(r => r.emoji === emoji)
    if (existing?.userIds.includes('me')) {
      existing.userIds = existing.userIds.filter(x => x !== 'me')
      if (!existing.userIds.length) m.reactions = m.reactions.filter(r => r !== existing)
      return
    }
    // one reaction per user – replace previous
    m.reactions.forEach((r) => { r.userIds = r.userIds.filter(x => x !== 'me') })
    m.reactions = m.reactions.filter(r => r.userIds.length)
    const target = m.reactions.find(r => r.emoji === emoji)
    if (target) target.userIds.push('me')
    else m.reactions.push({ emoji, userIds: ['me'] })
    game.progressChallenge('d2')
  }

  function edit(msgId: string, text: string) {
    const m = messages.value.find(x => x.id === msgId)
    if (!m || m.senderId !== 'me' || !text.trim()) return
    m.text = text.trim()
    m.edited = true
    toast.success('Message edited')
  }

  function remove(msgId: string) {
    const m = messages.value.find(x => x.id === msgId)
    if (!m) return
    m.deleted = true
    m.text = ''
    m.attachments = []
    m.reactions = []
    m.pinned = false
  }

  function togglePin(msgId: string) {
    const m = messages.value.find(x => x.id === msgId)
    if (!m) return
    m.pinned = !m.pinned
    toast.success(m.pinned ? 'Message pinned 📌' : 'Message unpinned')
  }

  function forward(msgId: string, convIds: string[]) {
    const m = messages.value.find(x => x.id === msgId)
    if (!m) return
    for (const cid of convIds) {
      messages.value.push({
        ...m,
        id: uid('m'),
        conversationId: cid,
        senderId: 'me',
        createdAt: new Date().toISOString(),
        status: 'delivered',
        reactions: [],
        replyToId: undefined,
        pinned: false,
        forwarded: true,
        announcement: false,
      })
    }
    toast.success(`Forwarded to ${convIds.length} chat${convIds.length > 1 ? 's' : ''}`)
  }

  // ── Conversation actions ──────────────────────────────────
  function open(convId: string) {
    activeId.value = convId
    const c = byId(convId)
    if (c) c.unread = 0
  }
  function close() {
    activeId.value = null
  }
  function toggleMute(convId: string) {
    const c = byId(convId)
    if (!c) return
    c.muted = !c.muted
    toast.info(c.muted ? 'Conversation muted 🔕' : 'Conversation unmuted 🔔')
  }
  function toggleArchive(convId: string) {
    const c = byId(convId)
    if (!c) return
    c.archived = !c.archived
    toast.info(c.archived ? 'Chat archived' : 'Chat moved to inbox')
  }
  function togglePinned(convId: string) {
    const c = byId(convId)
    if (!c) return
    c.pinned = !c.pinned
  }
  function markUnread(convId: string) {
    const c = byId(convId)
    if (c) c.unread = Math.max(1, c.unread)
  }
  function setBlocked(convId: string, blocked: boolean) {
    const c = byId(convId)
    if (c) c.blocked = blocked
  }
  function setDraft(convId: string, text: string) {
    const c = byId(convId)
    if (c) c.draft = text
  }
  function clearHistory(convId: string) {
    messages.value = messages.value.filter(m => m.conversationId !== convId)
    toast.info('Chat history cleared')
  }

  /** Find or create a direct conversation with a Gappy */
  function startDirect(userId: string): string {
    const existing = conversations.value.find(c => c.type === 'direct' && c.participantId === userId)
    if (existing) {
      existing.archived = false
      return existing.id
    }
    const id = uid('c')
    useBadges().trackChatStarted()
    conversations.value.unshift({ id, type: 'direct', participantId: userId, unread: 0, muted: false, archived: false, pinned: false, typing: [] })
    return id
  }

  function ensureGroupConversation(groupId: string, systemText?: string): string {
    let c = conversations.value.find(x => x.type === 'group' && x.groupId === groupId)
    if (!c) {
      c = { id: `gc-${groupId}`, type: 'group', groupId, unread: 0, muted: false, archived: false, pinned: false, typing: [] }
      conversations.value.unshift(c)
    }
    if (systemText) {
      messages.value.push({
        id: uid('m'), conversationId: c.id, senderId: 'me', text: systemText,
        createdAt: new Date().toISOString(), status: 'read', reactions: [], system: true,
      })
    }
    return c.id
  }

  function removeGroupConversation(groupId: string) {
    const c = conversations.value.find(x => x.type === 'group' && x.groupId === groupId)
    if (!c) return
    conversations.value = conversations.value.filter(x => x !== c)
  }

  /** Ambient simulation: a random online Gappy messages you */
  function simulateIncoming() {
    const candidates = conversations.value.filter((c) => {
      if (c.type !== 'direct' || c.archived || c.blocked || c.id === activeId.value) return false
      return USERS.find(u => u.id === c.participantId)?.status === 'online'
    })
    if (!candidates.length) return
    const c = pick(candidates)
    const from = c.participantId!
    setTyping(c.id, from, true)
    setTimeout(() => {
      setTyping(c.id, from, false)
      receive(c.id, from, pick([
        'Are you free later? Got some tea to spill ☕',
        'Did you see what just happened in Tea Time?? 😂',
        'Sending you something you\'ll love',
        'Quick question when you have a sec!',
        'Okay this made my day',
      ]))
    }, 2500)
  }

  return {
    conversations,
    messages,
    sorted,
    totalUnread,
    activeId,
    typing,
    byId,
    meta,
    messagesFor,
    lastMessage,
    previewText,
    send,
    react,
    edit,
    remove,
    togglePin,
    forward,
    open,
    close,
    toggleMute,
    toggleArchive,
    togglePinned,
    markUnread,
    setBlocked,
    setDraft,
    clearHistory,
    startDirect,
    ensureGroupConversation,
    removeGroupConversation,
    simulateIncoming,
  }
}
