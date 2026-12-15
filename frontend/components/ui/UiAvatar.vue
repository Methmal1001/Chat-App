<script setup lang="ts">
import { computed, ref } from 'vue'
import type { PresenceStatus } from '~/types'

const props = withDefaults(defineProps<{
  src?: string
  name: string
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'
  status?: PresenceStatus
  square?: boolean
  ring?: boolean
}>(), { size: 'md', square: false, ring: false })

const failed = ref(false)
const sizes = {
  'xs': 'h-6 w-6 text-[10px]',
  'sm': 'h-8 w-8 text-xs',
  'md': 'h-10 w-10 text-sm',
  'lg': 'h-12 w-12 text-base',
  'xl': 'h-16 w-16 text-lg',
  '2xl': 'h-24 w-24 text-2xl',
}
const dotSizes = { 'xs': 'h-2 w-2', 'sm': 'h-2.5 w-2.5', 'md': 'h-3 w-3', 'lg': 'h-3.5 w-3.5', 'xl': 'h-4 w-4', '2xl': 'h-5 w-5' }
const initials = computed(() => props.name.split(' ').map(p => p[0]).slice(0, 2).join('').toUpperCase())
// Deterministic gradient for the initials fallback
const gradients = ['from-brand-500 to-coral-500', 'from-sky-500 to-brand-500', 'from-emerald-500 to-teal-500', 'from-zest-400 to-coral-500', 'from-fuchsia-500 to-brand-600']
const gradient = computed(() => gradients[[...props.name].reduce((s, c) => s + c.charCodeAt(0), 0) % gradients.length])
const statusColor = computed(() => ({ online: 'bg-emerald-500', away: 'bg-zest-400', offline: 'bg-ink-300 dark:bg-ink-600' }[props.status ?? 'offline']))
</script>

<template>
  <span class="relative inline-flex shrink-0" :class="sizes[size]">
    <img
      v-if="src && !failed"
      :src="src"
      :alt="name"
      loading="lazy"
      class="h-full w-full object-cover"
      :class="[square ? 'rounded-2xl' : 'rounded-full', ring ? 'ring-2 ring-white dark:ring-ink-900' : '']"
      @error="failed = true"
    >
    <span
      v-else
      class="flex h-full w-full items-center justify-center bg-gradient-to-br font-bold text-white"
      :class="[gradient, square ? 'rounded-2xl' : 'rounded-full', ring ? 'ring-2 ring-white dark:ring-ink-900' : '']"
      aria-hidden="true"
    >{{ initials }}</span>
    <span
      v-if="status"
      class="absolute bottom-0 right-0 rounded-full ring-2 ring-white dark:ring-ink-900"
      :class="[dotSizes[size], statusColor]"
      :title="status"
    />
  </span>
</template>
