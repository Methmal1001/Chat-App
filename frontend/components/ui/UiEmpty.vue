<script setup lang="ts">
defineProps<{ title: string, description?: string, emoji?: string }>()
</script>

<template>
  <div class="flex flex-col items-center justify-center px-6 py-12 text-center">
    <div class="relative mb-4">
      <div class="absolute inset-0 rounded-full bg-brand-gradient opacity-20 blur-2xl" />
      <div class="relative flex h-20 w-20 items-center justify-center rounded-4xl bg-brand-gradient-soft text-4xl">
        <slot name="icon">
          {{ emoji ?? '💬' }}
        </slot>
      </div>
    </div>
    <h3 class="font-display text-lg font-bold text-ink-900 dark:text-white">
      {{ title }}
    </h3>
    <p v-if="description" class="mt-1 max-w-sm text-sm muted">
      {{ description }}
    </p>
    <div v-if="$slots.default" class="mt-5">
      <slot />
    </div>
  </div>
</template>
