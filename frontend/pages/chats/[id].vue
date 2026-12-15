<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { ArrowLeft, Search, Phone, Info, X, ChevronUp, ChevronDown, Pin, BellOff, ArrowDown, BadgeCheck } from 'lucide-vue-next'
import type { Message } from '~/types'
import { USERS } from '~/data/users'

definePageMeta({ title: 'Chats', fullHeight: true })

const route = useRoute()
const chat = useChat()
const users = useUsers()
const groups = useGroups()
const toast = useToast()
const { settings } = useSettings()

const id = computed(() => route.params.id as string)
const conversation = computed(() => chat.byId(id.value))
const meta = computed(() => (conversation.value ? chat.meta(conversation.value) : null))
const user = computed(() => USERS.find(u => u.id === conversation.value?.participantId))
const group = computed(() => groups.byId(conversation.value?.groupId))
const messages = computed(() => chat.messagesFor(id.value))
const canModerate = computed(() => !!group.value && ['owner', 'admin', 'moderator'].includes(groups.roleOf(group.value)))
const canAnnounce = computed(() => !!group.value && ['owner', 'admin'].includes(groups.roleOf(group.value)))

const scroller = ref<HTMLElement>()
const replyTo = ref<Message | null>(null)
const editing = ref<Message | null>(null)
const forwarding = ref<Message | null>(null)
/** message whose big action menu is open */
const acting = ref<Message | null>(null)
const lightbox = ref<string | null>(null)
const showInfo = ref(false)
const atBottom = ref(true)
const flash = ref<string | null>(null)

// ── scrolling
function scrollToBottom(smooth = true) {
  const el = scroller.value
  if (el) el.scrollTo({ top: el.scrollHeight, behavior: smooth ? 'smooth' : 'auto' })
}
function onScroll() {
  const el = scroller.value
  if (!el) return
  atBottom.value = el.scrollHeight - el.scrollTop - el.clientHeight < 120
}
watch(() => messages.value.length, () => {
  if (atBottom.value || messages.value[messages.value.length - 1]?.senderId === 'me') nextTick(() => scrollToBottom())
  if (conversation.value) conversation.value.unread = 0
})
const typingIds = computed(() => (settings.value.chat.typingIndicators ? chat.typing.value[id.value] ?? [] : []))
watch(typingIds, () => atBottom.value && nextTick(() => scrollToBottom()))

function jump(msgId: string) {
  const el = document.getElementById(`msg-${msgId}`)
  if (!el) return
  el.scrollIntoView({ behavior: 'smooth', block: 'center' })
  flash.value = msgId
  setTimeout(() => (flash.value = null), 1600)
}

// ── grouping into day sections + sender runs
const sections = computed(() => {
  const out: { day: string, items: { m: Message, first: boolean, last: boolean }[] }[] = []
  messages.value.forEach((m, i) => {
    const day = dayLabel(m.createdAt)
    if (!out.length || out[out.length - 1]!.day !== day) out.push({ day, items: [] })
    const prev = messages.value[i - 1]
    const next = messages.value[i + 1]
    const close = (a?: Message, b?: Message) => !!a && !!b && a.senderId === b.senderId && !a.system && !b.system && !a.announcement && !b.announcement && Math.abs(+new Date(a.createdAt) - +new Date(b.createdAt)) < 5 * 60_000 && dayLabel(a.createdAt) === dayLabel(b.createdAt)
    out[out.length - 1]!.items.push({ m, first: !close(prev, m), last: !close(m, next) })
  })
  return out
})

const pinned = computed(() => messages.value.filter(m => m.pinned && !m.deleted))
const pinnedIdx = ref(0)
const currentPinned = computed(() => pinned.value[pinnedIdx.value % Math.max(1, pinned.value.length)])
function cyclePinned() {
  if (!currentPinned.value) return
  jump(currentPinned.value.id)
  pinnedIdx.value = (pinnedIdx.value + 1) % pinned.value.length
}

