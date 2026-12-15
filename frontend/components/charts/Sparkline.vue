<script setup lang="ts">
import { computed } from 'vue'

/** Tiny trend glyph for cards – decorative, values are stated in text next to it. */
const props = withDefaults(defineProps<{ values: number[], color?: string, width?: number, height?: number }>(), {
  color: 'currentColor',
  width: 72,
  height: 24,
})
const d = computed(() => {
  const max = Math.max(...props.values)
  const min = Math.min(...props.values)
  const span = max - min || 1
  return props.values
    .map((v, i) => `${i ? 'L' : 'M'}${((i / (props.values.length - 1)) * (props.width - 4) + 2).toFixed(1)},${(props.height - 3 - ((v - min) / span) * (props.height - 6)).toFixed(1)}`)
    .join('')
})
</script>

<template>
  <svg :width="width" :height="height" :viewBox="`0 0 ${width} ${height}`" aria-hidden="true">
    <path :d="d" fill="none" :stroke="color" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
  </svg>
</template>
