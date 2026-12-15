<script setup lang="ts">
import type { Component } from 'vue'
import { TrendingUp, TrendingDown } from 'lucide-vue-next'

defineProps<{ label: string, value: string | number, icon: Component, change?: number, hint?: string, tone?: 'brand' | 'coral' | 'zest' | 'emerald' | 'sky' }>()
const tones = {
  brand: 'bg-brand-100 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300',
  coral: 'bg-coral-100 text-coral-600 dark:bg-coral-500/15 dark:text-coral-300',
  zest: 'bg-zest-100 text-zest-600 dark:bg-zest-500/15 dark:text-zest-300',
  emerald: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300',
  sky: 'bg-sky-100 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300',
}
</script>

<template>
  <div class="card p-4 transition hover:-translate-y-0.5 hover:shadow-lift">
    <div class="flex items-center justify-between">
      <span class="flex h-10 w-10 items-center justify-center rounded-2xl" :class="tones[tone ?? 'brand']">
        <component :is="icon" class="h-5 w-5" />
      </span>
      <span
        v-if="change !== undefined"
        class="inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-bold"
        :class="change >= 0 ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400' : 'bg-coral-50 text-coral-600 dark:bg-coral-500/10 dark:text-coral-400'"
      >
        <component :is="change >= 0 ? TrendingUp : TrendingDown" class="h-3 w-3" />
        {{ change >= 0 ? '+' : '' }}{{ change }}%
      </span>
    </div>
    <p class="mt-3 font-display text-2xl font-bold tracking-tight text-ink-900 dark:text-white">
      {{ value }}
    </p>
    <p class="text-xs font-medium muted">
      {{ label }}<span v-if="hint" class="text-ink-400"> · {{ hint }}</span>
    </p>
  </div>
</template>
