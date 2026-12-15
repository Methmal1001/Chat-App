<script setup lang="ts">
import { computed } from 'vue'
import { Plus } from 'lucide-vue-next'
import { MAIN_NAV, SECONDARY_NAV } from '~/utils/nav'

/**
 * Simple labelled rail: every icon has its name written underneath,
 * so nobody has to guess what a button does.
 */
const route = useRoute()
const chat = useChat()
const gappies = useGappies()
const notifications = useNotifications()

const counts = computed(() => ({
  chats: chat.totalUnread.value,
  requests: gappies.graph.value.incoming.length,
  notifications: notifications.unreadCount.value,
}))
const isActive = (to: string) => route.path === to || route.path.startsWith(`${to}/`)
</script>

<template>
  <aside class="sticky top-0 hidden h-dvh w-[104px] shrink-0 flex-col items-center border-r border-ink-200/70 bg-white px-2 py-4 dark:border-white/5 dark:bg-ink-900 lg:flex">
    <NuxtLink to="/chats" class="mb-4" aria-label="Gappora – go to chats">
      <GapporaMark :size="46" />
    </NuxtLink>

    <NuxtLink to="/goppa" class="mb-4 flex w-full flex-col items-center gap-1 rounded-2xl bg-brand-gradient py-2.5 text-white shadow-glow transition hover:brightness-110" data-testid="nav-new">
      <Plus class="h-6 w-6" :stroke-width="2.6" />
      <span class="text-[13px] font-bold">New</span>
    </NuxtLink>

    <nav class="no-scrollbar flex w-full flex-1 flex-col gap-1 overflow-y-auto" aria-label="Main">
      <NuxtLink
        v-for="item in MAIN_NAV"
        :key="item.to"
        :to="item.to"
        class="relative flex flex-col items-center gap-1 rounded-2xl py-2.5 transition"
        :class="isActive(item.to)
          ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/20 dark:text-white'
          : 'text-ink-500 hover:bg-ink-100 hover:text-ink-900 dark:text-ink-300 dark:hover:bg-white/5 dark:hover:text-white'"
      >
        <component :is="item.icon" class="h-6 w-6" :stroke-width="isActive(item.to) ? 2.4 : 2" />
        <span class="text-[13px] font-semibold">{{ item.label }}</span>
        <span
          v-if="item.badge && counts[item.badge]"
          class="absolute right-3 top-1 min-w-[20px] rounded-full bg-coral-500 px-1 text-center text-[11px] font-bold leading-5 text-white"
        >{{ counts[item.badge] > 99 ? '99+' : counts[item.badge] }}</span>
      </NuxtLink>
    </nav>

    <div class="flex w-full flex-col gap-1 border-t border-ink-100 pt-2 dark:border-white/5">
      <NuxtLink
        v-for="item in SECONDARY_NAV"
        :key="item.to"
        :to="item.to"
        class="flex flex-col items-center gap-0.5 rounded-2xl py-2 transition"
        :class="isActive(item.to)
          ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/20 dark:text-white'
          : 'text-ink-500 hover:bg-ink-100 hover:text-ink-900 dark:text-ink-300 dark:hover:bg-white/5 dark:hover:text-white'"
      >
        <component :is="item.icon" class="h-5 w-5" />
        <span class="text-xs font-semibold">{{ item.label }}</span>
      </NuxtLink>
    </div>
  </aside>
</template>
