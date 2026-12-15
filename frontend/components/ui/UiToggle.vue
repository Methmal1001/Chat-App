<script setup lang="ts">
defineProps<{ modelValue: boolean, label?: string, hint?: string }>()
const emit = defineEmits<{ 'update:modelValue': [boolean] }>()
</script>

<template>
  <label class="flex cursor-pointer items-center justify-between gap-4 py-3">
    <span v-if="label" class="min-w-0">
      <span class="block text-sm font-semibold text-ink-800 dark:text-ink-100">{{ label }}</span>
      <span v-if="hint" class="block text-xs muted">{{ hint }}</span>
    </span>
    <button
      type="button"
      role="switch"
      :aria-checked="modelValue"
      :aria-label="label"
      class="relative h-6 w-11 shrink-0 rounded-full transition-colors"
      :class="modelValue ? 'bg-brand-500' : 'bg-ink-200 dark:bg-white/15'"
      @click="emit('update:modelValue', !modelValue)"
    >
      <span class="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform" :class="modelValue ? 'translate-x-5' : ''" />
    </button>
  </label>
</template>
