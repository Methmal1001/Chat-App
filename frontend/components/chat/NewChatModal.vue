<script setup lang="ts">
import { computed, ref } from 'vue'
import { Search, UsersRound } from 'lucide-vue-next'

defineProps<{ open: boolean }>()
const emit = defineEmits<{ close: [] }>()
const gappies = useGappies()
const chat = useChat()
const q = ref('')
const list = computed(() => gappies.gappies.value.filter(u => u.name.toLowerCase().includes(q.value.toLowerCase())))

function start(id: string) {
  emit('close')
  navigateTo(`/chats/${chat.startDirect(id)}`)
}
</script>

<template>
  <UiModal :open="open" title="New conversation" @close="emit('close')">
    <div class="relative">
      <Search class="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
      <input v-model="q" class="input pl-11" placeholder="Search your Gappies…" autofocus>
    </div>
    <NuxtLink to="/groups/create" class="mt-3 flex items-center gap-3 rounded-2xl p-2.5 transition hover:bg-ink-50 dark:hover:bg-white/5" @click="emit('close')">
      <span class="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-gradient text-white"><UsersRound class="h-5 w-5" /></span>
      <span class="text-sm font-bold">Create a new group</span>
    </NuxtLink>
    <p class="mb-1 mt-4 text-xs font-bold uppercase tracking-wider muted">
      Your Gappies
    </p>
    <div class="space-y-0.5">
      <button v-for="u in list" :key="u.id" class="flex w-full items-center gap-3 rounded-2xl p-2.5 text-left transition hover:bg-ink-50 dark:hover:bg-white/5" @click="start(u.id)">
        <UiAvatar :src="u.avatar" :name="u.name" size="md" :status="u.status" />
        <span class="min-w-0 flex-1">
          <span class="block truncate text-sm font-semibold">{{ u.name }}</span>
          <span class="block text-xs muted">{{ lastSeenLabel(u.lastSeen, u.status) }}</span>
        </span>
      </button>
      <p v-if="!list.length" class="py-6 text-center text-sm muted">
        No Gappies match “{{ q }}”
      </p>
    </div>
  </UiModal>
</template>
