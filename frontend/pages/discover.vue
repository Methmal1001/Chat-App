<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { Search, Sparkles, Megaphone, Flame, Crown, Clock, Heart, Activity, UsersRound, TrendingUp, SlidersHorizontal, X, Plus } from 'lucide-vue-next'
import type { ActivityLevel, CategoryId } from '~/types'
import type { GroupWithActivity } from '~/composables/useGroups'
import { CATEGORIES } from '~/data/categories'

definePageMeta({ title: 'Discover', rightPanel: true })

const route = useRoute()
const groups = useGroups()
const preview = ref<string | null>(null)
const q = ref((route.query.q as string) ?? '')
const category = ref<CategoryId | 'all'>('all')
const activity = ref<ActivityLevel | 'all'>('all')
const privacy = ref<'all' | 'public' | 'private'>('all')
const sort = ref<'relevance' | 'members' | 'active' | 'newest'>('relevance')
const showFilters = ref(false)
const LEVELS: ActivityLevel[] = ['tooping', 'miding', 'looding']
const loading = ref(true)
/** 'groups' = find communities, 'updates' = the Buzz feed (Goppas shared publicly) */
const tab = ref<'groups' | 'updates'>(route.query.tab === 'updates' ? 'updates' : 'groups')
watch(() => route.query.tab, v => (tab.value = v === 'updates' ? 'updates' : 'groups'))
const { posts } = useFeed()
onMounted(() => setTimeout(() => (loading.value = false), 500))
watch(() => route.query.q, v => (q.value = (v as string) ?? ''))

const isFiltering = computed(() => !!q.value.trim() || category.value !== 'all' || activity.value !== 'all' || privacy.value !== 'all')
const results = computed<GroupWithActivity[]>(() => {
  const term = q.value.trim().toLowerCase()
  const list = groups.all.value.filter((g) => {
    if (category.value !== 'all' && g.category !== category.value) return false
    if (activity.value !== 'all' && g.activity !== activity.value) return false
    if (privacy.value === 'public' && g.privacy !== 'public') return false
    if (privacy.value === 'private' && g.privacy === 'public') return false
    if (term && !(`${g.name} ${g.description} ${g.tags.join(' ')}`.toLowerCase().includes(term))) return false
    return true
  })
  const sorters = {
    relevance: (a: GroupWithActivity, b: GroupWithActivity) => b.score - a.score,
    members: (a: GroupWithActivity, b: GroupWithActivity) => b.memberCount - a.memberCount,
    active: (a: GroupWithActivity, b: GroupWithActivity) => b.activeMembers - a.activeMembers,
    newest: (a: GroupWithActivity, b: GroupWithActivity) => +new Date(b.createdAt) - +new Date(a.createdAt),
  }
  return [...list].sort(sorters[sort.value])
})

const counts = computed(() => ({
  tooping: groups.all.value.filter(g => g.activity === 'tooping').length,
  miding: groups.all.value.filter(g => g.activity === 'miding').length,
  looding: groups.all.value.filter(g => g.activity === 'looding').length,
}))

const sections = computed(() => [
  { id: 'trending', title: 'Trending now', icon: Flame, hint: 'Fastest-growing conversations this week', items: groups.trending.value.slice(0, 4) },
  { id: 'interests', title: 'Based on your interests', icon: Heart, hint: 'Matches the topics you picked', items: groups.byInterests.value.slice(0, 4) },
  { id: 'activity', title: 'Because of your activity', icon: Activity, hint: 'Similar to how you chat', items: groups.byJoined.value.slice(0, 4) },
  { id: 'topics', title: 'Around trending topics', icon: TrendingUp, hint: '#FinaleWeek, #KottuRankings and more', items: groups.byTrendingTopics.value.slice(0, 4) },
  { id: 'popular', title: 'Most popular', icon: Crown, hint: 'Biggest communities on Gappora', items: groups.popular.value.slice(0, 4) },
  { id: 'new', title: 'New on Gappora', icon: Clock, hint: 'Fresh communities to get in early', items: groups.newest.value.slice(0, 4) },
])

function reset() {
  q.value = ''
  category.value = 'all'
  activity.value = 'all'
  privacy.value = 'all'
}
</script>