// ── in-chat search
const searchOpen = ref(false)
const term = ref('')
const searchInput = ref<HTMLInputElement>()
const matches = computed(() => (term.value.trim().length < 2 ? [] : messages.value.filter(m => !m.deleted && m.text.toLowerCase().includes(term.value.toLowerCase()))))
const matchIdx = ref(0)
watch(matches, (list) => {
  matchIdx.value = list.length - 1
  if (list.length) nextTick(() => jump(list[list.length - 1]!.id))
})
function step(dir: 1 | -1) {
  if (!matches.value.length) return
  matchIdx.value = (matchIdx.value + dir + matches.value.length) % matches.value.length
  jump(matches.value[matchIdx.value]!.id)
}
function openSearch() {
  searchOpen.value = true
  nextTick(() => searchInput.value?.focus())
}
const matchIds = computed(() => new Set(matches.value.map(m => m.id)))

// ── open / close lifecycle (declared last: the immediate run touches refs above)
watch(id, (cid) => {
  chat.open(cid)
  replyTo.value = null
  editing.value = null
  searchOpen.value = false
  term.value = ''
  nextTick(() => scrollToBottom(false))
}, { immediate: true })
onBeforeUnmount(() => chat.close())

const statusLine = computed(() => {
  if (typingIds.value.length) {
    return meta.value?.isGroup ? `${users.firstName(typingIds.value[0]!)} is typing…` : 'typing…'
  }
  if (user.value) return settings.value.privacy.showLastSeen ? lastSeenLabel(user.value.lastSeen, user.value.status) : ''
  if (group.value) return `${group.value.memberCount.toLocaleString()} members · ${group.value.activeMembers.toLocaleString()} online`
  return ''
})
</script>

