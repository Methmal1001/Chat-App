<script setup lang="ts">
import { computed, ref } from 'vue'
import { Search, Plus, Archive, ArrowLeft } from 'lucide-vue-next'

definePageMeta({ title: 'Chats', fullHeight: true })

const route = useRoute()
const chat = useChat()
const q = ref('')
const tab = ref<'all' | 'unread' | 'groups' | 'direct'>('all')
const showArchived = ref(false)
const newChat = ref(false)
const hasActive = computed(() => !!route.params.id)

const archivedCount = computed(() => chat.conversations.value.filter(c => c.archived).length)
const list = computed(() => {
  const term = q.value.trim().toLowerCase()
  return chat.sorted.value.filter((c) => {
    if (c.archived !== showArchived.value) return false
    if (tab.value === 'unread' && !c.unread) return false
    if (tab.value === 'groups' && c.type !== 'group') return false
    if (tab.value === 'direct' && c.type !== 'direct') return false
    if (term) {
      const title = chat.meta(c).title.toLowerCase()
      const inMessages = chat.messagesFor(c.id).some(m => m.text.toLowerCase().includes(term))
      if (!title.includes(term) && !inMessages) return false
    }
    return true
  })
})
const tabs = computed(() => [
  { id: 'all', label: 'All chats' },
  { id: 'unread', label: 'Unread', count: chat.conversations.value.filter(c => c.unread && !c.archived).length },
  { id: 'groups', label: 'Groups' },
  { id: 'direct', label: 'People' },
])
</script>

<template>
  <div class="flex h-full">
    <!-- Conversation list -->
    <section
      class="h-full w-full flex-col border-r border-ink-200/70 bg-[#F3F1FB] dark:border-white/5 dark:bg-ink-950 md:flex md:w-[380px] md:shrink-0 xl:w-[420px]"
      :class="hasActive ? 'hidden' : 'flex'"
    >
      <div class="space-y-3 px-4 pb-3 pt-4">
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <button v-if="showArchived" class="icon-btn -ml-2" aria-label="Back to chats" @click="showArchived = false">
              <ArrowLeft class="h-6 w-6" />
            </button>
            <h2 class="font-display text-2xl font-extrabold text-ink-900 dark:text-white">
              {{ showArchived ? 'Archived chats' : 'Chats' }}
            </h2>
          </div>
          <button class="btn btn-primary h-11 px-4 text-base" data-testid="new-chat" @click="newChat = true">
            <Plus class="h-5 w-5" :stroke-width="2.6" /> New chat
          </button>
        </div>
        <div class="relative">
          <Search class="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-400" />
          <input v-model="q" type="search" class="input h-12 !rounded-2xl !border-transparent !bg-white pl-12 text-base shadow-soft dark:!bg-white/5" placeholder="Search for a name or message" aria-label="Search chats">
        </div>
        <div class="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1" role="tablist" aria-label="Show">
          <button
            v-for="t in tabs"
            :key="t.id"
            role="tab"
            :aria-selected="tab === t.id"
            class="flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold transition"
            :class="tab === t.id ? 'bg-ink-900 text-white dark:bg-white dark:text-ink-900' : 'bg-white text-ink-600 hover:bg-ink-100 dark:bg-white/5 dark:text-ink-300 dark:hover:bg-white/10'"
            @click="tab = t.id as typeof tab"
          >
            {{ t.label }}
            <span v-if="t.count" class="rounded-full bg-coral-500 px-1.5 text-xs leading-5 text-white">{{ t.count }}</span>
          </button>
        </div>
      </div>
      <div class="scrollbar-thin flex-1 space-y-2 overflow-y-auto px-3 pb-28 md:pb-4">
        <button v-if="!showArchived && archivedCount" class="flex w-full items-center gap-3 rounded-3xl px-3 py-2.5 text-base font-semibold text-ink-600 transition hover:bg-white dark:text-ink-300 dark:hover:bg-white/5" @click="showArchived = true">
          <span class="flex h-12 w-12 items-center justify-center rounded-2xl bg-white dark:bg-white/5"><Archive class="h-5 w-5" /></span>
          Archived chats
          <span class="ml-auto rounded-full bg-white px-2.5 text-sm font-bold leading-7 dark:bg-white/10">{{ archivedCount }}</span>
        </button>
        <TransitionGroup name="list">
          <ConversationItem v-for="c in list" :key="c.id" :conversation="c" :active="route.params.id === c.id" />
        </TransitionGroup>
        <UiEmpty v-if="!list.length" :title="q ? 'No matches' : 'Nothing here yet'" :description="q ? `No chats or messages match “${q}”.` : 'Start a conversation with one of your Gappies.'" :emoji="q ? '🔍' : '💬'">
          <button v-if="!q" class="btn btn-primary" @click="newChat = true">
            Start a chat
          </button>
        </UiEmpty>
      </div>
    </section>

    <!-- Conversation / empty state -->
    <section class="h-full min-w-0 flex-1" :class="hasActive ? 'flex' : 'hidden md:flex'">
      <NuxtPage />
    </section>
    <NewChatModal :open="newChat" @close="newChat = false" />
  </div>
</template>
