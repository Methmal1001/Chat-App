<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { Smile, Plus, Mic, Send, X, Image, FileText, Camera, Reply, Pencil, Trash2, Megaphone, Check } from 'lucide-vue-next'
import type { Attachment, Message } from '~/types'

const props = defineProps<{
  conversationId: string
  replyTo?: Message | null
  editing?: Message | null
  canAnnounce?: boolean
  disabled?: boolean
  disabledText?: string
}>()
const emit = defineEmits<{ cancelReply: [], cancelEdit: [], sent: [] }>()

const chat = useChat()
const users = useUsers()
const toast = useToast()
const { settings } = useSettings()
const text = ref(chat.byId(props.conversationId)?.draft ?? '')
const area = ref<HTMLTextAreaElement>()
const imageInput = ref<HTMLInputElement>()
const docInput = ref<HTMLInputElement>()
const showEmoji = ref(false)
const showAttach = ref(false)
const announce = ref(false)
const pending = ref<Attachment[]>([])

const EMOJI: Record<string, string[]> = {
  'Smileys': ['😀', '😂', '🤣', '😊', '😍', '🥰', '😎', '🤔', '😏', '😱', '😭', '😤', '🙈', '🤭', '😴', '🥳'],
  'Gestures': ['👍', '👎', '👏', '🙌', '🙏', '💪', '👀', '🤝', '✌️', '👋', '🤌'],
  'Vibes': ['❤️', '🔥', '✨', '💯', '🎉', '☕', '🍿', '🌟', '👑', '💀', '🌙', '⚡'],
}

watch(() => props.conversationId, (id, old) => {
  if (old) chat.setDraft(old, text.value)
  text.value = chat.byId(id)?.draft ?? ''
  pending.value = []
  announce.value = false
})
watch(() => props.editing, (m) => {
  if (m) {
    text.value = m.text
    nextTick(() => area.value?.focus())
  }
})
watch(() => props.replyTo, (m) => {
  if (m) nextTick(() => area.value?.focus())
})
watch(text, () => nextTick(autosize))
function autosize() {
  if (!area.value) return
  area.value.style.height = 'auto'
  area.value.style.height = `${Math.min(area.value.scrollHeight, 160)}px`
}

/** One-tap answers, so nobody has to type for the common replies */
const QUICK_REPLIES = ['👍 Okay', '😂 Haha', '❤️ Love it', '🙏 Thank you', '🚶 On my way', '📞 Call me']
function quick(t: string) {
  if (props.disabled) return
  chat.send(props.conversationId, t, { replyToId: props.replyTo?.id })
  emit('cancelReply')
  emit('sent')
}
function openVoice() {
  showAttach.value = false
  startRecording()
}
function toggleAnnounce() {
  announce.value = !announce.value
  showAttach.value = false
}

const canSend = computed(() => !!text.value.trim() || pending.value.length > 0)

function submit() {
  if (!canSend.value || props.disabled) return
  if (props.editing) {
    chat.edit(props.editing.id, text.value)
    emit('cancelEdit')
    text.value = ''
    return
  }
  if (announce.value) {
    chat.send(props.conversationId, text.value, { attachments: pending.value })
    const last = chat.lastMessage(props.conversationId)
    if (last) {
      last.announcement = true
      last.pinned = true
    }
    toast.success('Announcement posted & pinned 📣')
    announce.value = false
  }
  else {
    chat.send(props.conversationId, text.value, { replyToId: props.replyTo?.id, attachments: pending.value.length ? pending.value : undefined })
  }
  text.value = ''
  pending.value = []
  emit('cancelReply')
  emit('sent')
  nextTick(() => area.value?.focus())
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Enter' && !e.shiftKey && settings.value.chat.enterToSend) {
    e.preventDefault()
    submit()
  }
  if (e.key === 'Escape') {
    if (props.editing) {
      emit('cancelEdit')
      text.value = ''
    }
    else if (props.replyTo) emit('cancelReply')
  }
}

