<script setup lang="ts">
import { X } from 'lucide-vue-next'
import { onBeforeUnmount, watch } from 'vue'

const props = withDefaults(defineProps<{ open: boolean, title?: string, size?: 'sm' | 'md' | 'lg' | 'xl', hideClose?: boolean }>(), { size: 'md' })
const emit = defineEmits<{ close: [] }>()
const widths = { sm: 'sm:max-w-sm', md: 'sm:max-w-lg', lg: 'sm:max-w-2xl', xl: 'sm:max-w-4xl' }

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape' && props.open) emit('close')
}
watch(() => props.open, (o) => {
  if (o) document.addEventListener('keydown', onKey)
  else document.removeEventListener('keydown', onKey)
}, { immediate: true })
onBeforeUnmount(() => document.removeEventListener('keydown', onKey))
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="open" class="fixed inset-0 z-[60] bg-ink-950/50 backdrop-blur-sm" @click="emit('close')" />
    </Transition>
    <Transition name="slide-up">
      <div v-if="open" class="pointer-events-none fixed inset-0 z-[61] flex items-end justify-center sm:items-center sm:p-6">
        <div
          role="dialog"
          aria-modal="true"
          :aria-label="title"
          class="pointer-events-auto flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-4xl bg-white shadow-lift dark:bg-ink-900 sm:rounded-4xl"
          :class="widths[size]"
        >
          <div v-if="title || !hideClose" class="flex items-center justify-between gap-4 px-6 pb-2 pt-5">
            <h2 class="font-display text-lg font-bold text-ink-900 dark:text-white">
              {{ title }}
            </h2>
            <button v-if="!hideClose" class="icon-btn -mr-2 h-9 w-9" aria-label="Close" @click="emit('close')">
              <X class="h-5 w-5" />
            </button>
          </div>
          <div class="scrollbar-thin overflow-y-auto px-6 pb-6">
            <slot />
          </div>
          <div v-if="$slots.footer" class="flex items-center justify-end gap-2 border-t border-ink-100 px-6 py-4 dark:border-white/5">
            <slot name="footer" />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
