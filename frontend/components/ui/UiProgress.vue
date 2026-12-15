<script setup lang="ts">
withDefaults(defineProps<{ value: number, max?: number, tone?: 'brand' | 'zest' | 'emerald', size?: 'sm' | 'md' }>(), { max: 100, tone: 'brand', size: 'md' })
const tones = { brand: 'bg-brand-gradient', zest: 'bg-zest-gradient', emerald: 'bg-emerald-500' }
</script>

<template>
  <div
    class="w-full overflow-hidden rounded-full bg-ink-100 dark:bg-white/[.08]"
    :class="size === 'sm' ? 'h-1.5' : 'h-2.5'"
    role="progressbar"
    :aria-valuenow="value"
    :aria-valuemax="max"
  >
    <div class="h-full rounded-full transition-[width] duration-700" :class="tones[tone]" :style="{ width: `${Math.min(100, (value / max) * 100)}%` }" />
  </div>
</template>
