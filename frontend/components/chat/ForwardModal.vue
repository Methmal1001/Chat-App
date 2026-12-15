<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Check, Search } from 'lucide-vue-next'
import type { Message } from '~/types'

const props = defineProps<{ message: Message | null }>()
const emit = defineEmits<{ close: [] }>()
const chat = useChat()
const selected = ref<string[]>([])
const q = ref('')
watch(() => props.message, () => {
  selected.value = []
  q.value = ''
})
const list = computed(() => chat.sorted.value.filter(c => !c.blocked && chat.meta(c).title.toLowerCase().includes(q.value.toLowerCase())))
function toggle(id: string) {
  selected.value = selected.value.includes(id) ? selected.value.filter(x => x !== id) : [...selected.value, id]
}
function send() {
  if (!props.message || !selected.value.length) return
  chat.forward(props.message.id, selected.value)
  emit('close')
}
</script>

<template>
  <UiModal :open="!!message" title="Forward message" @close="emit('close')">
    <div v-if="message" class="mb-4 rounded-2xl bg-ink-50 p-3 text-sm dark:bg-white/5">
      <p class="line-clamp-3">
        {{ message.text || '📎 Attachment' }}
      </p>
    </div>
    <div class="relative mb-3">
      <Search class="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
      <input v-model="q" class="input pl-11" placeholder="Search chats">
    </div>
    <div class="space-y-0.5">
      <button v-for="c in list" :key="c.id" class="flex w-full items-center gap-3 rounded-2xl p-2 text-left transition hover:bg-ink-50 dark:hover:bg-white/5" @click="toggle(c.id)">
        <UiAvatar :src="chat.meta(c).avatar" :name="chat.meta(c).title" size="md" :square="c.type === 'group'" />
        <span class="flex-1 truncate text-sm font-semibold">{{ chat.meta(c).title }}</span>
        <span class="flex h-6 w-6 items-center justify-center rounded-full border-2 transition" :class="selected.includes(c.id) ? 'border-brand-500 bg-brand-500 text-white' : 'border-ink-300 dark:border-ink-600'">
          <Check v-if="selected.includes(c.id)" class="h-3.5 w-3.5" />
        </span>
      </button>
    </div>
    <template #footer>
      <span class="mr-auto text-sm muted">{{ selected.length }} selected</span>
      <button class="btn btn-secondary" @click="emit('close')">
        Cancel
      </button>
      <button class="btn btn-primary" :disabled="!selected.length" @click="send">
        Forward
      </button>
    </template>
  </UiModal>
</template>
