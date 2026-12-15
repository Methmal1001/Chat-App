<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { Forward, Pin, FileText, Download, Play, Pause, Megaphone, Link2, Ban } from 'lucide-vue-next'
import type { Message } from '~/types'

/**
 * A chat message.
 * - Your messages: solid brand card on the right.
 * - Their messages: white card with a coloured strip on the left (each person has their own colour)
 *   and, in groups, their name + ranking badges on top.
 * - Time and status are written underneath in plain words ("10:42 · Seen").
 * - Tap / click (or Enter) a message to open the big action menu.
 */
const props = defineProps<{
  message: Message
  /** first message in a run from the same sender */
  first: boolean
  /** last message in a run from the same sender */
  last: boolean
  isGroup: boolean
  highlight?: boolean
}>()
const emit = defineEmits<{
  actions: [Message]
  jump: [string]
  image: [string]
}>()

const chat = useChat()
const users = useUsers()
const toast = useToast()
const { settings } = useSettings()
const mine = computed(() => props.message.senderId === 'me')
const sender = computed(() => users.byId(props.message.senderId))
const color = computed(() => senderColor(props.message.senderId))
const replyTo = computed(() => (props.message.replyToId ? chat.messages.value.find(m => m.id === props.message.replyToId) : undefined))
const status = computed(() => {
  const st = props.message.status
  if (st === 'read' && !settings.value.chat.readReceipts) return 'Delivered'
  return STATUS_WORDS[st]
})

// Simulated voice playback
const playing = ref(false)
const progress = ref(0)
let timer: ReturnType<typeof setInterval> | undefined
function togglePlay(duration: number) {
  if (playing.value) {
    playing.value = false
    clearInterval(timer)
    return
  }
  playing.value = true
  timer = setInterval(() => {
    progress.value += 100 / (duration * 10)
    if (progress.value >= 100) {
      progress.value = 0
      playing.value = false
      clearInterval(timer)
    }
  }, 100)
}
onBeforeUnmount(() => clearInterval(timer))
const bars = Array.from({ length: 28 }, (_, i) => 25 + Math.abs(Math.sin(i * 1.7)) * 75)

function open() {
  if (!props.message.deleted) emit('actions', props.message)
}
const fontSize = computed(() => ({ sm: 'text-sm', md: 'text-base', lg: 'text-lg' }[settings.value.chat.fontSize]))
</script>

