<script setup lang="ts">
defineProps<{ tabs: { id: string, label: string, count?: number }[], modelValue: string, size?: 'sm' | 'md' }>()
const emit = defineEmits<{ 'update:modelValue': [string] }>()
</script>

<template>
  <div class="no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1" role="tablist">
    <button
      v-for="t in tabs"
      :key="t.id"
      role="tab"
      :aria-selected="modelValue === t.id"
      class="relative flex shrink-0 items-center gap-2 rounded-xl font-semibold transition"
      :class="[
        size === 'sm' ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-sm',
        modelValue === t.id
          ? 'bg-white text-ink-900 shadow-soft dark:bg-white/10 dark:text-white'
          : 'text-ink-500 hover:text-ink-900 dark:text-ink-400 dark:hover:text-white',
      ]"
      @click="emit('update:modelValue', t.id)"
    >
      {{ t.label }}
      <span
        v-if="t.count"
        class="rounded-full px-1.5 py-px text-[10px] font-bold"
        :class="modelValue === t.id ? 'bg-brand-500 text-white' : 'bg-ink-200 text-ink-600 dark:bg-white/10 dark:text-ink-300'"
      >{{ t.count }}</span>
    </button>
  </div>
</template>