<template>
  <div class="mx-auto max-w-6xl space-y-6">
    <!-- Hero / search -->
    <section class="relative overflow-hidden rounded-4xl bg-ink-900 p-6 text-white sm:p-8">
      <div class="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-brand-500/40 blur-3xl" />
      <div class="absolute -bottom-24 left-20 h-60 w-60 rounded-full bg-coral-500/30 blur-3xl" />
      <div class="relative">
        <h1 class="font-display text-3xl font-extrabold tracking-tight">
          Discover groups
        </h1>
        <p class="mt-1 text-white/70">
          {{ groups.all.value.length }} communities · find where your people hang out
        </p>
        <div class="mt-5 flex gap-2">
          <div class="relative flex-1">
            <Search class="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-400" />
            <input v-model="q" type="search" class="h-12 w-full rounded-2xl border-0 bg-white pl-12 pr-4 text-ink-900 placeholder:text-ink-400 focus:outline-none focus:ring-4 focus:ring-brand-500/40" placeholder="Search groups, topics, tags…" aria-label="Search groups">
          </div>
          <button class="btn h-12 bg-white/10 text-white hover:bg-white/20 sm:px-5" :aria-expanded="showFilters" @click="showFilters = !showFilters">
            <SlidersHorizontal class="h-5 w-5" /><span class="hidden sm:inline">Filters</span>
          </button>
        </div>
        <!-- activity quick filters -->
        <div class="mt-4 flex flex-wrap gap-2">
          <button
            v-for="lvl in LEVELS"
            :key="lvl"
            class="flex items-center gap-2 rounded-2xl border px-3 py-2 text-left transition"
            :class="activity === lvl ? 'border-white bg-white text-ink-900' : 'border-white/15 bg-white/5 hover:bg-white/10'"
            :aria-pressed="activity === lvl"
            @click="activity = activity === lvl ? 'all' : lvl"
          >
            <ActivityBadge :level="lvl" size="sm" solid />
            <span class="text-xs font-semibold">{{ counts[lvl] }} groups</span>
          </button>
          <NuxtLink to="/groups/create" class="ml-auto flex items-center gap-1.5 rounded-2xl bg-brand-gradient px-4 py-2 text-sm font-bold shadow-glow">
            <Plus class="h-4 w-4" /> Create group
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- Groups / Updates switch: big, labelled, easy to tap -->
    <div class="grid grid-cols-2 gap-2 rounded-3xl bg-ink-100 p-1.5 dark:bg-white/5" role="tablist">
      <button
        role="tab"
        class="flex items-center justify-center gap-2 rounded-2xl py-3 text-base font-bold transition"
        :class="tab === 'groups' ? 'bg-white text-ink-900 shadow-soft dark:bg-white/15 dark:text-white' : 'text-ink-500 dark:text-ink-300'"
        :aria-selected="tab === 'groups'"
        @click="tab = 'groups'"
      >
        <UsersRound class="h-5 w-5" /> Groups
      </button>
      <button
        role="tab"
        class="flex items-center justify-center gap-2 rounded-2xl py-3 text-base font-bold transition"
        :class="tab === 'updates' ? 'bg-white text-ink-900 shadow-soft dark:bg-white/15 dark:text-white' : 'text-ink-500 dark:text-ink-300'"
        :aria-selected="tab === 'updates'"
        data-testid="tab-updates"
        @click="tab = 'updates'"
      >
        <Megaphone class="h-5 w-5" /> Updates
      </button>
    </div>

    <!-- Updates (Buzz feed) -->
    <section v-if="tab === 'updates'" class="mx-auto max-w-2xl space-y-4">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="section-title text-lg">
            Latest updates
          </h2>
          <p class="text-sm muted">
            News and Goppas shared by your Gappies and groups
          </p>
        </div>
        <NuxtLink to="/goppa" class="btn btn-primary">
          <Sparkles class="h-4 w-4" /> Share
        </NuxtLink>
      </div>
      <template v-for="(p, i) in posts" :key="p.id">
        <PostCard :post="p" />
        <!-- at most one sponsored post, after the 2nd organic post -->
        <SponsoredCard v-if="i === 1" placement="feed" />
      </template>
    </section>

    <template v-else>
    <!-- Filters panel -->
    <Transition name="slide-up">
      <section v-if="showFilters" class="card card-pad grid gap-4 sm:grid-cols-3">
        <div>
          <label class="label" for="f-act">Activity</label>
          <select id="f-act" v-model="activity" class="input">
            <option value="all">
              All activity levels
            </option>
            <option value="tooping">
              🔥 Tooping – high
            </option>
            <option value="miding">
              ⚡ Miding – medium
            </option>
            <option value="looding">
              🌙 Looding – low
            </option>
          </select>
        </div>
        <div>
          <label class="label" for="f-priv">Privacy</label>
          <select id="f-priv" v-model="privacy" class="input">
            <option value="all">
              Any
            </option>
            <option value="public">
              Public only
            </option>
            <option value="private">
              Private / invite only
            </option>
          </select>
        </div>
        <div>
          <label class="label" for="f-sort">Sort by</label>
          <select id="f-sort" v-model="sort" class="input">
            <option value="relevance">
              Activity score
            </option>
            <option value="members">
              Most members
            </option>
            <option value="active">
              Most active members
            </option>
            <option value="newest">
              Newest
            </option>
          </select>
        </div>
      </section>
    </Transition>

    <!-- Category chips -->
    <div class="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:-mx-6 sm:px-6">
      <button class="chip shrink-0" :class="category === 'all' ? 'chip-active' : ''" @click="category = 'all'">
        ✨ All
      </button>
      <button v-for="c in CATEGORIES" :key="c.id" class="chip shrink-0" :class="category === c.id ? 'chip-active' : ''" :aria-pressed="category === c.id" @click="category = category === c.id ? 'all' : c.id">
        {{ c.emoji }} {{ c.name }}
      </button>
    </div>

    <!-- Results mode -->
    <section v-if="isFiltering">
      <div class="mb-4 flex items-center justify-between">
        <p class="text-sm font-semibold">
          {{ results.length }} group{{ results.length === 1 ? '' : 's' }} found
        </p>
        <button class="btn btn-ghost btn-sm" @click="reset">
          <X class="h-4 w-4" /> Clear filters
        </button>
      </div>
      <div v-if="results.length" class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <template v-for="(g, i) in results" :key="g.id">
          <GroupCard :group="g" @preview="preview = $event" />
          <!-- one sponsored discovery card per result page, after the 5th result -->
          <SponsoredCard v-if="i === 4" placement="discover-card" />
        </template>
      </div>
      <UiEmpty v-else title="No groups match" description="Try another category or activity level — or start the group yourself!" emoji="🔍">
        <NuxtLink to="/groups/create" class="btn btn-primary btn-sm">
          Create a group
        </NuxtLink>
      </UiEmpty>
    </section>

    <!-- Browse mode -->
    <template v-else>
      <!-- Recommended -->
      <section>
        <div class="mb-4 flex items-end justify-between">
          <div>
            <h2 class="section-title flex items-center gap-2 text-lg">
              <Sparkles class="h-5 w-5 text-brand-500" /> Recommended for you
            </h2>
            <p class="text-xs muted">
              Picked from your interests, groups and trending topics
            </p>
          </div>
        </div>
        <div v-if="loading" class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <UiSkeleton v-for="i in 3" :key="i" class="h-[380px] !rounded-3xl" />
        </div>
        <div v-else class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <GroupCard v-for="r in groups.recommended.value.slice(0, 5)" :key="r.group.id" :group="r.group" :reason="r.reasons[0]" @preview="preview = $event" />
          <!-- Sponsored group recommendation -->
          <div v-for="g in groups.sponsored.value.slice(0, 1)" :key="g.id" class="relative">
            <GroupCard :group="g" reason="Sponsored community" @preview="preview = $event" />
          </div>
        </div>
      </section>

      <section v-for="(s, si) in sections" :key="s.id">
        <template v-if="s.items.length">
          <div class="mb-4">
            <h2 class="section-title flex items-center gap-2 text-lg">
              <component :is="s.icon" class="h-5 w-5 text-brand-500" /> {{ s.title }}
            </h2>
            <p class="text-xs muted">
              {{ s.hint }}
            </p>
          </div>
          <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <GroupCard v-for="g in s.items" :key="g.id" :group="g" @preview="preview = $event" />
          </div>
          <!-- one sponsored discovery card between sections, never inside a section -->
          <div v-if="si === 2" class="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <SponsoredCard placement="discover-card" :index="1" />
          </div>
        </template>
      </section>

      <section class="card card-pad flex flex-col items-center gap-3 text-center sm:flex-row sm:text-left">
        <span class="flex h-14 w-14 items-center justify-center rounded-3xl bg-brand-gradient text-white"><UsersRound class="h-7 w-7" /></span>
        <div class="flex-1">
          <p class="font-display text-lg font-bold">
            Can't find your crowd?
          </p>
          <p class="text-sm muted">
            Start your own community and become its first Goppa.
          </p>
        </div>
        <NuxtLink to="/groups/create" class="btn btn-primary">
          Create a group
        </NuxtLink>
      </section>
    </template>

    </template>

    <GroupPreviewModal :group-id="preview" @close="preview = null" />
  </div>
</template>