<template>
  <!-- System message -->
  <div v-if="message.system" class="my-3 flex justify-center">
    <span class="rounded-full bg-ink-100 px-3 py-1 text-[11px] font-semibold text-ink-500 dark:bg-white/5 dark:text-ink-400">{{ message.text }}</span>
  </div>

  <!-- Announcement -->
  <div v-else-if="message.announcement && !message.deleted" :id="`msg-${message.id}`" class="my-4 flex justify-center px-2">
    <div class="w-full max-w-lg rounded-3xl border border-brand-200 bg-gradient-to-br from-brand-50 to-coral-50 p-4 dark:border-brand-500/20 dark:from-brand-500/10 dark:to-coral-500/5" :class="highlight ? 'ring-2 ring-zest-400' : ''">
      <div class="flex items-center gap-2 text-xs font-bold text-brand-700 dark:text-brand-200">
        <Megaphone class="h-4 w-4" /> Group announcement
        <Pin v-if="message.pinned" class="h-3.5 w-3.5 rotate-45" />
        <span class="ml-auto font-medium muted">{{ sender.name }} · {{ timeAgo(message.createdAt, true) }}</span>
      </div>
      <p class="mt-2 text-sm font-medium text-ink-800 dark:text-ink-100">
        {{ message.text }}
      </p>
      <div v-if="message.reactions.length" class="mt-2 flex gap-1">
        <button v-for="r in message.reactions" :key="r.emoji" class="rounded-full bg-white px-2 py-0.5 text-xs shadow-sm dark:bg-ink-800" @click="chat.react(message.id, r.emoji)">
          {{ r.emoji }} {{ r.userIds.length }}
        </button>
      </div>
    </div>
  </div>

  <!-- Regular message -->
  <div
    v-else
    :id="`msg-${message.id}`"
    class="flex items-start gap-2"
    :class="[mine ? 'flex-row-reverse' : '', last ? 'mb-4' : 'mb-1']"
    data-testid="message"
  >
    <!-- avatar (groups, others only) – shown at the start of each person's run -->
    <div v-if="isGroup && !mine" class="w-9 shrink-0">
      <NuxtLink v-if="first" :to="`/profile/${sender.id}`" :aria-label="`${sender.name}'s profile`">
        <UiAvatar :src="sender.avatar" :name="sender.name" size="md" />
      </NuxtLink>
    </div>

    <div class="flex max-w-[85%] flex-col sm:max-w-[70%]" :class="mine ? 'items-end' : 'items-start'">
      <div
        role="button"
        tabindex="0"
        :aria-label="`Message from ${mine ? 'you' : sender.name}. Open options`"
        class="relative cursor-pointer overflow-hidden rounded-[20px] transition focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-400/50 active:scale-[.99]"
        :class="[
          fontSize,
          mine
            ? 'bg-brand-600 text-white shadow-[0_8px_24px_-12px_rgba(90,60,240,.9)] hover:bg-brand-700'
            : 'bg-white pl-[18px] pr-4 text-ink-800 shadow-soft hover:shadow-lift dark:bg-ink-850 dark:text-ink-100',
          mine ? 'px-4 py-2.5' : 'py-2.5',
          mine && last ? 'rounded-br-md' : '',
          !mine && last ? 'rounded-bl-md' : '',
          highlight ? 'ring-4 ring-zest-400' : '',
          message.deleted ? '!bg-transparent !pl-4 !text-ink-400 !shadow-none ring-1 ring-ink-200 dark:ring-white/10' : '',
        ]"
        @click="open"
        @keydown.enter.self="open"
      >
        <!-- colour strip for received messages -->
        <span v-if="!mine && !message.deleted" class="absolute inset-y-0 left-0 w-1.5" :class="color.strip" aria-hidden="true" />

        <!-- sender name + badges (groups) -->
        <p v-if="isGroup && !mine && first && !message.deleted" class="mb-1 flex flex-wrap items-center gap-1.5 text-sm font-bold" :class="color.text">
          {{ sender.name }}
          <UserBadges :user-id="sender.id" :max="2" />
        </p>

        <!-- deleted -->
        <p v-if="message.deleted" class="flex items-center gap-1.5 italic">
          <Ban class="h-4 w-4" /> This message was deleted
        </p>
        <template v-else>
          <p v-if="message.forwarded" class="mb-1 flex items-center gap-1 text-xs font-semibold italic" :class="mine ? 'text-white/80' : 'muted'">
            <Forward class="h-3.5 w-3.5" /> Forwarded
          </p>
          <p v-if="message.pinned" class="mb-1 flex items-center gap-1 text-xs font-bold" :class="mine ? 'text-white/80' : 'text-zest-600'">
            <Pin class="h-3.5 w-3.5 rotate-45" /> Pinned
          </p>
          <!-- reply quote -->
          <button
            v-if="replyTo"
            class="mb-1.5 block w-full rounded-xl border-l-4 px-3 py-1.5 text-left text-sm"
            :class="mine ? 'border-white/70 bg-white/15' : 'border-brand-400 bg-brand-50 dark:bg-brand-500/10'"
            @click.stop="emit('jump', replyTo.id)"
          >
            <span class="block font-bold" :class="mine ? 'text-white' : 'text-brand-600 dark:text-brand-300'">Reply to {{ replyTo.senderId === 'me' ? 'you' : users.firstName(replyTo.senderId) }}</span>
            <span class="line-clamp-1" :class="mine ? 'text-white/85' : 'muted'">{{ replyTo.deleted ? 'Deleted message' : replyTo.text || 'Attachment' }}</span>
          </button>

          <!-- attachments -->
          <template v-for="(a, i) in message.attachments ?? []" :key="i">
            <button v-if="a.type === 'image'" class="mb-1.5 mt-0.5 block overflow-hidden rounded-2xl" aria-label="Open photo" @click.stop="emit('image', a.url)">
              <img :src="a.url" :alt="a.name ?? 'Photo'" class="max-h-72 w-full min-w-[200px] object-cover transition hover:scale-[1.02]" loading="lazy">
            </button>
            <div v-else-if="a.type === 'document'" class="mb-1.5 mt-0.5 flex min-w-[220px] items-center gap-3 rounded-2xl p-2.5" :class="mine ? 'bg-white/15' : 'bg-ink-50 dark:bg-white/5'">
              <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl" :class="mine ? 'bg-white/20' : 'bg-coral-100 text-coral-600 dark:bg-coral-500/15'"><FileText class="h-5 w-5" /></span>
              <span class="min-w-0 flex-1">
                <span class="block truncate text-sm font-semibold">{{ a.name }}</span>
                <span class="text-xs" :class="mine ? 'text-white/75' : 'muted'">{{ a.size }} · PDF</span>
              </span>
              <button class="flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-bold" :class="mine ? 'hover:bg-white/20' : 'hover:bg-ink-200 dark:hover:bg-white/10'" @click.stop="toast.info('Download simulated', a.name)">
                <Download class="h-4 w-4" /> Save
              </button>
            </div>
            <div v-else-if="a.type === 'voice'" class="flex min-w-[230px] items-center gap-3 py-1">
              <button
                class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
                :class="mine ? 'bg-white text-brand-600' : 'bg-brand-500 text-white'"
                :aria-label="playing ? 'Pause' : 'Play voice message'"
                @click.stop="togglePlay(a.duration ?? 10)"
              >
                <Pause v-if="playing" class="h-4 w-4" fill="currentColor" />
                <Play v-else class="ml-0.5 h-4 w-4" fill="currentColor" />
              </button>
              <span class="flex h-7 flex-1 items-center gap-[2px]">
                <span
                  v-for="(h, bi) in bars"
                  :key="bi"
                  class="w-[3px] rounded-full transition-colors"
                  :class="(bi / bars.length) * 100 <= progress ? (mine ? 'bg-white' : 'bg-brand-500') : (mine ? 'bg-white/40' : 'bg-ink-300 dark:bg-ink-600')"
                  :style="{ height: `${h}%` }"
                />
              </span>
              <span class="text-xs tabular-nums" :class="mine ? 'text-white/85' : 'muted'">{{ formatDuration(a.duration ?? 0) }}</span>
            </div>
            <a v-else-if="a.type === 'link'" href="#" class="mb-1.5 mt-0.5 flex items-center gap-2.5 rounded-2xl p-2.5" :class="mine ? 'bg-white/15' : 'bg-ink-50 dark:bg-white/5'" @click.stop.prevent="toast.info('External links are disabled in the prototype')">
              <Link2 class="h-4 w-4 shrink-0" />
              <span class="min-w-0">
                <span class="block text-sm font-semibold leading-snug">{{ a.title }}</span>
                <span class="text-xs" :class="mine ? 'text-white/75' : 'muted'">{{ a.domain }}</span>
              </span>
            </a>
          </template>

          <p v-if="message.text" class="whitespace-pre-wrap break-words leading-relaxed">
            {{ message.text }}
          </p>
        </template>
      </div>

      <!-- reactions: real buttons below the message, never covering it -->
      <div v-if="message.reactions.length && !message.deleted" class="mt-1 flex flex-wrap gap-1" :class="mine ? 'justify-end' : ''">
        <button
          v-for="r in message.reactions"
          :key="r.emoji"
          class="flex items-center gap-1 rounded-full border bg-white px-2 py-0.5 text-sm shadow-sm transition hover:scale-105 dark:bg-ink-800"
          :class="r.userIds.includes('me') ? 'border-brand-400 dark:border-brand-400/60' : 'border-ink-100 dark:border-white/10'"
          :title="r.userIds.map(id => id === 'me' ? 'You' : users.firstName(id)).join(', ')"
          :aria-label="`${r.emoji} from ${r.userIds.map(id => id === 'me' ? 'you' : users.firstName(id)).join(', ')}`"
          @click="chat.react(message.id, r.emoji)"
        >
          {{ r.emoji }}<span class="text-xs font-bold text-ink-500 dark:text-ink-300">{{ r.userIds.length }}</span>
        </button>
      </div>

      <!-- time + status in words, under the message -->
      <p v-if="last || mine" class="mt-1 px-1 text-xs font-medium text-ink-400 dark:text-ink-400" :class="!last && mine ? 'sr-only' : ''">
        <span v-if="message.edited && !message.deleted">Edited · </span>{{ formatClock(message.createdAt) }}<template v-if="mine && !message.deleted">
          · <span :class="status === 'Seen' ? 'font-bold text-emerald-600 dark:text-emerald-400' : ''" data-testid="msg-status">{{ status }}</span>
        </template>
      </p>
    </div>
  </div>
</template>
