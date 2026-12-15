<script setup lang="ts">
import { Eye, Users, Activity, Globe, Lock, Mail } from 'lucide-vue-next'
import type { GroupWithActivity } from '~/composables/useGroups'
import { ACTIVITY_META } from '~/utils/activity'

defineProps<{ group: GroupWithActivity, reason?: string }>()
const emit = defineEmits<{ preview: [string] }>()
const privacyIcon = { 'public': Globe, 'private': Lock, 'invite-only': Mail }
const sparkColor = { tooping: '#FF5A36', miding: '#F5A000', looding: '#3B9EFF' }
</script>

<template>
  <article class="card group flex flex-col overflow-hidden transition duration-200 hover:-translate-y-1 hover:shadow-lift">
    <div class="relative h-24 shrink-0 cursor-pointer overflow-hidden" @click="emit('preview', group.id)">
      <img :src="group.cover" :alt="''" class="h-full w-full object-cover transition duration-500 group-hover:scale-105" loading="lazy">
      <div class="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
      <div class="absolute left-3 top-3">
        <ActivityBadge :level="group.activity" size="sm" solid />
      </div>
      <span v-if="group.sponsored" class="sponsored-label absolute right-3 top-3 !bg-white/90">Sponsored</span>
    </div>
    <div class="relative flex flex-1 flex-col px-4 pb-4">
      <div class="-mt-7 flex items-end justify-between">
        <UiAvatar :src="group.image" :name="group.name" size="xl" square ring class="shadow-soft" />
        <div class="mb-1 flex items-center gap-1 text-[11px] font-semibold muted">
          <component :is="privacyIcon[group.privacy]" class="h-3.5 w-3.5" />
          <span class="capitalize">{{ group.privacy.replace('-', ' ') }}</span>
        </div>
      </div>
      <h3 class="mt-2.5 line-clamp-1 cursor-pointer font-bold text-ink-900 hover:text-brand-600 dark:text-white dark:hover:text-brand-300" @click="emit('preview', group.id)">
        {{ group.name }}
      </h3>
      <div class="mt-1">
        <CategoryChip :id="group.category" />
      </div>
      <p class="mt-2 line-clamp-2 flex-1 text-xs leading-relaxed muted">
        {{ group.description }}
      </p>
      <p v-if="reason" class="mt-2 text-[11px] font-semibold text-brand-600 dark:text-brand-300">
        ✨ {{ reason }}
      </p>
      <div class="mt-3 grid grid-cols-3 gap-2 rounded-2xl bg-ink-50 p-2.5 text-center dark:bg-white/[.03]">
        <div>
          <p class="flex items-center justify-center gap-1 text-sm font-bold text-ink-900 dark:text-white">
            <Users class="h-3.5 w-3.5 text-ink-400" />{{ compactNumber(group.memberCount) }}
          </p>
          <p class="text-[10px] muted">
            members
          </p>
        </div>
        <div>
          <p class="flex items-center justify-center gap-1 text-sm font-bold text-ink-900 dark:text-white">
            <span class="h-1.5 w-1.5 rounded-full bg-emerald-500" />{{ compactNumber(group.activeMembers) }}
          </p>
          <p class="text-[10px] muted">
            active
          </p>
        </div>
        <div :title="`${group.messagesToday} messages today`">
          <p class="flex items-center justify-center gap-1 text-sm font-bold text-ink-900 dark:text-white">
            <Activity class="h-3.5 w-3.5" :class="ACTIVITY_META[group.activity].text" />{{ compactNumber(group.messagesToday) }}
          </p>
          <p class="text-[10px] muted">
            msgs today
          </p>
        </div>
      </div>
      <div class="mt-2 flex items-center justify-between text-[11px] muted">
        <span>7-day engagement</span>
        <Sparkline :values="group.trend" :color="sparkColor[group.activity]" :width="64" :height="18" />
        <span class="font-semibold" :class="group.growth >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-coral-500'">{{ group.growth >= 0 ? '+' : '' }}{{ group.growth }}%</span>
      </div>
      <div class="mt-3 grid grid-cols-[auto,1fr] gap-2">
        <button class="btn btn-ghost btn-sm" aria-label="Preview group" @click="emit('preview', group.id)">
          <Eye class="h-4 w-4" /> Preview
        </button>
        <JoinButton :group="group" block />
      </div>
    </div>
  </article>
</template>
