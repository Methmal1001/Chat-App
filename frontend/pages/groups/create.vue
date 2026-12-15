<script setup lang="ts">
import { computed, ref } from 'vue'
import { Camera, Check, Globe, Lock, Mail, Search, X, Plus, Shuffle } from 'lucide-vue-next'
import type { CategoryId, GroupPrivacy } from '~/types'
import { CATEGORIES } from '~/data/categories'

definePageMeta({ title: 'Create group' })
const groups = useGroups()
const gappies = useGappies()
const chat = useChat()

const name = ref('')
const description = ref('')
const category = ref<CategoryId | ''>('')
const privacy = ref<GroupPrivacy>('public')
const image = ref<string>('')
const members = ref<string[]>([])
const tags = ref<string[]>([])
const tagInput = ref('')
const q = ref('')
const rules = ref<string[]>(['Be kind and respectful', 'No spam or self-promotion'])
const submitted = ref(false)
const fileInput = ref<HTMLInputElement>()

const privacyOptions = [
  { id: 'public' as GroupPrivacy, icon: Globe, label: 'Public', hint: 'Anyone can find and join' },
  { id: 'private' as GroupPrivacy, icon: Lock, label: 'Private', hint: 'Visible, admins approve joins' },
  { id: 'invite-only' as GroupPrivacy, icon: Mail, label: 'Invite only', hint: 'Hidden, members invite others' },
]
const filtered = computed(() => gappies.gappies.value.filter(u => u.name.toLowerCase().includes(q.value.toLowerCase())))
const errors = computed(() => ({
  name: name.value.trim().length < 3 ? 'Name needs at least 3 characters' : '',
  description: description.value.trim().length < 10 ? 'Add a short description (10+ characters)' : '',
  category: !category.value ? 'Pick a category' : '',
}))
const valid = computed(() => !errors.value.name && !errors.value.description && !errors.value.category)

