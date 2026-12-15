<script setup lang="ts">
import { ref } from 'vue'
import { ChevronRight, Flame } from 'lucide-vue-next'

const gappies = useGappies()
const groups = useGroups()
const chat = useChat()
const preview = ref<string | null>(null)
const { trending } = useFeed()

function message(id: string) {
  navigateTo(`/chats/${chat.startDirect(id)}`)
}
</script>

<template>
  <aside class="scrollbar-thin sticky top-16 hidden h-[calc(100dvh-4rem)] w-80 shrink-0 space-y-5 overflow-y-auto border-l border-ink-200/70 p-5 dark:border-white/5 2xl:block" aria-label="Discovery">
    <!-- Online gappies -->
    <section>
      <div class="mb-3 flex items-center justify-between">
        <h2 class="section-title text-sm">
          Online Gappies <span class="ml-1 text-xs font-semibold text-emerald-500">● {{ gappies.online.value.length }}</span>
        </h2>
        <NuxtLink to="/gappies?tab=online" class="text-xs font-semibold text-brand-600 hover:underline dark:text-brand-300">
          See all
        </NuxtLink>
      </div>
      <div class="no-scrollbar -mx-1 flex gap-3 overflow-x-auto px-1 pb-1">
        <button v-for="u in gappies.online.value" :key="u.id" class="flex w-14 shrink-0 flex-col items-center gap-1" :title="`Message ${u.name}`" @click="message(u.id)">
          <UiAvatar :src="u.avatar" :name="u.name" size="lg" status="online" />
          <span class="w-full truncate text-center text-[11px] font-medium text-ink-600 dark:text-ink-300">{{ u.name.split(' ')[0] }}</span>
        </button>
      </div>
    </section>

    <!-- Trending topics -->
    <section class="card p-4">
      <h2 class="section-title mb-3 flex items-center gap-1.5 text-sm">
        <Flame class="h-4 w-4 text-tooping" fill="currentColor" /> Trending buzz
      </h2>
      <ol class="space-y-2.5">
        <li v-for="(t, i) in trending.slice(0, 5)" :key="t.id">
          <NuxtLink :to="`/discover?q=${t.tag.slice(1)}`" class="group flex items-center gap-3">
            <span class="w-4 text-xs font-bold text-ink-300">{{ i + 1 }}</span>
            <span class="min-w-0 flex-1">
              <span class="block truncate text-sm font-bold text-ink-800 group-hover:text-brand-600 dark:text-ink-100">{{ t.tag }}</span>
              <span class="text-[11px] muted">{{ compactNumber(t.posts) }} posts</span>
            </span>
            <span class="text-[11px] font-bold" :class="t.change >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-coral-500'">{{ t.change >= 0 ? '↑' : '↓' }}{{ Math.abs(t.change) }}%</span>
          </NuxtLink>
        </li>
      </ol>
    </section>

    <!-- Sponsored (max one ad in this panel) -->
    <SponsoredCard placement="sidebar" />

    <!-- Suggested groups -->
    <section>
      <div class="mb-3 flex items-center justify-between">
        <h2 class="section-title text-sm">
          Groups for you
        </h2>
        <NuxtLink to="/discover" class="flex items-center text-xs font-semibold text-brand-600 hover:underline dark:text-brand-300">
          Discover <ChevronRight class="h-3.5 w-3.5" />
        </NuxtLink>
      </div>
      <div class="space-y-2">
        <div v-for="r in groups.recommended.value.slice(0, 4)" :key="r.group.id" class="flex items-center gap-3 rounded-2xl p-2 transition hover:bg-white dark:hover:bg-white/5">
          <button class="shrink-0" @click="preview = r.group.id">
            <UiAvatar :src="r.group.image" :name="r.group.name" size="md" square />
          </button>
          <button class="min-w-0 flex-1 text-left" @click="preview = r.group.id">
            <span class="block truncate text-sm font-bold text-ink-900 dark:text-white">{{ r.group.name }}</span>
            <span class="flex items-center gap-1.5 text-[11px] muted">
              <span class="h-1.5 w-1.5 rounded-full" :class="ACTIVITY_META[r.group.activity].dot" />{{ ACTIVITY_META[r.group.activity].label }} · {{ compactNumber(r.group.memberCount) }}
            </span>
          </button>
          <JoinButton :group="r.group" />
        </div>
      </div>
    </section>

    <p class="px-1 text-[11px] leading-relaxed text-ink-400">
      Gappora © 2026 · Privacy · Terms · Ad choices · Phase 1 prototype
    </p>
    <GroupPreviewModal :group-id="preview" @close="preview = null" />
  </aside>
</template>
