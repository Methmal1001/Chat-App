<script setup lang="ts">
import { computed } from 'vue'
import { BellOff, Pin, MoreVertical, Archive, PinOff, Bell, MailOpen, ArchiveRestore } from 'lucide-vue-next'
import type { Conversation } from '~/types'
import { USERS } from '~/data/users'

/**
 * One chat in the list, shown as a rounded card:
 * big name + ranking badges, a clear preview line, and the status in words.
 * Group chats show a stack of member faces so they're easy to tell apart from 1-to-1 chats.
 */
const props = defineProps<{ conversation: Conversation, active?: boolean }>()
const chat = useChat()
const groups = useGroups()
const meta = computed(() => chat.meta(props.conversation))
const last = computed(() => chat.lastMessage(props.conversation.id))
const user = computed(() => USERS.find(u => u.id === props.conversation.participantId))
const group = computed(() => groups.byId(props.conversation.groupId))
const faces = computed(() =>
  (group.value?.members ?? []).filter(id => id !== 'me').map(id => USERS.find(u => u.id === id)).filter(Boolean).slice(0, 2),
)
const typingIds = computed(() => chat.typing.value[props.conversation.id] ?? [])
const typingText = computed(() => {
  if (!typingIds.value.length) return ''
  if (!meta.value.isGroup) return 'is typing…'
  const n = USERS.find(u => u.id === typingIds.value[0])?.name.split(' ')[0]
  return `${n} is typing…`
})
const senderPrefix = computed(() => {
  const m = last.value
  if (!m || m.system || props.conversation.draft) return ''
  if (m.senderId === 'me') return ''
  if (!meta.value.isGroup) return ''
  return `${USERS.find(u => u.id === m.senderId)?.name.split(' ')[0]}: `
})
const mineStatus = computed(() => {
  const m = last.value
  return m && m.senderId === 'me' && !m.system && !m.deleted ? STATUS_WORDS[m.status] : ''
})

const menu = computed(() => [
  { label: props.conversation.pinned ? 'Unpin chat' : 'Pin to top', icon: props.conversation.pinned ? PinOff : Pin, action: () => chat.togglePinned(props.conversation.id) },
  { label: props.conversation.muted ? 'Turn sound on' : 'Mute', icon: props.conversation.muted ? Bell : BellOff, action: () => chat.toggleMute(props.conversation.id) },
  { label: 'Mark as unread', icon: MailOpen, action: () => chat.markUnread(props.conversation.id) },
  { label: props.conversation.archived ? 'Move back to chats' : 'Archive', icon: props.conversation.archived ? ArchiveRestore : Archive, action: () => chat.toggleArchive(props.conversation.id) },
])
</script>

<template>
  <div
    class="group relative flex items-center gap-3.5 rounded-3xl border-2 p-3 transition"
    :class="active
      ? 'border-brand-400 bg-brand-50 shadow-soft dark:border-brand-400/60 dark:bg-brand-500/15'
      : conversation.unread
        ? 'border-transparent bg-white shadow-soft hover:border-brand-200 dark:bg-white/[.06] dark:hover:border-white/10'
        : 'border-transparent bg-white/70 hover:bg-white hover:shadow-soft dark:bg-white/[.03] dark:hover:bg-white/[.06]'"
    data-testid="conversation-item"
  >
    <NuxtLink :to="`/chats/${conversation.id}`" class="absolute inset-0 rounded-3xl" :aria-label="`Open chat with ${meta.title}`" />

    <!-- picture -->
    <span class="pointer-events-none relative shrink-0">
      <template v-if="meta.isGroup">
        <UiAvatar :src="meta.avatar" :name="meta.title" size="xl" square />
        <span class="absolute -bottom-1.5 -right-2 flex -space-x-2">
          <UiAvatar v-for="f in faces" :key="f!.id" :src="f!.avatar" :name="f!.name" size="xs" ring />
        </span>
      </template>
      <UiAvatar v-else :src="meta.avatar" :name="meta.title" size="xl" :status="user?.status" />
    </span>

    <!-- text -->
    <div class="pointer-events-none min-w-0 flex-1">
      <div class="flex items-center gap-1.5">
        <p class="truncate text-base font-bold text-ink-900 dark:text-white">
          {{ meta.title }}
        </p>
        <UserBadges v-if="meta.userId" :user-id="meta.userId" :max="1" :show-more="false" class="shrink-0" />
        <Pin v-if="conversation.pinned" class="h-3.5 w-3.5 shrink-0 rotate-45 text-ink-400" aria-label="Pinned" />
        <BellOff v-if="conversation.muted" class="h-3.5 w-3.5 shrink-0 text-ink-400" aria-label="Muted" />
      </div>
      <p v-if="meta.isGroup && group" class="flex items-center gap-1.5 text-xs font-semibold text-ink-500 dark:text-ink-400">
        <span class="h-2 w-2 rounded-full" :class="ACTIVITY_META[group.activity].dot" />
        Group · {{ group.memberCount.toLocaleString() }} members
      </p>
      <p class="mt-0.5 truncate text-sm">
        <template v-if="typingText">
          <span class="font-semibold text-emerald-600 dark:text-emerald-400">{{ typingText }}</span>
        </template>
        <template v-else>
          <span v-if="conversation.draft" class="font-bold text-coral-500">Not sent yet: </span>
          <span :class="conversation.unread ? 'font-semibold text-ink-800 dark:text-ink-100' : 'text-ink-500 dark:text-ink-400'">
            {{ conversation.draft || senderPrefix + chat.previewText(last) }}
          </span>
        </template>
      </p>
    </div>

    <!-- time / unread / status -->
    <div class="pointer-events-none flex shrink-0 flex-col items-end gap-1.5 self-stretch py-0.5">
      <span class="text-xs font-semibold" :class="conversation.unread ? 'text-brand-600 dark:text-brand-300' : 'text-ink-400'">
        {{ last ? timeAgo(last.createdAt) : '' }}
      </span>
      <span
        v-if="conversation.unread"
        class="min-w-[26px] rounded-full px-2 text-center text-xs font-bold leading-[26px] text-white"
        :class="conversation.muted ? 'bg-ink-400 dark:bg-ink-600' : 'bg-coral-500'"
        :aria-label="`${conversation.unread} new messages`"
      >{{ conversation.unread }} new</span>
      <span v-else-if="mineStatus" class="text-xs font-semibold" :class="mineStatus === 'Seen' ? 'text-emerald-600 dark:text-emerald-400' : 'text-ink-400'">
        {{ mineStatus }}
      </span>
    </div>

    <div class="relative">
      <UiMenu :items="menu">
        <button class="flex h-9 w-9 items-center justify-center rounded-xl text-ink-400 transition hover:bg-ink-100 hover:text-ink-900 dark:hover:bg-white/10 dark:hover:text-white" aria-label="Chat options">
          <MoreVertical class="h-5 w-5" />
        </button>
      </UiMenu>
    </div>
  </div>
</template>
