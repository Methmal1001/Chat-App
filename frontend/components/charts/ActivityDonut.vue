<script setup lang="ts">
import { computed, ref } from 'vue'
import type { ActivityLevel } from '~/types'
import { ACTIVITY_META } from '~/utils/activity'

/**
 * Tooping / Miding / Looding split. Colours follow the entity (validated palette);
 * every segment is also labelled with name + value in the legend (colour is never the only cue).
 */
const props = defineProps<{ counts: Record<ActivityLevel, number> }>()
const { isDark } = useTheme()
const order: ActivityLevel[] = ['tooping', 'miding', 'looding']
const colors = computed(() => ({ tooping: '#FF5A36', miding: isDark.value ? '#DB8F00' : '#F5A000', looding: '#3B9EFF' }))
const total = computed(() => order.reduce((s, k) => s + props.counts[k], 0))
const hover = ref<ActivityLevel | null>(null)

const R = 42
const C = 2 * Math.PI * R
const GAP = 2.5
const segments = computed(() => {
  let offset = 0
  return order.map((k) => {
    const len = (props.counts[k] / (total.value || 1)) * C
    const seg = { key: k, dash: `${Math.max(0, len - GAP)} ${C}`, offset: -offset }
    offset += len
    return seg
  })
})
const pct = (k: ActivityLevel) => Math.round((props.counts[k] / (total.value || 1)) * 100)
</script>

<template>
  <div class="flex items-center gap-5">
    <div class="relative h-32 w-32 shrink-0">
      <svg viewBox="0 0 100 100" class="h-full w-full -rotate-90" role="img" :aria-label="order.map(k => `${ACTIVITY_META[k].label} ${counts[k]}`).join(', ')">
        <circle cx="50" cy="50" :r="R" fill="none" class="stroke-ink-100 dark:stroke-white/5" stroke-width="12" />
        <circle
          v-for="s in segments"
          :key="s.key"
          cx="50"
          cy="50"
          :r="R"
          fill="none"
          :stroke="colors[s.key]"
          :stroke-width="hover === s.key ? 14 : 12"
          :stroke-dasharray="s.dash"
          :stroke-dashoffset="s.offset"
          class="cursor-pointer transition-all"
          @pointerenter="hover = s.key"
          @pointerleave="hover = null"
        />
      </svg>
      <div class="absolute inset-0 flex flex-col items-center justify-center">
        <span class="font-display text-xl font-bold text-ink-900 dark:text-white">{{ hover ? `${pct(hover)}%` : total.toLocaleString() }}</span>
        <span class="text-[10px] font-semibold uppercase tracking-wider muted">{{ hover ? ACTIVITY_META[hover].label : 'groups' }}</span>
      </div>
    </div>
    <ul class="flex-1 space-y-2.5">
      <li
        v-for="k in order"
        :key="k"
        class="flex items-center gap-2.5 rounded-xl px-2 py-1 transition"
        :class="hover === k ? 'bg-ink-50 dark:bg-white/5' : ''"
        @pointerenter="hover = k"
        @pointerleave="hover = null"
      >
        <span class="h-2.5 w-2.5 shrink-0 rounded-full" :style="{ background: colors[k] }" />
        <span class="flex-1 text-sm font-semibold text-ink-800 dark:text-ink-100">{{ ACTIVITY_META[k].label }}</span>
        <span class="text-sm font-bold tabular-nums text-ink-900 dark:text-white">{{ counts[k].toLocaleString() }}</span>
        <span class="w-9 text-right text-xs tabular-nums muted">{{ pct(k) }}%</span>
      </li>
    </ul>
  </div>
</template>
