<script setup lang="ts">
import { CheckCircle2, XCircle, Info, Sparkles, TriangleAlert, X } from 'lucide-vue-next'

const { toasts, remove } = useToast()
const icons = { success: CheckCircle2, error: XCircle, info: Info, xp: Sparkles, warning: TriangleAlert }
const tones = {
  success: 'text-emerald-500',
  error: 'text-coral-500',
  info: 'text-brand-500',
  xp: 'text-zest-500',
  warning: 'text-zest-500',
}
</script>

<template>
  <div class="pointer-events-none fixed inset-x-0 top-3 z-[80] flex flex-col items-center gap-2 px-3 sm:bottom-6 sm:left-auto sm:right-6 sm:top-auto sm:items-end" aria-live="polite">
    <TransitionGroup name="slide-up">
      <div
        v-for="t in toasts"
        :key="t.id"
        class="glass pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl p-3.5 shadow-lift"
        :class="t.type === 'xp' ? '!border-zest-300/60 dark:!border-zest-400/30' : ''"
      >
        <span v-if="t.type === 'xp'" class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-zest-gradient text-white shadow-sm">
          <Sparkles class="h-4 w-4" />
        </span>
        <component :is="icons[t.type]" v-else class="mt-0.5 h-5 w-5 shrink-0" :class="tones[t.type]" />
        <div class="min-w-0 flex-1">
          <p class="text-sm font-bold text-ink-900 dark:text-white">
            {{ t.title }}
          </p>
          <p v-if="t.description" class="mt-0.5 line-clamp-2 text-xs text-ink-500 dark:text-ink-400">
            {{ t.description }}
          </p>
        </div>
        <button class="-m-1 rounded-lg p-1 text-ink-400 hover:text-ink-700 dark:hover:text-white" aria-label="Dismiss" @click="remove(t.id)">
          <X class="h-4 w-4" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>
