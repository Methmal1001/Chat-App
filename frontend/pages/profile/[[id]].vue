<script setup lang="ts">
import { computed, ref } from 'vue'
import { BadgeCheck, MapPin, Calendar, Pencil, MessageCircle, UserPlus, Check, Clock, Flame, Trophy, Users, MessagesSquare, Sparkles, Ban, Flag, MoreHorizontal, Camera } from 'lucide-vue-next'
import type { CategoryId } from '~/types'
import { CATEGORIES, categoryById } from '~/data/categories'

definePageMeta({ title: 'Profile' })
const route = useRoute()
const users = useUsers()
const auth = useAuth()
const gappies = useGappies()
const groups = useGroups()
const game = useGamification()
const chat = useChat()
const toast = useToast()
const confirm = useConfirm()
const { posts } = useFeed()

const id = computed(() => (route.params.id as string) || 'me')
const isMe = computed(() => id.value === 'me')
const user = computed(() => users.byId(id.value))
const rel = computed(() => gappies.relation(id.value))
const { badgesFor } = useBadges()
const rankBadges = computed(() => badgesFor(id.value))
const theirGroups = computed(() => (isMe.value ? groups.joined.value : groups.all.value.filter(g => g.members.includes(id.value) || g.ownerId === id.value)))
const theirPosts = computed(() => posts.value.filter(p => p.authorId === id.value))
const badges = computed(() => (isMe.value ? game.unlocked.value : game.achievements.value.slice(0, Math.min(6, user.value.level % 7 + 2))))
const stats = computed(() => isMe.value
  ? { gappies: gappies.gappies.value.length, groups: groups.joined.value.length, xp: game.state.value.xp, level: game.level.value.level }
  : { gappies: user.value.gappiesCount, groups: user.value.groupsCount, xp: user.value.xp, level: user.value.level })
const tab = ref<'activity' | 'groups' | 'badges'>('activity')

// edit profile
const editing = ref(false)
const form = ref({ name: '', bio: '', location: '', interests: [] as CategoryId[] })
function startEdit() {
  form.value = { name: user.value.name, bio: user.value.bio, location: user.value.location, interests: [...user.value.interests] }
  editing.value = true
}
function save() {
  auth.updateProfile({ ...form.value })
  editing.value = false
  toast.success('Profile updated')
}
const avatarInput = ref<HTMLInputElement>()
function onAvatar(e: Event) {
  const f = (e.target as HTMLInputElement).files?.[0]
  if (f) {
    auth.updateProfile({ avatar: URL.createObjectURL(f) })
    toast.success('Profile picture updated')
  }
}
async function block() {
  if (await confirm.ask({ title: `Block ${user.value.name}?`, confirmText: 'Block', danger: true })) gappies.block(id.value)
}
async function report() {
  const r = await confirm.ask({ title: `Report ${user.value.name}`, reasons: REPORT_REASONS, confirmText: 'Report', danger: true })
  if (r) gappies.report(id.value, r)
}
const menu = [
  { label: 'Block', icon: Ban, danger: true, action: block },
  { label: 'Report', icon: Flag, danger: true, action: report },
]
const activity = computed(() => [
  { label: 'Messages this week', value: isMe.value ? '214' : '168', icon: MessagesSquare },
  { label: 'Goppas started', value: isMe.value ? String(7 + theirPosts.value.length) : '12', icon: Sparkles },
  { label: 'Helpful replies', value: isMe.value ? '20' : '9', icon: Check },
  { label: 'Day streak', value: isMe.value ? String(game.state.value.streak) : '4', icon: Flame },
])
</script>

