<script setup lang="ts">
import { computed, ref } from 'vue'

/** Single-series vertical bars with per-bar hover tooltip. `highlight` marks one bar (e.g. today). */
const props = withDefaults(defineProps<{
  values: number[]
  labels: string[]
  height?: number
  highlight?: number
  unit?: string
}>(), { height: 140, unit: '' })

const hover = ref<number | null>(null)
const max = computed(() => Math.max(...props.values, 1))
</script>

<template>
  <div class="relative" role="img" :aria-label="labels.map((l, i) => `${l}: ${values[i]}${unit}`).join(', ')">
    <div class="flex items-end gap-1.5" :style="{ height: `${height}px` }">
      <div
        v-for="(v, i) in values"
        :key="i"
        class="group relative flex h-full flex-1 cursor-default flex-col justify-end"
        @pointerenter="hover = i"
        @pointerleave="hover = null"
      >
        <div
          class="w-full rounded-t-[4px] transition-all duration-500"
          :class="[
            i === highlight ? 'bg-brand-gradient' : 'bg-brand-200 dark:bg-brand-500/35',
            hover === i ? 'brightness-95 dark:brightness-125' : '',
          ]"
          :style="{ height: `${Math.max(3, (v / max) * 100)}%` }"
        />
        <div
          v-if="hover === i"
          class="pointer-events-none absolute left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-lg bg-ink-900 px-2 py-1 text-[11px] font-semibold text-white shadow-lift dark:bg-white dark:text-ink-900"
          :style="{ bottom: `calc(${(v / max) * 100}% + 6px)` }"
        >
          {{ labels[i] }} · {{ v.toLocaleString() }}{{ unit }}
        </div>
      </div>
    </div>
    <div class="mt-2 flex gap-1.5">
      <span v-for="(l, i) in labels" :key="l + i" class="flex-1 text-center text-[10px] font-medium" :class="i === highlight ? 'text-brand-600 dark:text-brand-300' : 'text-ink-400'">{{ l }}</span>
    </div>
  </div>
</template>
