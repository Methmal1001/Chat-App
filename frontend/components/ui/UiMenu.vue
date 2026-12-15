<script setup lang="ts">
import { onBeforeUnmount, ref, watch, type Component } from 'vue'

export interface MenuItem {
  label: string
  icon?: Component
  danger?: boolean
  action: () => void
  divider?: boolean
}

withDefaults(defineProps<{ items: MenuItem[], align?: 'left' | 'right', up?: boolean }>(), { align: 'right', up: false })
const open = ref(false)
const root = ref<HTMLElement>()

function onDoc(e: MouseEvent) {
  if (root.value && !root.value.contains(e.target as Node)) open.value = false
}
function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') open.value = false
}
watch(open, (o) => {
  if (o) {
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
  }
  else {
    document.removeEventListener('mousedown', onDoc)
    document.removeEventListener('keydown', onKey)
  }
})
onBeforeUnmount(() => {
  document.removeEventListener('mousedown', onDoc)
  document.removeEventListener('keydown', onKey)
})
function run(item: MenuItem) {
  open.value = false
  item.action()
}
</script>

<template>
  <div ref="root" class="relative inline-flex">
    <div @click.stop="open = !open">
      <slot :open="open" />
    </div>
    <Transition name="slide-up">
      <div
        v-if="open"
        role="menu"
        class="absolute z-50 min-w-[200px] overflow-hidden rounded-2xl border border-ink-200/70 bg-white p-1.5 shadow-lift dark:border-white/10 dark:bg-ink-850"
        :class="[align === 'right' ? 'right-0' : 'left-0', up ? 'bottom-full mb-2' : 'top-full mt-2']"
      >
        <template v-for="(item, i) in items" :key="i">
          <div v-if="item.divider" class="my-1 h-px bg-ink-100 dark:bg-white/5" />
          <button
            role="menuitem"
            class="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium transition"
            :class="item.danger ? 'text-coral-600 hover:bg-coral-50 dark:text-coral-400 dark:hover:bg-coral-500/10' : 'text-ink-700 hover:bg-ink-100 dark:text-ink-200 dark:hover:bg-white/[.06]'"
            @click="run(item)"
          >
            <component :is="item.icon" v-if="item.icon" class="h-4 w-4 shrink-0 opacity-80" />
            {{ item.label }}
          </button>
        </template>
      </div>
    </Transition>
  </div>
</template>