<template>
  <div class="mx-auto max-w-5xl space-y-6">
    <section class="card overflow-hidden">
      <div class="relative h-40 bg-brand-gradient sm:h-56">
        <img :src="user.cover ?? `https://picsum.photos/seed/cover-${user.id}/1200/400`" alt="" class="h-full w-full object-cover opacity-80 mix-blend-overlay">
      </div>
      <div class="px-5 pb-6 sm:px-8">
        <div class="flex flex-col gap-4 sm:flex-row sm:items-end">
          <div class="relative -mt-14 w-fit">
            <div class="rounded-full bg-brand-gradient p-1 shadow-glow">
              <UiAvatar :src="user.avatar" :name="user.name" size="2xl" ring />
            </div>
            <button v-if="isMe" class="absolute bottom-1 right-1 flex h-8 w-8 items-center justify-center rounded-full bg-white text-ink-700 shadow-lift dark:bg-ink-800 dark:text-white" aria-label="Change profile picture" @click="avatarInput?.click()">
              <Camera class="h-4 w-4" />
            </button>
            <input ref="avatarInput" type="file" accept="image/*" class="hidden" @change="onAvatar">
            <span class="absolute -right-2 top-2 rounded-full bg-zest-gradient px-2 py-0.5 text-[11px] font-extrabold text-white shadow">Lv {{ stats.level }}</span>
          </div>
          <div class="min-w-0 flex-1">
            <h1 class="flex items-center gap-1.5 font-display text-2xl font-extrabold sm:text-3xl">
              {{ user.name }} <BadgeCheck v-if="user.verified" class="h-6 w-6 text-brand-500" />
            </h1>
            <UserBadges :user-id="id" :max="3" class="mt-1" />
            <p class="text-sm muted">
              @{{ user.username }} · <span :class="user.status === 'online' ? 'font-semibold text-emerald-500' : ''">{{ lastSeenLabel(user.lastSeen, user.status) }}</span>
            </p>
          </div>
          <div class="flex gap-2">
            <template v-if="isMe">
              <button class="btn btn-outline" @click="startEdit">
                <Pencil class="h-4 w-4" /> Edit profile
              </button>
            </template>
            <template v-else>
              <button v-if="rel === 'connected'" class="btn btn-primary" @click="navigateTo(`/chats/${chat.startDirect(id)}`)">
                <MessageCircle class="h-4 w-4" /> Message
              </button>
              <button v-else-if="rel === 'incoming'" class="btn btn-primary" @click="gappies.accept(id)">
                <Check class="h-4 w-4" /> Accept request
              </button>
              <button v-else-if="rel === 'sent'" class="btn btn-outline" @click="gappies.cancelRequest(id)">
                <Clock class="h-4 w-4" /> Requested
              </button>
              <button v-else-if="rel === 'blocked'" class="btn btn-outline" @click="gappies.unblock(id)">
                Unblock
              </button>
              <button v-else class="btn btn-primary" @click="gappies.sendRequest(id)">
                <UserPlus class="h-4 w-4" /> Add Gappy
              </button>
              <UiMenu :items="menu">
                <button class="icon-btn border border-ink-200 dark:border-white/10" aria-label="More">
                  <MoreHorizontal class="h-5 w-5" />
                </button>
              </UiMenu>
            </template>
          </div>
        </div>
        <p class="mt-4 max-w-2xl text-ink-700 dark:text-ink-200">
          {{ user.bio }}
        </p>
        <div class="mt-3 flex flex-wrap gap-4 text-sm muted">
          <span class="flex items-center gap-1"><MapPin class="h-4 w-4" />{{ user.location }}</span>
          <span class="flex items-center gap-1"><Calendar class="h-4 w-4" />Joined {{ formatDate(user.joinedAt, { month: 'long', year: 'numeric' }) }}</span>
          <span v-if="!isMe && user.mutualGappies" class="flex items-center gap-1"><Users class="h-4 w-4" />{{ user.mutualGappies }} mutual Gappies</span>
        </div>
        <div class="mt-3 flex flex-wrap gap-2">
          <span v-for="i in user.interests" :key="i" class="rounded-full px-2.5 py-1 text-xs font-semibold" :class="categoryById(i).color">{{ categoryById(i).emoji }} {{ categoryById(i).name }}</span>
        </div>
        <!-- Ranking badges (promotions) – the most visible part of a profile -->
        <div class="mt-6 rounded-3xl border-2 border-zest-200 bg-gradient-to-br from-zest-50 to-coral-50 p-4 dark:border-zest-500/20 dark:from-zest-500/10 dark:to-coral-500/5" data-testid="profile-badges">
          <div class="mb-3 flex items-center justify-between gap-2">
            <p class="flex items-center gap-2 font-display text-lg font-bold">
              🏅 Ranking badges this week
            </p>
            <NuxtLink to="/rewards" class="text-sm font-bold text-brand-600 hover:underline dark:text-brand-300">
              See all rankings
            </NuxtLink>
          </div>
          <UserBadges v-if="rankBadges.length" :user-id="id" mode="full" />
          <p v-else class="text-base muted">
            {{ isMe ? 'No ranking badge yet this week. Chat, start conversations and share Goppas to climb the rankings!' : `${user.name.split(' ')[0]} hasn't reached a top 3 ranking this week yet.` }}
          </p>
        </div>
        <div class="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div class="rounded-2xl bg-ink-50 p-4 dark:bg-white/5">
            <p class="font-display text-2xl font-extrabold">
              {{ stats.gappies.toLocaleString() }}
            </p>
            <p class="text-xs muted">
              Gappies
            </p>
          </div>
          <div class="rounded-2xl bg-ink-50 p-4 dark:bg-white/5">
            <p class="font-display text-2xl font-extrabold">
              {{ stats.groups }}
            </p>
            <p class="text-xs muted">
              Groups joined
            </p>
          </div>
          <div class="rounded-2xl bg-ink-50 p-4 dark:bg-white/5">
            <p class="font-display text-2xl font-extrabold">
              {{ stats.xp.toLocaleString() }}
            </p>
            <p class="text-xs muted">
              Total XP
            </p>
          </div>
          <div class="rounded-2xl bg-ink-50 p-4 dark:bg-white/5">
            <p class="font-display text-2xl font-extrabold">
              {{ badges.length }}
            </p>
            <p class="text-xs muted">
              Achievements
            </p>
          </div>
        </div>
      </div>
    </section>

    <div class="w-fit rounded-2xl bg-ink-100 p-1 dark:bg-white/5">
      <UiTabs v-model="tab" :tabs="[{ id: 'activity', label: 'Activity' }, { id: 'groups', label: 'Groups', count: theirGroups.length }, { id: 'badges', label: 'Achievements', count: badges.length }]" size="sm" />
    </div>

    <section v-if="tab === 'activity'" class="space-y-4">
      <div class="grid grid-cols-2 gap-3 md:grid-cols-4">
        <div v-for="a in activity" :key="a.label" class="card p-4">
          <component :is="a.icon" class="h-5 w-5 text-brand-500" />
          <p class="mt-2 font-display text-xl font-extrabold">
            {{ a.value }}
          </p>
          <p class="text-xs muted">
            {{ a.label }}
          </p>
        </div>
      </div>
      <PostCard v-for="p in theirPosts" :key="p.id" :post="p" />
      <UiEmpty v-if="!theirPosts.length" title="No public Goppas yet" :description="isMe ? 'Share your first update with the world.' : `${user.name.split(' ')[0]} hasn't shared anything publicly.`" emoji="✨">
        <NuxtLink v-if="isMe" to="/goppa" class="btn btn-primary btn-sm">
          Start a Goppa
        </NuxtLink>
      </UiEmpty>
    </section>

    <section v-else-if="tab === 'groups'" class="grid gap-3 sm:grid-cols-2">
      <NuxtLink v-for="g in theirGroups" :key="g.id" :to="`/groups/${g.id}`" class="card flex items-center gap-3 p-3 transition hover:shadow-lift">
        <UiAvatar :src="g.image" :name="g.name" size="lg" square />
        <div class="min-w-0 flex-1">
          <p class="truncate font-bold">
            {{ g.name }}
          </p>
          <p class="text-xs muted">
            {{ g.memberCount.toLocaleString() }} members
          </p>
        </div>
        <ActivityBadge :level="g.activity" size="sm" />
      </NuxtLink>
      <UiEmpty v-if="!theirGroups.length" title="No groups" emoji="🏘️" class="sm:col-span-2" />
    </section>

    <section v-else class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <div v-for="a in badges" :key="a.id" class="card flex items-center gap-3 p-4">
        <BadgeIcon :icon="a.icon" :tier="a.tier" />
        <div class="min-w-0">
          <p class="truncate text-sm font-bold">
            {{ a.name }}
          </p>
          <p class="line-clamp-2 text-xs muted">
            {{ a.description }}
          </p>
        </div>
      </div>
      <NuxtLink v-if="isMe" to="/rewards" class="card flex items-center justify-center gap-2 p-4 text-sm font-bold text-brand-600 dark:text-brand-300">
        <Trophy class="h-4 w-4" /> View all rewards
      </NuxtLink>
    </section>

    <!-- Edit profile modal -->
    <UiModal :open="editing" title="Edit profile" @close="editing = false">
      <div class="space-y-4">
        <div>
          <label class="label" for="pname">Display name</label>
          <input id="pname" v-model="form.name" class="input" maxlength="40">
        </div>
        <div>
          <label class="label" for="pbio">Bio</label>
          <textarea id="pbio" v-model="form.bio" rows="3" maxlength="160" class="input resize-none" />
          <p class="mt-1 text-right text-xs muted">
            {{ form.bio.length }}/160
          </p>
        </div>
        <div>
          <label class="label" for="ploc">Location</label>
          <input id="ploc" v-model="form.location" class="input">
        </div>
        <div>
          <p class="label">
            Interests
          </p>
          <div class="flex flex-wrap gap-2">
            <button
              v-for="c in CATEGORIES"
              :key="c.id"
              class="chip"
              :class="form.interests.includes(c.id) ? 'chip-active' : ''"
              @click="form.interests = form.interests.includes(c.id) ? form.interests.filter(x => x !== c.id) : [...form.interests, c.id]"
            >
              {{ c.emoji }} {{ c.name }}
            </button>
          </div>
        </div>
      </div>
      <template #footer>
        <button class="btn btn-secondary" @click="editing = false">
          Cancel
        </button>
        <button class="btn btn-primary" :disabled="!form.name.trim()" @click="save">
          Save changes
        </button>
      </template>
    </UiModal>
  </div>
</template>