function insertEmoji(e: string) {
  const el = area.value
  if (!el) {
    text.value += e
    return
  }
  const s = el.selectionStart ?? text.value.length
  text.value = text.value.slice(0, s) + e + text.value.slice(el.selectionEnd ?? s)
  nextTick(() => {
    el.focus()
    el.selectionStart = el.selectionEnd = s + e.length
  })
}

function fmtSize(b: number) {
  return b > 1_048_576 ? `${(b / 1_048_576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`
}
function onImages(e: Event) {
  const files = Array.from((e.target as HTMLInputElement).files ?? [])
  for (const f of files.slice(0, 4)) pending.value.push({ type: 'image', url: URL.createObjectURL(f), name: f.name, size: fmtSize(f.size) })
  ;(e.target as HTMLInputElement).value = ''
  showAttach.value = false
}
function onDocs(e: Event) {
  const files = Array.from((e.target as HTMLInputElement).files ?? [])
  for (const f of files.slice(0, 4)) pending.value.push({ type: 'document', url: '#', name: f.name, size: fmtSize(f.size) })
  ;(e.target as HTMLInputElement).value = ''
  showAttach.value = false
}
function sampleImage() {
  pending.value.push({ type: 'image', url: `https://picsum.photos/seed/${Date.now()}/640/480`, name: 'camera.jpg' })
  showAttach.value = false
}

// ── Voice recording simulation
const recording = ref(false)
const seconds = ref(0)
let recTimer: ReturnType<typeof setInterval> | undefined
function startRecording() {
  recording.value = true
  seconds.value = 0
  recTimer = setInterval(() => {
    seconds.value += 1
    if (seconds.value >= 120) stopRecording(true)
  }, 1000)
}
function stopRecording(send: boolean) {
  clearInterval(recTimer)
  recording.value = false
  if (send && seconds.value >= 1) chat.send(props.conversationId, '', { attachments: [{ type: 'voice', url: '#', duration: seconds.value }] })
  else if (send) toast.info('Hold on — record at least 1 second')
}
onBeforeUnmount(() => {
  clearInterval(recTimer)
  chat.setDraft(props.conversationId, text.value)
})
</script>