<template>
  <div class="flex h-full w-full">
  <div v-if="conversation && meta" class="flex h-full w-full">
    <div class="chat-bg relative flex h-full min-w-0 flex-1 flex-col">

      <!-- Header: big name, badges, and buttons that say what they do -->
      <header class="relative z-10 flex min-h-[76px] shrink-0 items-center gap-2 border-b border-ink-200/70 bg-white px-2 py-2 dark:border-white/5 dark:bg-ink-900 sm:px-4">
        <NuxtLink to="/chats" class="flex shrink-0 flex-col items-center rounded-2xl px-2 py-1 text-ink-600 hover:bg-ink-100 dark:text-ink-200 dark:hover:bg-white/5 md:hidden" aria-label="Back to chats">
          <ArrowLeft class="h-6 w-6" />
          <span class="text-[11px] font-bold">Chats</span>
        </NuxtLink>
        <button class="flex min-w-0 flex-1 items-center gap-3 rounded-2xl p-1 text-left" :aria-label="`About ${meta.title}`" @click="showInfo = !showInfo">
          <UiAvatar :src="meta.avatar" :name="meta.title" size="lg" :square="meta.isGroup" :status="settings.privacy.showOnlineStatus ? user?.status : undefined" />
          <span class="min-w-0">
            <span class="flex items-center gap-1.5">
              <span class="truncate text-lg font-bold text-ink-900 dark:text-white">{{ meta.title }}</span>
              <BadgeCheck v-if="user?.verified" class="h-5 w-5 shrink-0 text-brand-500" aria-label="Verified" />
              <BellOff v-if="conversation.muted" class="h-4 w-4 shrink-0 text-ink-400" aria-label="Muted" />
            </span>
            <span class="flex items-center gap-2">
              <span class="truncate text-sm" :class="typingIds.length || user?.status === 'online' ? 'font-semibold text-emerald-600 dark:text-emerald-400' : 'muted'">{{ statusLine }}</span>
              <UserBadges v-if="user" :user-id="user.id" :max="2" class="hidden sm:inline-flex" />
              <ActivityBadge v-if="group" :level="group.activity" size="sm" class="hidden sm:inline-flex" />
            </span>
          </span>
        </button>
        <button class="head-btn flex" aria-label="Search in this chat" @click="openSearch">
          <Search class="h-5 w-5" /><span>Search</span>
        </button>
        <button class="head-btn hidden sm:flex" aria-label="Call" @click="toast.info('Calls arrive in a later phase')">
          <Phone class="h-5 w-5" /><span>Call</span>
        </button>
        <button class="head-btn flex" :class="showInfo ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-200' : ''" aria-label="Chat details" @click="showInfo = !showInfo">
          <Info class="h-5 w-5" /><span>Details</span>
        </button>
      </header>

      <!-- Search bar -->
      <Transition name="slide-up">
        <div v-if="searchOpen" class="relative z-10 flex items-center gap-2 border-b border-ink-200/70 bg-white px-3 py-2 dark:border-white/5 dark:bg-ink-900">
          <Search class="h-4 w-4 text-ink-400" />
          <input ref="searchInput" v-model="term" class="flex-1 bg-transparent text-sm focus:outline-none" placeholder="Search messages in this chat" @keydown.enter="step(-1)" @keydown.esc="searchOpen = false; term = ''">
          <span class="text-xs tabular-nums muted">{{ matches.length ? `${matchIdx + 1}/${matches.length}` : term.length > 1 ? '0 results' : '' }}</span>
          <button class="icon-btn h-8 w-8" aria-label="Previous match" @click="step(-1)">
            <ChevronUp class="h-4 w-4" />
          </button>
          <button class="icon-btn h-8 w-8" aria-label="Next match" @click="step(1)">
            <ChevronDown class="h-4 w-4" />
          </button>
          <button class="icon-btn h-8 w-8" aria-label="Close search" @click="searchOpen = false; term = ''">
            <X class="h-4 w-4" />
          </button>
        </div>
      </Transition>

      <!-- Pinned bar -->
      <button v-if="currentPinned && !searchOpen" class="relative z-10 flex items-center gap-3 border-b border-ink-200/70 bg-white/80 px-4 py-2 text-left backdrop-blur hover:bg-white dark:border-white/5 dark:bg-ink-900/80" @click="cyclePinned">
        <span class="h-8 w-1 rounded-full bg-zest-gradient" />
        <Pin class="h-4 w-4 shrink-0 rotate-45 text-zest-500" />
        <span class="min-w-0 flex-1">
          <span class="block text-[11px] font-bold text-zest-600">Pinned message {{ pinned.length > 1 ? `· ${pinnedIdx % pinned.length + 1}/${pinned.length}` : '' }}</span>
          <span class="block truncate text-xs text-ink-700 dark:text-ink-200">{{ currentPinned.text || 'Attachment' }}</span>
        </span>
      </button>

      <!-- Messages -->
      <div ref="scroller" class="scrollbar-thin relative flex-1 overflow-y-auto px-3 py-4 sm:px-8" @scroll="onScroll">
        <div class="mx-auto max-w-3xl">
          <div class="mb-6 flex flex-col items-center pt-4 text-center">
            <UiAvatar :src="meta.avatar" :name="meta.title" size="xl" :square="meta.isGroup" />
            <p class="mt-2 text-lg font-bold">
              {{ meta.title }}
            </p>
            <p class="max-w-xs text-sm muted">
              {{ meta.isGroup ? group?.description : 'You and ' + meta.title.split(' ')[0] + ' are Gappies. Say hi 👋' }}
            </p>
          </div>
          <template v-for="s in sections" :key="s.day">
            <div class="sticky top-0 z-[5] my-3 flex justify-center">
              <span class="rounded-full bg-ink-900/80 px-4 py-1 text-sm font-bold text-white backdrop-blur dark:bg-white/15">{{ s.day }}</span>
            </div>
            <MessageBubble
              v-for="item in s.items"
              :key="item.m.id"
              :message="item.m"
              :first="item.first"
              :last="item.last"
              :is-group="meta.isGroup"
              :highlight="flash === item.m.id || matchIds.has(item.m.id)"
              @actions="(m) => (acting = m)"
              @jump="jump"
              @image="(u) => (lightbox = u)"
            />
          </template>
          <UiEmpty v-if="!messages.length" title="No messages yet" description="Break the ice — every great Goppa starts with a hello." emoji="👋" />

          <!-- typing indicator -->
          <Transition name="fade">
            <div v-if="typingIds.length" class="mb-2 flex items-end gap-2">
              <UiAvatar :src="users.byId(typingIds[0]).avatar" :name="users.byId(typingIds[0]).name" size="sm" />
              <div class="flex items-center gap-1 rounded-3xl rounded-bl-lg bg-white px-4 py-3 shadow-soft dark:bg-ink-850">
                <span v-for="i in 3" :key="i" class="h-2 w-2 animate-typing rounded-full bg-ink-400" :style="{ animationDelay: `${i * 0.15}s` }" />
              </div>
            </div>
          </Transition>
        </div>
      </div>

      <!-- scroll to bottom -->
      <Transition name="fade">
        <button v-if="!atBottom" class="absolute bottom-40 right-6 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white text-ink-600 shadow-lift hover:text-brand-600 dark:bg-ink-800 dark:text-ink-200" aria-label="Scroll to latest" @click="scrollToBottom()">
          <ArrowDown class="h-5 w-5" />
        </button>
      </Transition>

      <!-- Composer: no ads, nothing overlays it -->
      <div class="relative z-10">
        <MessageComposer
          :conversation-id="conversation.id"
          :reply-to="replyTo"
          :editing="editing"
          :can-announce="canAnnounce"
          :disabled="conversation.blocked"
          :disabled-text="conversation.blocked ? `You blocked ${meta.title}. Unblock them from the info panel to chat.` : ''"
          @cancel-reply="replyTo = null"
          @cancel-edit="editing = null"
        />
      </div>
    </div>

    <!-- Info panel: side column on xl, overlay below -->
    <Transition name="fade">
      <div v-if="showInfo" class="fixed inset-0 z-40 bg-ink-950/40 xl:hidden" @click="showInfo = false" />
    </Transition>
    <div v-if="showInfo" class="fixed inset-y-0 right-0 z-50 w-full max-w-[340px] animate-pop-in xl:static xl:z-auto xl:animate-none">
      <ChatInfoPanel :conversation="conversation" @close="showInfo = false" @jump="(mid) => { showInfo = false; jump(mid) }" />
    </div>

    <ForwardModal :message="forwarding" @close="forwarding = null" />
    <MessageActionSheet
      :message="acting"
      :can-moderate="canModerate"
      @close="acting = null"
      @reply="(m) => { editing = null; replyTo = m }"
      @edit="(m) => { replyTo = null; editing = m }"
      @forward="(m) => (forwarding = m)"
    />

    <!-- image lightbox -->
    <Transition name="fade">
      <div v-if="lightbox" class="fixed inset-0 z-[70] flex items-center justify-center bg-black/90 p-6" @click="lightbox = null">
        <img :src="lightbox" alt="" class="max-h-full max-w-full rounded-2xl">
        <button class="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white" aria-label="Close image">
          <X class="h-5 w-5" />
        </button>
      </div>
    </Transition>
  </div>

  <div v-else class="flex h-full w-full items-center justify-center">
    <UiEmpty title="Conversation not found" description="It may have been removed or you left the group." emoji="😶">
      <NuxtLink to="/chats" class="btn btn-primary btn-sm">
        Back to chats
      </NuxtLink>
    </UiEmpty>
  </div>
  </div>
</template>

<style scoped>
.head-btn {
  @apply shrink-0 flex-col items-center gap-0.5 rounded-2xl px-2.5 py-1.5 text-ink-600 transition hover:bg-ink-100 hover:text-ink-900 dark:text-ink-200 dark:hover:bg-white/5 dark:hover:text-white;
}
.head-btn span {
  @apply text-[11px] font-bold;
}
</style>
