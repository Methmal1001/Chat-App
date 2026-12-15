<script setup lang="ts">
import { MessageCircle, UserPlus, Mail, UsersRound, Heart, Reply, Trophy, Flame, Megaphone } from 'lucide-vue-next'
import type { AppNotification } from '~/types'

defineProps<{ n: AppNotification, compact?: boolean }>()
const emit = defineEmits<{ open: [AppNotification] }>()
const users = useUsers()
const icons = { message: MessageCircle, request: UserPlus, invite: Mail, group: UsersRound, reaction: Heart, reply: Reply, achievement: Trophy, trending: Flame, sponsored: Megaphone }
const tones = {
  message: 'bg-brand-500', request: 'bg-emerald-500', invite: 'bg-sky-500', group: 'bg-violet-500', reaction: 'bg-coral-500',
  reply: 'bg-brand-400', achievement: 'bg-zest-400', trending: 'bg-tooping', sponsored: 'bg-ink-400',
}
</script>

<template>
  <button
    class="group flex w-full items-start gap-3 rounded-2xl text-left transition hover:bg-ink-50 dark:hover:bg-white/5"
    :class="[compact ? 'p-2.5' : 'p-3.5', !n.read ? 'bg-brand-50/60 dark:bg-brand-500/[.07]' : '']"
    @click="emit('open', n)"
  >
    <span class="relative shrink-0">
      <UiAvatar v-if="n.actorId" :src="users.byId(n.actorId).avatar" :name="users.byId(n.actorId).name" :size="compact ? 'md' : 'lg'" />
      <span v-else class="flex items-center justify-center rounded-full text-white" :class="[tones[n.type], compact ? 'h-10 w-10' : 'h-12 w-12']">
        <component :is="icons[n.type]" class="h-5 w-5" />
      </span>
      <span v-if="n.actorId" class="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full text-white ring-2 ring-white dark:ring-ink-900" :class="tones[n.type]">
        <component :is="icons[n.type]" class="h-2.5 w-2.5" />
      </span>
    </span>
    <span class="min-w-0 flex-1">
      <span class="flex items-center gap-2">
        <span class="truncate text-sm font-bold text-ink-900 dark:text-white">{{ n.title }}</span>
        <span v-if="n.type === 'sponsored'" class="sponsored-label">Sponsored</span>
      </span>
      <span class="mt-0.5 line-clamp-2 block text-xs text-ink-600 dark:text-ink-300">{{ n.body }}</span>
      <span class="mt-1 block text-[11px] font-medium muted">{{ timeAgo(n.createdAt, true) }}</span>
    </span>
    <span v-if="!n.read" class="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-brand-500" aria-label="Unread" />
  </button>
</template>
