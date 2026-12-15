<script setup lang="ts">
import { MessageCircle, Compass, Users, Plus, Medal } from 'lucide-vue-next'

const route = useRoute()
const chat = useChat()
const gappies = useGappies()
const isActive = (to: string) => route.path === to || route.path.startsWith(`${to}/`)
const items = [
  { to: '/chats', label: 'Chats', icon: MessageCircle },
  { to: '/discover', label: 'Discover', icon: Compass },
  { to: '/goppa', label: 'New', icon: Plus, center: true },
  { to: '/gappies', label: 'Gappies', icon: Users },
  { to: '/rewards', label: 'Badges', icon: Medal },
]
const badge = (to: string) => (to === '/chats' ? chat.totalUnread.value : to === '/gappies' ? gappies.graph.value.incoming.length : 0)
</script>

<template>
  <nav class="fixed inset-x-0 bottom-0 z-40 border-t border-ink-200/70 bg-white pb-[env(safe-area-inset-bottom)] dark:border-white/10 dark:bg-ink-900 lg:hidden" aria-label="Main">
    <div class="mx-auto flex max-w-lg items-end justify-around px-1 pb-1.5 pt-1">
      <NuxtLink
        v-for="item in items"
        :key="item.to"
        :to="item.to"
        class="relative flex flex-1 flex-col items-center gap-1 rounded-2xl py-1.5 text-xs font-bold transition"
        :class="isActive(item.to) ? 'text-brand-600 dark:text-brand-300' : 'text-ink-500 dark:text-ink-300'"
      >
        <span v-if="item.center" class="-mt-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-gradient text-white shadow-glow">
          <component :is="item.icon" class="h-7 w-7" :stroke-width="2.6" />
        </span>
        <span v-else class="flex h-8 w-14 items-center justify-center rounded-full transition" :class="isActive(item.to) ? 'bg-brand-100 dark:bg-brand-500/20' : ''">
          <component :is="item.icon" class="h-6 w-6" :stroke-width="isActive(item.to) ? 2.4 : 2" />
        </span>
        <span>{{ item.label }}</span>
        <span v-if="badge(item.to)" class="absolute left-1/2 top-0 ml-2 min-w-[18px] rounded-full bg-coral-500 px-1 text-center text-[10px] font-bold leading-[18px] text-white">{{ badge(item.to) }}</span>
      </NuxtLink>
    </div>
  </nav>
</template>
