<script setup lang="ts">
import { computed, ref } from 'vue'
import { Plus, MessageCircle, LogOut, Crown, Shield, Users, Compass } from 'lucide-vue-next'

definePageMeta({ title: 'My Groups', rightPanel: true })
const groups = useGroups()
const chat = useChat()
const confirm = useConfirm()
const filter = ref<'all' | 'managed'>('all')

const list = computed(() => groups.joined.value.filter(g => filter.value === 'all' || ['owner', 'admin', 'moderator'].includes(groups.roleOf(g))))
const tabs = computed(() => [
  { id: 'all', label: 'All groups', count: groups.joined.value.length },
  { id: 'managed', label: 'I manage', count: groups.joined.value.filter(g => groups.roleOf(g) !== 'member').length },
])
function open(id: string) {
  navigateTo(`/chats/${chat.ensureGroupConversation(id)}`)
}
async function leave(id: string, name: string) {
  if (await confirm.ask({ title: `Leave ${name}?`, message: 'You\'ll stop receiving messages from this group.', confirmText: 'Leave', danger: true }))
    groups.leave(id)
}
</script>

<template>
  <div class="mx-auto max-w-5xl space-y-6">
    <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 class="font-display text-3xl font-extrabold tracking-tight">
          My groups
        </h1>
        <p class="mt-1 text-sm muted">
          Communities you're part of, with their live activity level.
        </p>
      </div>
      <div class="flex gap-2">
        <NuxtLink to="/discover" class="btn btn-outline">
          <Compass class="h-4 w-4" /> Discover
        </NuxtLink>
        <NuxtLink to="/groups/create" class="btn btn-primary">
          <Plus class="h-4 w-4" /> Create group
        </NuxtLink>
      </div>
    </div>

    <div class="w-fit rounded-2xl bg-ink-100 p-1 dark:bg-white/5">
      <UiTabs v-model="filter" :tabs="tabs" size="sm" />
    </div>

    <TransitionGroup v-if="list.length" name="list" tag="div" class="space-y-3">
      <article v-for="g in list" :key="g.id" class="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
        <NuxtLink :to="`/groups/${g.id}`" class="flex min-w-0 flex-1 items-center gap-4">
          <div class="relative">
            <UiAvatar :src="g.image" :name="g.name" size="xl" square />
            <span class="absolute -bottom-1 -right-1 h-4 w-4 rounded-full ring-2 ring-white dark:ring-ink-900" :class="ACTIVITY_META[g.activity].dot" />
          </div>
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <h2 class="truncate font-bold text-ink-900 dark:text-white">
                {{ g.name }}
              </h2>
              <ActivityBadge :level="g.activity" size="sm" />
              <span v-if="groups.roleOf(g) !== 'member'" class="flex items-center gap-1 rounded-full bg-zest-100 px-2 py-0.5 text-[10px] font-bold uppercase text-zest-600 dark:bg-zest-500/15 dark:text-zest-300">
                <component :is="groups.roleOf(g) === 'owner' ? Crown : Shield" class="h-3 w-3" />{{ groups.roleOf(g) }}
              </span>
            </div>
            <p class="mt-0.5 line-clamp-1 text-sm muted">
              {{ g.description }}
            </p>
            <div class="mt-1.5 flex flex-wrap items-center gap-3 text-xs muted">
              <CategoryChip :id="g.category" />
              <span class="flex items-center gap-1"><Users class="h-3.5 w-3.5" />{{ g.memberCount.toLocaleString() }}</span>
              <span>{{ g.messagesToday.toLocaleString() }} msgs today</span>
              <span class="capitalize">{{ g.privacy.replace('-', ' ') }}</span>
            </div>
          </div>
        </NuxtLink>
        <div class="flex items-center gap-2 sm:shrink-0">
          <Sparkline :values="g.trend" :color="{ tooping: '#FF5A36', miding: '#F5A000', looding: '#3B9EFF' }[g.activity]" class="mr-2 hidden md:block" />
          <button class="btn btn-primary btn-sm flex-1 sm:flex-none" @click="open(g.id)">
            <MessageCircle class="h-4 w-4" /> Open chat
          </button>
          <button v-if="groups.roleOf(g) !== 'owner'" class="btn btn-ghost btn-sm" :aria-label="`Leave ${g.name}`" @click="leave(g.id, g.name)">
            <LogOut class="h-4 w-4" />
          </button>
        </div>
      </article>
    </TransitionGroup>
    <UiEmpty v-else title="No groups yet" description="Join a community or start your own." emoji="🏘️">
      <NuxtLink to="/discover" class="btn btn-primary btn-sm">
        Discover groups
      </NuxtLink>
    </UiEmpty>
  </div>
</template>
