<script setup lang="ts">
import { computed, ref } from 'vue'
import { CheckCheck, Settings2, Trash2, MailOpen, Mail } from 'lucide-vue-next'
import type { AppNotification, NotificationType } from '~/types'

definePageMeta({ title: 'Notifications', rightPanel: true })
const n = useNotifications()
const confirm = useConfirm()
const filter = ref<'all' | 'unread' | 'messages' | 'social' | 'groups' | 'rewards'>('all')
const showPrefs = ref(false)

const groupsOf: Record<string, NotificationType[]> = {
  messages: ['message', 'reply', 'reaction'],
  social: ['request'],
  groups: ['invite', 'group', 'trending'],
  rewards: ['achievement'],
}
const list = computed(() => n.items.value.filter((x) => {
  if (filter.value === 'all') return true
  if (filter.value === 'unread') return !x.read
  return groupsOf[filter.value]!.includes(x.type)
}))
const today = computed(() => list.value.filter(x => Date.now() - +new Date(x.createdAt) < 86_400_000))
const earlier = computed(() => list.value.filter(x => Date.now() - +new Date(x.createdAt) >= 86_400_000))
const tabs = computed(() => [
  { id: 'all', label: 'All' },
  { id: 'unread', label: 'Unread', count: n.unreadCount.value },
  { id: 'messages', label: 'Messages' },
  { id: 'social', label: 'Gappies' },
  { id: 'groups', label: 'Groups' },
  { id: 'rewards', label: 'Rewards' },
])
function open(x: AppNotification) {
  n.markRead(x.id)
  if (x.link) navigateTo(x.link)
}
async function clear() {
  if (await confirm.ask({ title: 'Clear all notifications?', confirmText: 'Clear all', danger: true })) n.clearAll()
}
</script>

<template>
  <div class="mx-auto max-w-3xl space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="font-display text-3xl font-extrabold tracking-tight">
          Notifications
        </h1>
        <p class="mt-1 text-sm muted">
          {{ n.unreadCount.value }} unread
        </p>
      </div>
      <div class="flex gap-2">
        <button class="btn btn-secondary btn-sm" :disabled="!n.unreadCount.value" @click="n.markAllRead()">
          <CheckCheck class="h-4 w-4" /> Mark all read
        </button>
        <button class="btn btn-secondary btn-sm" :aria-expanded="showPrefs" @click="showPrefs = !showPrefs">
          <Settings2 class="h-4 w-4" /> Preferences
        </button>
        <button class="btn btn-ghost btn-sm" aria-label="Clear all" @click="clear">
          <Trash2 class="h-4 w-4" />
        </button>
      </div>
    </div>

    <Transition name="slide-up">
      <section v-if="showPrefs" class="card card-pad">
        <h2 class="section-title">
          Notification preferences
        </h2>
        <p class="text-xs muted">
          Choose what Gappora can notify you about.
        </p>
        <div class="mt-2 divide-y divide-ink-100 dark:divide-white/5">
          <UiToggle v-for="(meta, key) in NOTIFICATION_PREF_LABELS" :key="key" v-model="n.prefs.value[key]" :label="meta.label" :hint="meta.hint" />
        </div>
      </section>
    </Transition>

    <div class="rounded-2xl bg-ink-100 p-1 dark:bg-white/5">
      <UiTabs v-model="filter" :tabs="tabs" size="sm" />
    </div>

    <template v-for="block in [{ label: 'Today', items: today }, { label: 'Earlier', items: earlier }]" :key="block.label">
      <section v-if="block.items.length" class="card p-2">
        <p class="px-3 pb-1 pt-2 text-xs font-bold uppercase tracking-wider muted">
          {{ block.label }}
        </p>
        <TransitionGroup name="list" tag="div" class="space-y-0.5">
          <div v-for="x in block.items" :key="x.id" class="group relative">
            <NotificationItem :n="x" @open="open" />
            <div class="absolute right-3 top-3 hidden gap-1 group-hover:flex">
              <button class="icon-btn h-8 w-8 bg-white shadow-soft dark:bg-ink-800" :aria-label="x.read ? 'Mark unread' : 'Mark read'" @click="n.toggleRead(x.id)">
                <component :is="x.read ? Mail : MailOpen" class="h-4 w-4" />
              </button>
              <button class="icon-btn h-8 w-8 bg-white shadow-soft dark:bg-ink-800" aria-label="Delete notification" @click="n.remove(x.id)">
                <Trash2 class="h-4 w-4" />
              </button>
            </div>
          </div>
        </TransitionGroup>
      </section>
    </template>
    <UiEmpty v-if="!list.length" title="You're all caught up" description="New messages, requests and badges will show up here." emoji="🔔" />
  </div>
</template>
