<script setup lang="ts">
/**
 * Icon + wordmark. `tone` controls the wordmark colour for light/dark backgrounds:
 *  auto  – follows the app theme
 *  light – for light backgrounds (ink wordmark)
 *  dark  – for dark/gradient backgrounds (white wordmark)
 */
withDefaults(defineProps<{ size?: number, tone?: 'auto' | 'light' | 'dark', tagline?: boolean, compact?: boolean }>(), {
  size: 36,
  tone: 'auto',
  tagline: false,
  compact: false,
})
</script>

<template>
  <span class="inline-flex items-center gap-2.5">
    <GapporaMark :size="size" />
    <span v-if="!compact" class="flex flex-col leading-none">
      <span
        class="font-display font-extrabold tracking-tight"
        :class="[
          tone === 'dark' ? 'text-white' : tone === 'light' ? 'text-ink-900' : 'text-ink-900 dark:text-white',
        ]"
        :style="{ fontSize: `${size * 0.62}px` }"
      >Gapp<span class="text-gradient">ora</span></span>
      <span
        v-if="tagline"
        class="mt-1 text-[11px] font-medium tracking-wide"
        :class="tone === 'dark' ? 'text-white/70' : 'text-ink-500 dark:text-ink-400'"
      >Share the buzz. Find your people.</span>
    </span>
  </span>
</template>
