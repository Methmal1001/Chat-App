<script setup lang="ts">
import { computed } from 'vue'
import { Reply, Forward, Pencil, Trash2, Pin, PinOff, Copy, Flag } from 'lucide-vue-next'
import type { Message } from '~/types'

/**
 * Opens when you tap a message. Big emoji buttons for a quick reaction,
 * and big labelled buttons for everything else – no tiny hover icons.
 */
const props = defineProps<{ message: Message | null, canModerate?: boolean }>()
const emit = defineEmits<{ close: [], reply: [Message], forward: [Message], edit: [Message] }>()

const REACTIONS = ['👍', '❤️', '😂', '😮', '😢', '🙏']
const chat = useChat()
const users = useUsers()
const toast = useToast()
const confirm = useConfirm()

const mine = computed(() => props.message?.senderId === 'me')
const myReaction = computed(() => props.message?.reactions.find(r => r.userIds.includes('me'))?.emoji)

function done() {
  emit('close')
}
function react(e: string) {
  if (!props.message) return
  chat.react(props.message.id, e)
  done()
}
function copy() {
  navigator.clipboard?.writeText(props.message?.text ?? '').catch(() => {})
  toast.success('Text copied')
  done()
}
async function del() {
  const m = props.message
  done()
  if (m && await confirm.ask({ title: 'Delete message?', message: 'This message will be removed for everyone in the chat.', confirmText: 'Delete', danger: true }))
    chat.remove(m.id)
}
async function report() {
  done()
  const r = await confirm.ask({ title: 'Report message', message: 'The sender won\'t know you reported it.', reasons: REPORT_REASONS, confirmText: 'Report', danger: true })
  if (r) toast.success('Message reported', 'Our moderators will review it shortly')
}

const actions = computed(() => {
  const m = props.message
  if (!m) return []
  return [
    { label: 'Reply', icon: Reply, run: () => { emit('reply', m); done() } },
    { label: 'Forward', icon: Forward, run: () => { emit('forward', m); done() } },
    ...(m.text ? [{ label: 'Copy text', icon: Copy, run: copy }] : []),
    { label: m.pinned ? 'Unpin' : 'Pin', icon: m.pinned ? PinOff : Pin, run: () => { chat.togglePin(m.id); done() } },
    ...(mine.value && m.text ? [{ label: 'Edit', icon: Pencil, run: () => { emit('edit', m); done() } }] : []),
    ...(mine.value || props.canModerate ? [{ label: 'Delete', icon: Trash2, danger: true, run: del }] : []),
    ...(!mine.value ? [{ label: 'Report', icon: Flag, danger: true, run: report }] : []),
  ]
})
</script>

<template>
  <UiModal :open="!!message" size="sm" title="Message options" @close="done">
    <div v-if="message" class="px-6 pb-6" data-testid="message-actions">
      <!-- preview of the message -->
      <div class="mb-4 rounded-2xl bg-ink-50 px-4 py-3 dark:bg-white/5">
        <p class="text-xs font-bold text-ink-500 dark:text-ink-400">
          {{ mine ? 'You' : users.byId(message.senderId).name }} · {{ formatClock(message.createdAt) }}
        </p>
        <p class="mt-0.5 line-clamp-2 text-base text-ink-800 dark:text-ink-100">
          {{ message.text || chat.previewText(message) }}
        </p>
      </div>

      <p class="label">
        React
      </p>
      <div class="mb-5 grid grid-cols-6 gap-2">
        <button
          v-for="e in REACTIONS"
          :key="e"
          class="flex aspect-square items-center justify-center rounded-2xl text-2xl transition hover:scale-110"
          :class="myReaction === e ? 'bg-brand-100 ring-2 ring-brand-400 dark:bg-brand-500/20' : 'bg-ink-50 hover:bg-ink-100 dark:bg-white/5 dark:hover:bg-white/10'"
          :aria-label="`React with ${e}`"
          :aria-pressed="myReaction === e"
          @click="react(e)"
        >
          {{ e }}
        </button>
      </div>

      <div class="grid grid-cols-2 gap-2">
        <button
          v-for="a in actions"
          :key="a.label"
          class="flex items-center gap-3 rounded-2xl px-4 py-3.5 text-left text-base font-bold transition"
          :class="a.danger ? 'bg-coral-50 text-coral-600 hover:bg-coral-100 dark:bg-coral-500/10 dark:text-coral-300' : 'bg-ink-50 text-ink-800 hover:bg-ink-100 dark:bg-white/5 dark:text-ink-100 dark:hover:bg-white/10'"
          @click="a.run"
        >
          <component :is="a.icon" class="h-5 w-5 shrink-0" />
          {{ a.label }}
        </button>
      </div>
    </div>
  </UiModal>
</template>
