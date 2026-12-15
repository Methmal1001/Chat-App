<script setup lang="ts">
import { LayoutDashboard, Users, ShieldAlert, Megaphone, ArrowLeft, Moon, Sun } from 'lucide-vue-next'

const route = useRoute()
const { isDark, toggle } = useTheme()
const nav = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/moderation', label: 'Moderation', icon: ShieldAlert },
  { to: '/admin/ads', label: 'Advertising', icon: Megaphone },
]
</script>

<template>
  <div class="flex min-h-dvh flex-col bg-ink-50 dark:bg-ink-950 lg:flex-row">
    <aside class="flex shrink-0 flex-col border-b border-ink-200/70 bg-ink-900 text-white dark:border-white/5 lg:sticky lg:top-0 lg:h-dvh lg:w-64 lg:border-b-0 lg:border-r">
      <div class="flex items-center justify-between gap-2 px-5 py-4 lg:py-6">
        <GapporaLogo :size="34" tone="dark" />
        <span class="rounded-md bg-zest-400 px-1.5 py-0.5 text-[10px] font-extrabold uppercase text-ink-900">Admin</span>
      </div>
      <nav class="no-scrollbar flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-1 lg:flex-col lg:pb-0">
        <NuxtLink
          v-for="n in nav"
          :key="n.to"
          :to="n.to"
          class="flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition"
          :class="route.path === n.to ? 'bg-white/10 text-white' : 'text-white/60 hover:bg-white/5 hover:text-white'"
        >
          <component :is="n.icon" class="h-[18px] w-[18px]" /> {{ n.label }}
        </NuxtLink>
      </nav>
      <div class="hidden space-y-1 p-3 lg:block">
        <button class="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-white/60 hover:bg-white/5 hover:text-white" @click="toggle">
          <component :is="isDark ? Sun : Moon" class="h-[18px] w-[18px]" /> {{ isDark ? 'Light mode' : 'Dark mode' }}
        </button>
        <NuxtLink to="/chats" class="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-white/60 hover:bg-white/5 hover:text-white">
          <ArrowLeft class="h-[18px] w-[18px]" /> Back to app
        </NuxtLink>
      </div>
    </aside>
    <main class="min-w-0 flex-1 px-4 py-6 sm:px-8">
      <div class="mb-6 flex flex-wrap items-center gap-2 rounded-2xl border border-zest-300/60 bg-zest-50 px-4 py-2.5 text-xs font-semibold text-zest-700 dark:border-zest-400/20 dark:bg-zest-500/10 dark:text-zest-200">
        Administrator UI preview · dummy data only · actions update local state, no backend
        <NuxtLink to="/chats" class="ml-auto underline lg:hidden">
          Back to app
        </NuxtLink>
      </div>
      <slot />
    </main>
  </div>
</template>
