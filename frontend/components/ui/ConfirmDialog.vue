<script setup lang="ts">
import { TriangleAlert, HelpCircle } from 'lucide-vue-next'

const { state, settle } = useConfirm()
</script>

<template>
  <UiModal :open="state.open" size="sm" hide-close @close="settle(false)">
    <div class="pt-2 text-center">
      <span
        class="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl"
        :class="state.options.danger ? 'bg-coral-100 text-coral-600 dark:bg-coral-500/15' : 'bg-brand-100 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300'"
      >
        <TriangleAlert v-if="state.options.danger" class="h-6 w-6" />
        <HelpCircle v-else class="h-6 w-6" />
      </span>
      <h3 class="mt-4 font-display text-lg font-bold text-ink-900 dark:text-white">
        {{ state.options.title }}
      </h3>
      <p v-if="state.options.message" class="mt-1.5 text-sm muted">
        {{ state.options.message }}
      </p>
    </div>
    <fieldset v-if="state.options.reasons?.length" class="mt-4 space-y-1.5">
      <legend class="sr-only">
        Reason
      </legend>
      <label
        v-for="r in state.options.reasons"
        :key="r"
        class="flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 text-sm transition"
        :class="state.reason === r ? 'border-brand-400 bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-200' : 'border-ink-200 dark:border-white/10'"
      >
        <input v-model="state.reason" type="radio" :value="r" class="accent-brand-500">
        {{ r }}
      </label>
    </fieldset>
    <div class="mt-6 grid grid-cols-2 gap-2">
      <button class="btn btn-secondary" @click="settle(false)">
        {{ state.options.cancelText ?? 'Cancel' }}
      </button>
      <button class="btn" :class="state.options.danger ? 'btn-danger' : 'btn-primary'" @click="settle(true)">
        {{ state.options.confirmText ?? 'Confirm' }}
      </button>
    </div>
  </UiModal>
</template>