function onFile(e: Event) {
  const f = (e.target as HTMLInputElement).files?.[0]
  if (f) image.value = URL.createObjectURL(f)
}
function addTag() {
  const t = tagInput.value.trim().replace(/^#/, '').toLowerCase()
  if (t && !tags.value.includes(t) && tags.value.length < 5) tags.value.push(t)
  tagInput.value = ''
}
function toggle(id: string) {
  members.value = members.value.includes(id) ? members.value.filter(x => x !== id) : [...members.value, id]
}
function submit() {
  submitted.value = true
  if (!valid.value) return
  const g = groups.create({
    name: name.value.trim(),
    description: description.value.trim(),
    category: category.value as CategoryId,
    privacy: privacy.value,
    image: image.value,
    members: members.value,
    tags: tags.value,
    rules: rules.value.filter(Boolean),
  })
  navigateTo(`/chats/${chat.ensureGroupConversation(g.id)}`)
}
</script>

<template>
  <div class="mx-auto max-w-5xl">
    <h1 class="font-display text-3xl font-extrabold tracking-tight">
      Create a group
    </h1>
    <p class="mt-1 text-sm muted">
      Build a home for your people. You'll be the owner and first admin.
    </p>

    <div class="mt-6 grid gap-6 lg:grid-cols-[1fr,340px]">
      <form class="space-y-6" novalidate @submit.prevent="submit">
        <section class="card card-pad space-y-5">
          <div class="flex items-center gap-5">
            <button type="button" class="group relative h-24 w-24 shrink-0 overflow-hidden rounded-3xl bg-brand-gradient-soft" aria-label="Upload group image" @click="fileInput?.click()">
              <img v-if="image" :src="image" alt="" class="h-full w-full object-cover">
              <Camera v-else class="absolute inset-0 m-auto h-8 w-8 text-brand-500" />
              <span class="absolute inset-0 flex items-center justify-center bg-black/40 text-xs font-bold text-white opacity-0 transition group-hover:opacity-100">Change</span>
            </button>
            <input ref="fileInput" type="file" accept="image/*" class="hidden" @change="onFile">
            <div class="space-y-2">
              <p class="text-sm font-bold">
                Group image
              </p>
              <p class="text-xs muted">
                Square image, at least 400×400.
              </p>
              <button type="button" class="btn btn-ghost btn-sm -ml-3" @click="image = `https://picsum.photos/seed/new-${Date.now()}/400/400`">
                <Shuffle class="h-3.5 w-3.5" /> Use a random cover
              </button>
            </div>
          </div>
          <div>
            <label class="label" for="name">Group name</label>
            <input id="name" v-model="name" class="input" maxlength="40" placeholder="e.g. Galle Weekend Surfers">
            <p v-if="submitted && errors.name" class="mt-1 text-xs text-coral-500">
              {{ errors.name }}
            </p>
          </div>
          <div>
            <label class="label" for="desc">Description</label>
            <textarea id="desc" v-model="description" rows="3" maxlength="240" class="input resize-none" placeholder="What will members talk about?" />
            <p class="mt-1 flex justify-between text-xs">
              <span class="text-coral-500">{{ submitted ? errors.description : '' }}</span><span class="muted">{{ description.length }}/240</span>
            </p>
          </div>
          <div>
            <p class="label">
              Category
            </p>
            <div class="flex flex-wrap gap-2">
              <button v-for="c in CATEGORIES" :key="c.id" type="button" class="chip" :class="category === c.id ? 'chip-active' : ''" :aria-pressed="category === c.id" @click="category = c.id">
                {{ c.emoji }} {{ c.name }}
              </button>
            </div>
            <p v-if="submitted && errors.category" class="mt-1 text-xs text-coral-500">
              {{ errors.category }}
            </p>
          </div>
          <div>
            <label class="label" for="tags">Tags (up to 5)</label>
            <div class="flex flex-wrap items-center gap-2 rounded-2xl border border-ink-200 p-2 dark:border-white/10">
              <span v-for="t in tags" :key="t" class="flex items-center gap-1 rounded-full bg-ink-100 px-2.5 py-1 text-xs font-semibold dark:bg-white/10">
                #{{ t }}<button type="button" :aria-label="`Remove ${t}`" @click="tags = tags.filter(x => x !== t)"><X class="h-3 w-3" /></button>
              </span>
              <input id="tags" v-model="tagInput" class="min-w-[120px] flex-1 bg-transparent px-2 py-1 text-sm focus:outline-none" placeholder="Type and press Enter" @keydown.enter.prevent="addTag">
            </div>
          </div>
        </section>

        <section class="card card-pad">
          <p class="section-title">
            Privacy
          </p>
          <div class="mt-3 grid gap-2 sm:grid-cols-3">
            <button v-for="p in privacyOptions" :key="p.id" type="button" class="rounded-2xl border-2 p-4 text-left transition" :class="privacy === p.id ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/10' : 'border-ink-200 hover:border-ink-300 dark:border-white/10'" @click="privacy = p.id">
              <component :is="p.icon" class="h-5 w-5" :class="privacy === p.id ? 'text-brand-600' : 'text-ink-400'" />
              <p class="mt-2 text-sm font-bold">
                {{ p.label }}
              </p>
              <p class="text-xs muted">
                {{ p.hint }}
              </p>
            </button>
          </div>
        </section>

        <section class="card card-pad">
          <div class="flex items-center justify-between">
            <p class="section-title">
              Add members from your Gappies
            </p>
            <span class="text-xs font-semibold muted">{{ members.length }} selected</span>
          </div>
          <div class="relative mt-3">
            <Search class="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input v-model="q" class="input pl-11" placeholder="Search Gappies">
          </div>
          <div class="scrollbar-thin mt-3 grid max-h-72 gap-1 overflow-y-auto sm:grid-cols-2">
            <button v-for="u in filtered" :key="u.id" type="button" class="flex items-center gap-3 rounded-xl p-2 text-left transition hover:bg-ink-50 dark:hover:bg-white/5" :class="members.includes(u.id) ? 'bg-brand-50 dark:bg-brand-500/10' : ''" @click="toggle(u.id)">
              <UiAvatar :src="u.avatar" :name="u.name" size="sm" :status="u.status" />
              <span class="flex-1 truncate text-sm font-medium">{{ u.name }}</span>
              <span class="flex h-5 w-5 items-center justify-center rounded-md border-2" :class="members.includes(u.id) ? 'border-brand-500 bg-brand-500 text-white' : 'border-ink-300 dark:border-ink-600'">
                <Check v-if="members.includes(u.id)" class="h-3 w-3" />
              </span>
            </button>
          </div>
        </section>

        <section class="card card-pad">
          <p class="section-title">
            Group rules
          </p>
          <div class="mt-3 space-y-2">
            <div v-for="(r, i) in rules" :key="i" class="flex items-center gap-2">
              <span class="w-5 text-sm font-bold text-brand-500">{{ i + 1 }}.</span>
              <input v-model="rules[i]" class="input" :aria-label="`Rule ${i + 1}`">
              <button type="button" class="icon-btn" aria-label="Remove rule" @click="rules.splice(i, 1)">
                <X class="h-4 w-4" />
              </button>
            </div>
            <button v-if="rules.length < 6" type="button" class="btn btn-ghost btn-sm" @click="rules.push('')">
              <Plus class="h-4 w-4" /> Add rule
            </button>
          </div>
        </section>

        <div class="flex justify-end gap-2">
          <NuxtLink to="/groups" class="btn btn-secondary">
            Cancel
          </NuxtLink>
          <button type="submit" class="btn btn-primary btn-lg">
            Create group
          </button>
        </div>
      </form>

      <!-- live preview -->
      <aside class="lg:sticky lg:top-20 lg:self-start">
        <p class="mb-2 text-xs font-bold uppercase tracking-wider muted">
          Live preview
        </p>
        <div class="card overflow-hidden">
          <div class="h-20 bg-brand-gradient" />
          <div class="-mt-8 px-4 pb-4">
            <UiAvatar :src="image" :name="name || 'New group'" size="xl" square ring />
            <p class="mt-2 font-bold">
              {{ name || 'Your group name' }}
            </p>
            <div class="mt-1 flex flex-wrap gap-1.5">
              <CategoryChip v-if="category" :id="category" />
              <ActivityBadge level="looding" size="sm" />
            </div>
            <p class="mt-2 text-xs muted">
              {{ description || 'Your description will appear here.' }}
            </p>
            <div class="mt-3 flex items-center gap-2">
              <div class="flex -space-x-2">
                <UiAvatar v-for="id in members.slice(0, 5)" :key="id" :src="gappies.gappies.value.find(u => u.id === id)?.avatar" :name="gappies.gappies.value.find(u => u.id === id)?.name ?? ''" size="xs" ring />
              </div>
              <span class="text-xs muted">{{ members.length + 1 }} members · {{ privacy.replace('-', ' ') }}</span>
            </div>
          </div>
        </div>
        <p class="mt-3 text-xs muted">
          New groups start as <strong>Looding</strong> and level up to Miding and Tooping as conversations grow.
        </p>
      </aside>
    </div>
  </div>
</template>
