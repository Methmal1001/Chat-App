<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'
import { Bell, Moon, Sun, Search, X, LogOut, Settings, UserRound, Shield, Trophy, UsersRound, CheckCheck } from 'lucide-vue-next'
import type { AppNotification } from '~/types'

defineProps<{ title?: string }>()
const { isDark, toggle } = useTheme()
const { user, logout } = useAuth()
const notifications = useNotifications()
const confirm = useConfirm()
const route = useRoute()

const bellOpen = ref(false)
const mobileSearch = ref(false)
const bellRoot = ref<HTMLElement>()

function onDoc(e: MouseEvent) {
  if (bellRoot.value && !bellRoot.value.contains(e.target as Node)) bellOpen.value = false
}
watch(bellOpen, o => (o ? document.addEventListener('mousedown', onDoc) : document.removeEventListener('mousedown', onDoc)))
onBeforeUnmount(() => document.removeEventListener('mousedown', onDoc))
watch(() => route.fullPath, () => {
  bellOpen.value = false
  mobileSearch.value = false
})

function openNotification(n: AppNotification) {
  notifications.markRead(n.id)
  bellOpen.value = false
  if (n.link) navigateTo(n.link)
}

async function signOut() {
  if (await confirm.ask({ title: 'Sign out of Gappora?', message: 'Your demo data stays on this device.', confirmText: 'Sign out' })) {
    logout()
    navigateTo('/login')
  }
}
const profileMenu = [
  { label: 'My profile', icon: UserRound, action: () => navigateTo('/profile') },
  { label: 'My groups', icon: UsersRound, action: () => navigateTo('/groups') },
  { label: 'Badges & rankings', icon: Trophy, action: () => navigateTo('/rewards') },
  { label: 'Settings', icon: Settings, action: () => navigateTo('/settings') },
  { label: 'Admin preview', icon: Shield, action: () => navigateTo('/admin') },
  { label: 'Sign out', icon: LogOut, danger: true, divider: true, action: signOut },
]
</script>

<template>
  <header class="glass sticky top-0 z-30 border-x-0 border-t-0 pt-[env(safe-area-inset-top)]">
    <div class="flex h-16 items-center gap-3 px-4 sm:px-6">
      <!-- mobile brand -->
      <NuxtLink to="/chats" class="lg:hidden" aria-label="Gappora home">
        <GapporaLogo :size="32" class="hidden sm:inline-flex" />
        <GapporaMark :size="34" class="sm:hidden" />
      </NuxtLink>

      <h1 v-if="title" class="hidden font-display text-lg font-bold text-ink-900 dark:text-white xl:block xl:w-48 xl:shrink-0">
        {{ title }}
      </h1>

      <div class="hidden max-w-xl flex-1 md:block">
        <GlobalSearch />
      </div>
      <div class="flex-1 md:hidden" />

      <div class="flex items-center gap-1">
        <button class="icon-btn md:hidden" aria-label="Search" @click="mobileSearch = true">
          <Search class="h-5 w-5" />
        </button>
        <button class="icon-btn" :aria-label="isDark ? 'Switch to light mode' : 'Switch to dark mode'" @click="toggle">
          <Sun v-if="isDark" class="h-5 w-5" />
          <Moon v-else class="h-5 w-5" />
        </button>

        <!-- notifications dropdown -->
        <div ref="bellRoot" class="relative">
          <button class="icon-btn relative" aria-label="Notifications" :aria-expanded="bellOpen" @click="bellOpen = !bellOpen">
            <Bell class="h-5 w-5" />
            <span v-if="notifications.unreadCount.value" class="absolute right-1.5 top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-coral-500 px-1 text-[9px] font-bold text-white ring-2 ring-white dark:ring-ink-900">
              {{ notifications.unreadCount.value }}
            </span>
          </button>
          <Transition name="slide-up">
            <div v-if="bellOpen" class="fixed inset-x-3 top-[70px] z-50 overflow-hidden rounded-3xl border border-ink-200/70 bg-white shadow-lift dark:border-white/10 dark:bg-ink-850 sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-[380px]">
              <div class="flex items-center justify-between px-4 pb-2 pt-4">
                <p class="font-display font-bold">
                  Notifications
                </p>
                <button class="btn btn-ghost btn-sm" :disabled="!notifications.unreadCount.value" @click="notifications.markAllRead()">
                  <CheckCheck class="h-4 w-4" /> Mark all read
                </button>
              </div>
              <div class="scrollbar-thin max-h-[60vh] space-y-0.5 overflow-y-auto px-2 pb-2">
                <NotificationItem v-for="n in notifications.items.value.slice(0, 7)" :key="n.id" :n="n" compact @open="openNotification" />
                <p v-if="!notifications.items.value.length" class="py-10 text-center text-sm muted">
                  You're all caught up ✨
                </p>
              </div>
              <NuxtLink to="/notifications" class="block border-t border-ink-100 py-3 text-center text-sm font-bold text-brand-600 hover:bg-ink-50 dark:border-white/5 dark:text-brand-300 dark:hover:bg-white/5">
                View all notifications
              </NuxtLink>
            </div>
          </Transition>
        </div>

        <UiMenu :items="profileMenu">
          <button class="ml-1 flex items-center gap-2 rounded-2xl p-1 transition hover:bg-ink-100 dark:hover:bg-white/5 sm:pr-3" aria-label="Account menu">
            <UiAvatar :src="user?.avatar" :name="user?.name ?? 'You'" size="sm" status="online" />
            <span class="hidden text-left leading-tight sm:block">
              <span class="flex items-center gap-1.5"><span class="block max-w-[120px] truncate text-sm font-bold text-ink-900 dark:text-white">{{ user?.name }}</span><UserBadges user-id="me" :max="1" /></span>
              <span class="block text-[11px] muted">@{{ user?.username }}</span>
            </span>
          </button>
        </UiMenu>
      </div>
    </div>

    <!-- mobile search overlay -->
    <Transition name="fade">
      <div v-if="mobileSearch" class="absolute inset-x-0 top-0 z-50 flex h-16 items-center gap-2 bg-white px-3 dark:bg-ink-900 md:hidden">
        <GlobalSearch @navigate="mobileSearch = false" />
        <button class="icon-btn" aria-label="Close search" @click="mobileSearch = false">
          <X class="h-5 w-5" />
        </button>
      </div>
    </Transition>
  </header>
</template>
