<script setup lang="ts">
import { computed, ref, onMounted, onBeforeUnmount } from 'vue'
import { Search, Users, UsersRound, MessageCircle, Hash } from 'lucide-vue-next'
import { USERS } from '~/data/users'
import { TRENDING_TOPICS } from '~/data/feed'

const emit = defineEmits<{ navigate: [] }>()
const q = ref('')
const focused = ref(false)
const input = ref<HTMLInputElement>()
const groups = useGroups()
const chat = useChat()

const term = computed(() => q.value.trim().toLowerCase())
const results = computed(() => {
  if (term.value.length < 2) return null
  const people = USERS.filter(u => u.name.toLowerCase().includes(term.value) || u.username.includes(term.value)).slice(0, 4)
  const grps = groups.all.value.filter(g => g.name.toLowerCase().includes(term.value) || g.tags.some(t => t.includes(term.value))).slice(0, 4)
  const msgs = chat.messages.value.filter(m => !m.deleted && !m.system && m.text.toLowerCase().includes(term.value)).slice(-3).reverse()
  const topics = TRENDING_TOPICS.filter(t => t.tag.toLowerCase().includes(term.value)).slice(0, 3)
  return { people, grps, msgs, topics, empty: !people.length && !grps.length && !msgs.length && !topics.length }
})

function onBlur() {
  setTimeout(() => { focused.value = false }, 150)
}
function go(path: string) {
  q.value = ''
  focused.value = false
  input.value?.blur()
  emit('navigate')
  navigateTo(path)
}
function onKey(e: KeyboardEvent) {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    input.value?.focus()
  }
}
onMounted(() => document.addEventListener('keydown', onKey))
onBeforeUnmount(() => document.removeEventListener('keydown', onKey))
defineExpose({ focus: () => input.value?.focus() })
</script>

<template>
  <div class="relative w-full">
    <Search class="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
    <input
      ref="input"
      v-model="q"
      type="search"
      placeholder="Search Gappies, groups, messages, #topics…"
      class="input h-11 !rounded-2xl !bg-ink-100/70 pl-11 pr-14 dark:!bg-white/5"
      aria-label="Search"
      @focus="focused = true"
      @blur="onBlur"
    >
    <kbd class="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-md border border-ink-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-ink-400 dark:border-white/10 dark:bg-white/5 md:block">Ctrl K</kbd>

    <Transition name="slide-up">
      <div v-if="focused && results" class="absolute left-0 right-0 top-full z-50 mt-2 max-h-[70vh] overflow-y-auto rounded-3xl border border-ink-200/70 bg-white p-2 shadow-lift dark:border-white/10 dark:bg-ink-850">
        <p v-if="results.empty" class="p-6 text-center text-sm muted">
          No results for “{{ q }}”
        </p>
        <template v-if="results.people.length">
          <p class="flex items-center gap-1.5 px-3 pb-1 pt-2 text-[11px] font-bold uppercase tracking-wider muted">
            <Users class="h-3.5 w-3.5" /> People
          </p>
          <button v-for="u in results.people" :key="u.id" class="flex w-full items-center gap-3 rounded-2xl px-3 py-2 text-left hover:bg-ink-50 dark:hover:bg-white/5" @mousedown.prevent="go(`/profile/${u.id}`)">
            <UiAvatar :src="u.avatar" :name="u.name" size="sm" :status="u.status" />
            <span class="min-w-0"><span class="flex items-center gap-1.5"><span class="truncate text-sm font-semibold">{{ u.name }}</span><UserBadges :user-id="u.id" :max="1" /></span><span class="block text-xs muted">@{{ u.username }}</span></span>
          </button>
        </template>
        <template v-if="results.grps.length">
          <p class="flex items-center gap-1.5 px-3 pb-1 pt-3 text-[11px] font-bold uppercase tracking-wider muted">
            <UsersRound class="h-3.5 w-3.5" /> Groups
          </p>
          <button v-for="g in results.grps" :key="g.id" class="flex w-full items-center gap-3 rounded-2xl px-3 py-2 text-left hover:bg-ink-50 dark:hover:bg-white/5" @mousedown.prevent="go(`/groups/${g.id}`)">
            <UiAvatar :src="g.image" :name="g.name" size="sm" square />
            <span class="min-w-0 flex-1"><span class="block truncate text-sm font-semibold">{{ g.name }}</span><span class="block text-xs muted">{{ compactNumber(g.memberCount) }} members</span></span>
            <ActivityBadge :level="g.activity" size="sm" />
          </button>
        </template>
        <template v-if="results.msgs.length">
          <p class="flex items-center gap-1.5 px-3 pb-1 pt-3 text-[11px] font-bold uppercase tracking-wider muted">
            <MessageCircle class="h-3.5 w-3.5" /> Messages
          </p>
          <button v-for="m in results.msgs" :key="m.id" class="flex w-full flex-col rounded-2xl px-3 py-2 text-left hover:bg-ink-50 dark:hover:bg-white/5" @mousedown.prevent="go(`/chats/${m.conversationId}`)">
            <span class="text-xs font-semibold text-brand-600 dark:text-brand-300">{{ chat.byId(m.conversationId) ? chat.meta(chat.byId(m.conversationId)!).title : 'Chat' }}</span>
            <span class="line-clamp-1 text-sm">{{ m.text }}</span>
          </button>
        </template>
        <template v-if="results.topics.length">
          <p class="flex items-center gap-1.5 px-3 pb-1 pt-3 text-[11px] font-bold uppercase tracking-wider muted">
            <Hash class="h-3.5 w-3.5" /> Topics
          </p>
          <button v-for="t in results.topics" :key="t.id" class="flex w-full items-center justify-between rounded-2xl px-3 py-2 text-left hover:bg-ink-50 dark:hover:bg-white/5" @mousedown.prevent="go(`/discover?q=${encodeURIComponent(t.tag.slice(1))}`)">
            <span class="text-sm font-semibold">{{ t.tag }}</span><span class="text-xs muted">{{ compactNumber(t.posts) }} posts</span>
          </button>
        </template>
      </div>
    </Transition>
  </div>
</template>
