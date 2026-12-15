<script setup lang="ts">
/**
 * Gappora symbol: a speech bubble whose inner stroke forms a "G",
 * with a spark (the "buzz") breaking out of the top-right corner.
 * variant: 'gradient' (default badge) | 'mono' (single colour, inherits currentColor)
 */
withDefaults(defineProps<{ size?: number, variant?: 'gradient' | 'mono' }>(), { size: 40, variant: 'gradient' })
const gid = `gp-${Math.random().toString(36).slice(2, 8)}`
</script>

<template>
  <svg :width="size" :height="size" viewBox="0 0 48 48" fill="none" role="img" aria-label="Gappora">
    <defs>
      <linearGradient :id="`${gid}-bg`" x1="4" y1="2" x2="46" y2="46" gradientUnits="userSpaceOnUse">
        <stop stop-color="#6C4DFF" />
        <stop offset=".55" stop-color="#B04DFF" />
        <stop offset="1" stop-color="#FF4D79" />
      </linearGradient>
      <linearGradient :id="`${gid}-g`" x1="17" y1="16" x2="31" y2="31" gradientUnits="userSpaceOnUse">
        <stop stop-color="#6C4DFF" />
        <stop offset="1" stop-color="#FF4D79" />
      </linearGradient>
    </defs>
    <template v-if="variant === 'gradient'">
      <rect width="48" height="48" rx="14" :fill="`url(#${gid}-bg)`" />
      <!-- bubble -->
      <path d="M24 10.5c8.3 0 15 5.9 15 13.4s-6.7 13.4-15 13.4c-1.8 0-3.5-.3-5.1-.8L11.6 39l2.1-5.8C10.8 30.7 9 27.5 9 23.9 9 16.4 15.7 10.5 24 10.5Z" fill="#fff" />
      <!-- G -->
      <path d="M28.6 19.3A6.6 6.6 0 1 0 30.6 24h-5.4" :stroke="`url(#${gid}-g)`" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" />
      <!-- buzz spark -->
      <circle cx="38.6" cy="9.6" r="3.2" fill="#FFB520" stroke="#fff" stroke-width="1.6" />
    </template>
    <template v-else>
      <path d="M24 6.5c10 0 18 7.2 18 16.4S34 39.3 24 39.3c-2.2 0-4.2-.3-6.1-1L8.4 42l2.6-7.1C7.4 31.9 6 27.6 6 22.9 6 13.7 14 6.5 24 6.5Z" fill="currentColor" />
      <path d="M29.6 17.9a7.9 7.9 0 1 0 2.4 5.6h-6.5" stroke="var(--gp-mono-inner, #fff)" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" />
      <circle cx="41" cy="6.5" r="3.6" fill="currentColor" />
    </template>
  </svg>
</template>
