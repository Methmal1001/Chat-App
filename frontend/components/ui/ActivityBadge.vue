<script setup lang="ts">
import { Flame, Zap, Moon } from 'lucide-vue-next'
import type { ActivityLevel } from '~/types'
import { ACTIVITY_META } from '~/utils/activity'

withDefaults(defineProps<{ level: ActivityLevel, size?: 'sm' | 'md', solid?: boolean }>(), { size: 'md', solid: false })
const icons = { flame: Flame, zap: Zap, moon: Moon }
</script>

<template>
  <span
    class="inline-flex items-center gap-1 rounded-full font-extrabold uppercase tracking-wider"
    :class="[
      size === 'sm' ? 'px-2 py-0.5 text-[9px]' : 'px-2.5 py-1 text-[10px]',
      solid ? `${ACTIVITY_META[level].dot} text-white shadow-sm` : ACTIVITY_META[level].badge,
    ]"
    :title="ACTIVITY_META[level].description"
  >
    <component :is="icons[ACTIVITY_META[level].icon]" :class="size === 'sm' ? 'h-3 w-3' : 'h-3.5 w-3.5'" :fill="level === 'tooping' ? 'currentColor' : 'none'" />
    {{ ACTIVITY_META[level].short }}
  </span>
</template>
