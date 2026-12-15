<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Search, Check, X, UserPlus, Users } from 'lucide-vue-next'
import { USERS } from '~/data/users'

definePageMeta({ title: 'Gappies', rightPanel: true })
const route = useRoute()
const gappies = useGappies()
const tab = ref((route.query.tab as string) || 'mine')
watch(() => route.query.tab, v => v && (tab.value = v as string))
const q = ref('')
const byId = (id: string) => USERS.find(u => u.id === id)!

const tabs = computed(() => [
  { id: 'mine', label: 'My Gappies', count: gappies.gappies.value.length },
  { id: 'online', label: 'Online', count: gappies.online.value.length },
  { id: 'recent', label: 'Recently active' },
  { id: 'suggested', label: 'Suggested' },
  { id: 'requests', label: 'Requests', count: gappies.graph.value.incoming.length },
  { id: 'sent', label: 'Sent', count: gappies.graph.value.sent.length },
  { id: 'blocked', label: 'Blocked', count: gappies.blockedUsers.value.length },
])

const match = (name: string, username: string) => {
  const t = q.value.trim().toLowerCase()
  return !t || name.toLowerCase().includes(t) || username.includes(t)
}
const list = computed(() => {
  switch (tab.value) {
    case 'online': return gappies.online.value
    case 'recent': return gappies.recentlyActive.value.slice(0, 9)
    case 'blocked': return gappies.blockedUsers.value
    case 'sent': return gappies.graph.value.sent.map(r => byId(r.userId))
    default: return gappies.gappies.value
  }
})
const filtered = computed(() => list.value.filter(u => match(u.name, u.username)))
const suggested = computed(() => gappies.suggested.value.filter(s => match(s.user.name, s.user.username)))
/** Global people search when the query matches nobody in the current tab */
const directory = computed(() => (q.value.trim().length > 1 ? USERS.filter(u => match(u.name, u.username) && gappies.relation(u.id) === 'none').slice(0, 6) : []))
</script>

<template>
  <div class="mx-auto max-w-5xl space-y-6">
    <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 class="font-display text-3xl font-extrabold tracking-tight">
          Gappies
        </h1>
        <p class="mt-1 text-sm muted">
          Your people on Gappora — {{ gappies.gappies.value.length }} connected, {{ gappies.online.value.length }} online now.
        </p>
      </div>
      <div class="relative w-full sm:w-72">
        <Search class="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
        <input v-model="q" type="search" class="input pl-11" placeholder="Search people" aria-label="Search Gappies">
      </div>
    </div>

    <div class="rounded-2xl bg-ink-100 p-1 dark:bg-white/5">
      <UiTabs v-model="tab" :tabs="tabs" size="sm" />
    </div>

    <!-- Requests -->
    <section v-if="tab === 'requests'" class="space-y-3">
      <TransitionGroup name="list">
        <article v-for="r in gappies.graph.value.incoming" :key="r.id" class="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
          <NuxtLink :to="`/profile/${r.userId}`" class="flex min-w-0 flex-1 items-center gap-3">
            <UiAvatar :src="byId(r.userId).avatar" :name="byId(r.userId).name" size="lg" :status="byId(r.userId).status" />
            <div class="min-w-0">
              <p class="font-bold">
                {{ byId(r.userId).name }} <span class="text-xs font-medium muted">· {{ byId(r.userId).mutualGappies }} mutual</span>
              </p>
              <p class="text-xs muted">
                @{{ byId(r.userId).username }} · {{ timeAgo(r.createdAt, true) }}
              </p>
              <p v-if="r.message" class="mt-1 rounded-xl bg-ink-50 px-3 py-1.5 text-sm italic dark:bg-white/5">
                “{{ r.message }}”
              </p>
            </div>
          </NuxtLink>
          <div class="flex gap-2">
            <button class="btn btn-primary btn-sm flex-1" @click="gappies.accept(r.userId)">
              <Check class="h-4 w-4" /> Accept
            </button>
            <button class="btn btn-secondary btn-sm flex-1" @click="gappies.reject(r.userId)">
              <X class="h-4 w-4" /> Decline
            </button>
          </div>
        </article>
      </TransitionGroup>
      <UiEmpty v-if="!gappies.graph.value.incoming.length" title="No pending requests" description="When someone wants to connect, you'll see it here." emoji="📭" />
    </section>

    <!-- Suggested -->
    <section v-else-if="tab === 'suggested'">
      <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <GappyCard v-for="s in suggested" :key="s.user.id" :user="s.user" :note="s.shared.length ? `Shares ${s.shared.length} interest${s.shared.length > 1 ? 's' : ''} · ${s.user.mutualGappies} mutual` : `${s.user.mutualGappies} mutual Gappies`" />
      </div>
      <UiEmpty v-if="!suggested.length" title="You know everyone!" description="Check back later for new suggestions." emoji="🎉" />
    </section>

    <!-- Lists -->
    <section v-else>
      <div v-if="filtered.length" class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <GappyCard v-for="u in filtered" :key="u.id" :user="u" />
      </div>
      <UiEmpty
        v-else
        :title="tab === 'blocked' ? 'No blocked users' : tab === 'sent' ? 'No sent requests' : q ? 'No matches' : 'No Gappies here yet'"
        :description="tab === 'online' ? 'None of your Gappies are online right now.' : 'Find people who share your vibe.'"
        :emoji="tab === 'blocked' ? '🛡️' : '👥'"
      >
        <button v-if="tab !== 'blocked'" class="btn btn-primary btn-sm" @click="tab = 'suggested'">
          <UserPlus class="h-4 w-4" /> Find Gappies
        </button>
      </UiEmpty>
    </section>

    <section v-if="directory.length && tab !== 'suggested'" class="space-y-3">
      <h2 class="section-title flex items-center gap-2 text-sm">
        <Users class="h-4 w-4" /> More people on Gappora
      </h2>
      <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <GappyCard v-for="u in directory" :key="u.id" :user="u" />
      </div>
    </section>
  </div>
</template>
