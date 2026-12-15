<script setup lang="ts">
import { computed, watch } from 'vue'
import { Crown, Shield, Users, Megaphone, ExternalLink } from 'lucide-vue-next'
import { ACTIVITY_META } from '~/utils/activity'

const props = defineProps<{ groupId: string | null }>()
const emit = defineEmits<{ close: [] }>()
const groups = useGroups()
const users = useUsers()
const game = useGamification()
const group = computed(() => (props.groupId ? groups.byId(props.groupId) : undefined))
const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const colors = { tooping: '#FF5A36', miding: '#F5A000', looding: '#3B9EFF' }

watch(() => props.groupId, (id) => {
  if (id) game.progressChallenge('d3')
})
</script>

<template>
  <UiModal :open="!!group" size="lg" :title="group?.name" @close="emit('close')">
    <div v-if="group" class="space-y-5">
      <div class="relative -mx-6 h-36 overflow-hidden">
        <img :src="group.cover" alt="" class="h-full w-full object-cover">
        <div class="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div class="absolute bottom-3 left-6 flex items-center gap-3">
          <UiAvatar :src="group.image" :name="group.name" size="lg" square ring />
          <div class="text-white">
            <ActivityBadge :level="group.activity" size="sm" solid />
            <p class="mt-1 text-xs text-white/80">
              Activity score {{ group.score }}/100 · {{ ACTIVITY_META[group.activity].description }}
            </p>
          </div>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <CategoryChip :id="group.category" />
        <span v-for="t in group.tags" :key="t" class="text-xs font-semibold muted">#{{ t }}</span>
        <span v-if="group.sponsored" class="sponsored-label">Sponsored community</span>
      </div>
      <p class="text-sm leading-relaxed text-ink-700 dark:text-ink-200">
        {{ group.description }}
      </p>

      <div class="grid grid-cols-3 gap-2">
        <div class="rounded-2xl bg-ink-50 p-3 text-center dark:bg-white/[.04]">
          <p class="font-display text-lg font-bold text-ink-900 dark:text-white">
            {{ group.memberCount.toLocaleString() }}
          </p>
          <p class="text-[11px] muted">
            Members
          </p>
        </div>
        <div class="rounded-2xl bg-ink-50 p-3 text-center dark:bg-white/[.04]">
          <p class="font-display text-lg font-bold text-ink-900 dark:text-white">
            {{ group.activeMembers.toLocaleString() }}
          </p>
          <p class="text-[11px] muted">
            Active now
          </p>
        </div>
        <div class="rounded-2xl bg-ink-50 p-3 text-center dark:bg-white/[.04]">
          <p class="font-display text-lg font-bold text-ink-900 dark:text-white">
            {{ group.messagesToday.toLocaleString() }}
          </p>
          <p class="text-[11px] muted">
            Messages today
          </p>
        </div>
      </div>

      <div>
        <p class="mb-2 text-sm font-bold text-ink-900 dark:text-white">
          Messages per day · last 7 days
        </p>
        <AreaChart :values="group.trend" :labels="days" :height="130" :color="colors[group.activity]" :format="compactNumber" />
      </div>

      <div v-if="group.announcement" class="flex gap-3 rounded-2xl bg-brand-50 p-3.5 dark:bg-brand-500/10">
        <Megaphone class="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
        <p class="text-sm text-ink-800 dark:text-ink-100">
          {{ group.announcement }}
        </p>
      </div>

      <div>
        <p class="mb-2 text-sm font-bold text-ink-900 dark:text-white">
          Team
        </p>
        <div class="flex flex-wrap gap-2">
          <div v-for="id in [group.ownerId, ...group.admins.filter(a => a !== group!.ownerId)]" :key="`a-${id}`" class="flex items-center gap-2 rounded-full bg-ink-50 py-1 pl-1 pr-3 dark:bg-white/[.04]">
            <UiAvatar :src="users.byId(id).avatar" :name="users.byId(id).name" size="xs" />
            <span class="text-xs font-semibold">{{ users.firstName(id) }}</span>
            <Crown v-if="id === group.ownerId" class="h-3.5 w-3.5 text-zest-500" title="Owner" />
            <Shield v-else class="h-3.5 w-3.5 text-brand-500" title="Admin" />
          </div>
          <div v-for="id in group.moderators" :key="`m-${id}`" class="flex items-center gap-2 rounded-full bg-ink-50 py-1 pl-1 pr-3 dark:bg-white/[.04]">
            <UiAvatar :src="users.byId(id).avatar" :name="users.byId(id).name" size="xs" />
            <span class="text-xs font-semibold">{{ users.firstName(id) }}</span>
            <span class="text-[10px] font-bold uppercase text-emerald-600">Mod</span>
          </div>
        </div>
      </div>

      <div v-if="group.rules?.length">
        <p class="mb-2 text-sm font-bold text-ink-900 dark:text-white">
          Group rules
        </p>
        <ol class="space-y-1.5 text-sm text-ink-700 dark:text-ink-300">
          <li v-for="(r, i) in group.rules" :key="r" class="flex gap-2">
            <span class="font-bold text-brand-500">{{ i + 1 }}.</span>{{ r }}
          </li>
        </ol>
      </div>
    </div>
    <template #footer>
      <NuxtLink v-if="group" :to="`/groups/${group.id}`" class="btn btn-ghost btn-sm mr-auto" @click="emit('close')">
        <ExternalLink class="h-4 w-4" /> Full page
      </NuxtLink>
      <span v-if="group" class="hidden items-center gap-1 text-xs muted sm:flex"><Users class="h-3.5 w-3.5" /> {{ group.privacy.replace('-', ' ') }}</span>
      <JoinButton v-if="group" :group="group" size="md" />
    </template>
  </UiModal>
</template>