<template>
  <div class="border-t border-ink-200/70 bg-white px-3 pb-[max(.75rem,env(safe-area-inset-bottom))] pt-2 dark:border-white/5 dark:bg-ink-900 sm:px-4">
    <!-- disabled (blocked) -->
    <div v-if="disabled" class="py-3 text-center text-base muted">
      {{ disabledText }}
    </div>

    <template v-else>
      <!-- quick replies -->
      <div v-if="!text && !editing && !recording && !pending.length && !announce" class="no-scrollbar -mx-1 mb-2 flex gap-2 overflow-x-auto px-1" aria-label="Quick replies" data-testid="quick-replies">
        <button
          v-for="q in QUICK_REPLIES"
          :key="q"
          class="shrink-0 rounded-full border border-brand-200 bg-brand-50 px-3.5 py-1.5 text-sm font-semibold text-brand-700 transition hover:bg-brand-100 active:scale-95 dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-200 dark:hover:bg-brand-500/20"
          @click="quick(q)"
        >
          {{ q }}
        </button>
      </div>

      <!-- reply / edit context -->
      <Transition name="slide-up">
        <div v-if="replyTo || editing" class="mb-2 flex items-center gap-3 rounded-2xl bg-ink-50 px-3 py-2 dark:bg-white/5">
          <component :is="editing ? Pencil : Reply" class="h-5 w-5 shrink-0 text-brand-500" />
          <div class="min-w-0 flex-1 border-l-4 border-brand-400 pl-2.5">
            <p class="text-sm font-bold text-brand-600 dark:text-brand-300">
              {{ editing ? 'Changing your message' : `Replying to ${replyTo!.senderId === 'me' ? 'yourself' : users.firstName(replyTo!.senderId)}` }}
            </p>
            <p class="truncate text-sm muted">
              {{ (editing ?? replyTo)!.text || 'Attachment' }}
            </p>
          </div>
          <button class="btn btn-ghost btn-sm" @click="editing ? (emit('cancelEdit'), text = '') : emit('cancelReply')">
            <X class="h-4 w-4" /> Cancel
          </button>
        </div>
      </Transition>

      <!-- announcement mode -->
      <div v-if="announce" class="mb-2 flex items-center gap-2 rounded-2xl bg-brand-50 px-3 py-2 text-sm font-semibold text-brand-700 dark:bg-brand-500/10 dark:text-brand-200">
        <Megaphone class="h-4 w-4 shrink-0" /> Group announcement – it will be pinned for everyone.
        <button class="btn btn-ghost btn-sm ml-auto" @click="announce = false">
          Cancel
        </button>
      </div>

      <!-- pending attachments -->
      <div v-if="pending.length" class="no-scrollbar mb-2 flex gap-2 overflow-x-auto">
        <div v-for="(a, i) in pending" :key="i" class="relative shrink-0">
          <img v-if="a.type === 'image'" :src="a.url" alt="" class="h-16 w-16 rounded-xl object-cover">
          <div v-else class="flex h-16 w-40 items-center gap-2 rounded-xl bg-ink-100 px-2.5 dark:bg-white/5">
            <FileText class="h-5 w-5 shrink-0 text-coral-500" />
            <span class="min-w-0 text-xs"><span class="block truncate font-semibold">{{ a.name }}</span><span class="muted">{{ a.size }}</span></span>
          </div>
          <button class="absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-ink-900 text-white" aria-label="Remove attachment" @click="pending.splice(i, 1)">
            <X class="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <!-- recording bar -->
      <div v-if="recording" class="flex items-center gap-3 py-1" data-testid="recording">
        <button class="btn btn-ghost text-coral-500" @click="stopRecording(false)">
          <Trash2 class="h-5 w-5" /> Cancel
        </button>
        <span class="h-3 w-3 animate-pulse rounded-full bg-coral-500" />
        <span class="text-base font-bold tabular-nums">Recording {{ formatDuration(seconds) }}</span>
        <span class="hidden h-8 flex-1 items-center gap-[3px] overflow-hidden sm:flex">
          <span v-for="i in 40" :key="i" class="h-full w-[3px] origin-center animate-wave rounded-full bg-brand-400" :style="{ animationDelay: `${(i % 8) * 0.12}s` }" />
        </span>
        <button class="send-btn ml-auto" @click="stopRecording(true)">
          <Send class="h-5 w-5" /> Send
        </button>
      </div>

      <!-- input row -->
      <div v-else class="flex items-end gap-2">
        <div class="relative">
          <button
            class="flex h-[52px] w-[52px] flex-col items-center justify-center rounded-2xl transition"
            :class="showAttach ? 'bg-ink-900 text-white dark:bg-white dark:text-ink-900' : 'bg-ink-100 text-ink-700 hover:bg-ink-200 dark:bg-white/10 dark:text-ink-100'"
            aria-label="Add photo, file or voice"
            :aria-expanded="showAttach"
            data-testid="composer-add"
            @click="showAttach = !showAttach; showEmoji = false"
          >
            <X v-if="showAttach" class="h-5 w-5" />
            <Plus v-else class="h-6 w-6" :stroke-width="2.6" />
            <span class="text-[10px] font-bold">{{ showAttach ? 'Close' : 'Add' }}</span>
          </button>
          <Transition name="slide-up">
            <div v-if="showAttach" class="absolute bottom-full left-0 z-20 mb-2 grid w-64 grid-cols-2 gap-2 rounded-3xl border border-ink-100 bg-white p-2 shadow-lift dark:border-white/10 dark:bg-ink-850">
              <button class="attach-opt" @click="imageInput?.click()">
                <span class="bg-sky-100 text-sky-600 dark:bg-sky-500/15"><Image class="h-6 w-6" /></span> Photo
              </button>
              <button class="attach-opt" @click="sampleImage">
                <span class="bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15"><Camera class="h-6 w-6" /></span> Camera
              </button>
              <button class="attach-opt" @click="docInput?.click()">
                <span class="bg-coral-100 text-coral-600 dark:bg-coral-500/15"><FileText class="h-6 w-6" /></span> Document
              </button>
              <button class="attach-opt" data-testid="attach-voice" @click="openVoice">
                <span class="bg-brand-100 text-brand-600 dark:bg-brand-500/15"><Mic class="h-6 w-6" /></span> Voice message
              </button>
              <button v-if="canAnnounce" class="attach-opt col-span-2 !flex-row !justify-start !gap-3 !px-3" @click="toggleAnnounce">
                <span class="bg-zest-100 text-zest-600 dark:bg-zest-500/15"><Megaphone class="h-6 w-6" /></span> Announcement
              </button>
            </div>
          </Transition>
          <input ref="imageInput" type="file" accept="image/*" multiple class="hidden" @change="onImages">
          <input ref="docInput" type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip" multiple class="hidden" @change="onDocs">
        </div>

        <div class="relative flex flex-1 items-end rounded-2xl border-2 border-ink-200 bg-white transition focus-within:border-brand-400 dark:border-white/10 dark:bg-white/5">
          <textarea
            ref="area"
            v-model="text"
            rows="1"
            class="max-h-40 min-h-[48px] flex-1 resize-none bg-transparent px-4 py-3 text-base text-ink-900 placeholder:text-ink-400 focus:outline-none focus-visible:ring-0 focus-visible:ring-offset-0 dark:text-white"
            :placeholder="announce ? 'Write your announcement here…' : 'Write a message…'"
            aria-label="Message"
            @keydown="onKeydown"
          />
          <div class="relative">
            <button class="icon-btn mb-1 mr-1" aria-label="Add an emoji" @click="showEmoji = !showEmoji; showAttach = false">
              <Smile class="h-6 w-6" />
            </button>
            <Transition name="slide-up">
              <div v-if="showEmoji" class="absolute bottom-full right-0 z-20 mb-2 w-80 rounded-3xl border border-ink-100 bg-white p-3 shadow-lift dark:border-white/10 dark:bg-ink-850">
                <div v-for="(list, cat) in EMOJI" :key="cat" class="mb-2 last:mb-0">
                  <p class="mb-1 text-xs font-bold muted">
                    {{ cat }}
                  </p>
                  <div class="grid grid-cols-8 gap-0.5">
                    <button v-for="e in list" :key="e" class="flex h-9 w-9 items-center justify-center rounded-lg text-xl transition hover:scale-110 hover:bg-ink-100 dark:hover:bg-white/10" @click="insertEmoji(e)">
                      {{ e }}
                    </button>
                  </div>
                </div>
              </div>
            </Transition>
          </div>
        </div>

        <button
          class="send-btn"
          :disabled="!canSend"
          :aria-label="editing ? 'Save change' : 'Send'"
          data-testid="send"
          @click="submit"
        >
          <component :is="editing ? Check : Send" class="h-5 w-5" />
          <span class="hidden sm:inline">{{ editing ? 'Save' : 'Send' }}</span>
        </button>
      </div>
    </template>
  </div>
</template>

<style scoped>
.send-btn {
  @apply flex h-[52px] min-w-[52px] shrink-0 items-center justify-center gap-2 rounded-2xl bg-brand-600 px-4 text-base font-bold text-white shadow-glow transition hover:bg-brand-700 active:scale-95 disabled:bg-ink-200 disabled:text-ink-400 disabled:shadow-none dark:disabled:bg-white/10 dark:disabled:text-ink-500 sm:px-5;
}
.attach-opt {
  @apply flex flex-col items-center gap-1.5 rounded-2xl px-2 py-3 text-sm font-bold text-ink-800 transition hover:bg-ink-50 dark:text-ink-100 dark:hover:bg-white/5;
}
.attach-opt span {
  @apply flex h-11 w-11 items-center justify-center rounded-2xl;
}
</style>
