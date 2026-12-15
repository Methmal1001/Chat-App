<script setup lang="ts">
import { computed } from 'vue'
import { ArrowLeft, Users, Globe, Lock, Mail, Crown, Shield, Megaphone, Share2, Flag, LogOut, Calendar, MessageCircle } from 'lucide-vue-next'

definePageMeta({ title: 'Group' })
const route = useRoute()
const groups = useGroups()
const users = useUsers()
const chat = useChat()
const confirm = useConfirm()
const toast = useToast()
const group = computed(() => groups.byId(route.params.id as string))
const joined = computed(() => !!group.value && groups.isJoined(group.value.id))
const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const colors = { tooping: '#FF5A36', miding: '#F5A000', looding: '#3B9EFF' }
const privacyIcon = { 'public': Globe, 'private': Lock, 'invite-only': Mail }
const recent = computed(() => {
  if (!group.value) return []
  const conv = chat.conversations.value.find(c => c.groupId === group.value!.id)
  return conv ? chat.messagesFor(conv.id).filter(m => !m.system && !m.deleted && m.text).slice(-4) : []
})

async function leave() {
  if (!group.value) return
  if (await confirm.ask({ title: `Leave ${group.value.name}?`, confirmText: 'Leave', danger: true })) groups.leave(group.value.id)
}
async function report() {
  const r = await confirm.ask({ title: 'Report group', reasons: REPORT_REASONS, confirmText: 'Report', danger: true })
  if (r) toast.success('Group reported', 'Moderators will review it')
}
</script>

<template>
  <div class="mx-auto max-w-5xl">
    <template v-if="group">
      <button class="btn btn-ghost btn-sm mb-3 -ml-2" @click="$router.back()">
        <ArrowLeft class="h-4 w-4" /> Back
      </button>
      <section class="card overflow-hidden">
        <div class="relative h-44 sm:h-56">
          <img :src="group.cover" alt="" class="h-full w-full object-cover">
          <div class="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <div class="absolute right-4 top-4 flex gap-2">
            <ActivityBadge :level="group.activity" solid />
            <span v-if="group.sponsored" class="sponsored-label !bg-white/90">Sponsored</span>
          </div>
        </div>
        <div class="relative px-5 pb-5 sm:px-8">
          <div class="flex flex-col gap-4 sm:flex-row sm:items-end">
            <UiAvatar :src="group.image" :name="group.name" size="2xl" square ring class="-mt-12 shadow-lift" />
            <div class="min-w-0 flex-1">
              <h1 class="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
                {{ group.name }}
              </h1>
              <div class="mt-1 flex flex-wrap items-center gap-3 text-sm muted">
                <CategoryChip :id="group.category" />
                <span class="flex items-center gap-1 capitalize"><component :is="privacyIcon[group.privacy]" class="h-4 w-4" />{{ group.privacy.replace('-', ' ') }}</span>
                <span class="flex items-center gap-1"><Users class="h-4 w-4" />{{ group.memberCount.toLocaleString() }} members</span>
                <span class="flex items-center gap-1"><Calendar class="h-4 w-4" />Since {{ formatDate(group.createdAt, { month: 'short', year: 'numeric' }) }}</span>
              </div>
            </div>
            <div class="flex gap-2">
              <JoinButton :group="group" size="md" />
              <button class="icon-btn" aria-label="Share group" @click="toast.success('Invite link copied')">
                <Share2 class="h-5 w-5" />
              </button>
              <button class="icon-btn" aria-label="Report group" @click="report">
                <Flag class="h-5 w-5" />
              </button>
              <button v-if="joined && groups.roleOf(group) !== 'owner'" class="icon-btn" aria-label="Leave group" @click="leave">
                <LogOut class="h-5 w-5" />
              </button>
            </div>
          </div>
          <p class="mt-4 max-w-3xl text-ink-700 dark:text-ink-200">
            {{ group.description }}
          </p>
          <div class="mt-2 flex flex-wrap gap-2">
            <span v-for="t in group.tags" :key="t" class="text-sm font-semibold text-brand-600 dark:text-brand-300">#{{ t }}</span>
          </div>
        </div>
      </section>

      <div class="mt-6 grid gap-6 lg:grid-cols-[1fr,320px]">
        <div class="space-y-6">
          <div v-if="group.announcement" class="flex gap-3 rounded-3xl border border-brand-200 bg-brand-50 p-5 dark:border-brand-500/20 dark:bg-brand-500/10">
            <Megaphone class="h-5 w-5 shrink-0 text-brand-500" />
            <div>
              <p class="text-sm font-bold text-brand-700 dark:text-brand-200">
                Group announcement
              </p>
              <p class="mt-1 text-sm">
                {{ group.announcement }}
              </p>
            </div>
          </div>

          <section class="card card-pad">
            <div class="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 class="section-title">
                  Activity
                </h2>
                <p class="text-xs muted">
                  Messages per day · last 7 days
                </p>
              </div>
              <div class="text-right">
                <p class="font-display text-2xl font-extrabold" :class="ACTIVITY_META[group.activity].text">
                  {{ group.score }}<span class="text-sm text-ink-400">/100</span>
                </p>
                <p class="text-[11px] muted">
                  activity score
                </p>
              </div>
            </div>
            <div class="mt-4">
              <AreaChart :values="group.trend" :labels="days" :color="colors[group.activity]" :format="compactNumber" />
            </div>
            <div class="mt-4 grid grid-cols-3 gap-3 text-center">
              <div class="rounded-2xl bg-ink-50 p-3 dark:bg-white/5">
                <p class="font-bold">
                  {{ group.messagesToday.toLocaleString() }}
                </p>
                <p class="text-[11px] muted">
                  messages today
                </p>
              </div>
              <div class="rounded-2xl bg-ink-50 p-3 dark:bg-white/5">
                <p class="font-bold">
                  {{ group.activeMembers.toLocaleString() }}
                </p>
                <p class="text-[11px] muted">
                  active members
                </p>
              </div>
              <div class="rounded-2xl bg-ink-50 p-3 dark:bg-white/5">
                <p class="font-bold" :class="group.growth >= 0 ? 'text-emerald-600' : 'text-coral-500'">
                  {{ group.growth >= 0 ? '+' : '' }}{{ group.growth }}%
                </p>
                <p class="text-[11px] muted">
                  weekly growth
                </p>
              </div>
            </div>
          </section>

          <section class="card card-pad">
            <div class="flex items-center justify-between">
              <h2 class="section-title">
                Recent conversation
              </h2>
              <JoinButton v-if="joined" :group="group" />
            </div>
            <div v-if="joined && recent.length" class="mt-4 space-y-3">
              <div v-for="m in recent" :key="m.id" class="flex items-start gap-3">
                <UiAvatar :src="users.byId(m.senderId).avatar" :name="users.byId(m.senderId).name" size="sm" />
                <div class="rounded-2xl rounded-tl-md bg-ink-50 px-3 py-2 text-sm dark:bg-white/5">
                  <p class="text-xs font-bold text-brand-600 dark:text-brand-300">
                    {{ users.firstName(m.senderId) }}
                  </p>
                  {{ m.text }}
                </div>
              </div>
            </div>
            <div v-else class="mt-4 flex flex-col items-center rounded-2xl bg-ink-50 p-6 text-center dark:bg-white/5">
              <MessageCircle class="h-8 w-8 text-ink-300" />
              <p class="mt-2 text-sm font-semibold">
                {{ joined ? 'Be the first Goppa here!' : 'Join to read and send messages' }}
              </p>
            </div>
          </section>
        </div>

        <aside class="space-y-6">
          <section class="card card-pad">
            <h2 class="section-title mb-3 text-sm">
              Admins & moderators
            </h2>
            <div class="space-y-2">
              <NuxtLink v-for="id in [...new Set([group.ownerId, ...group.admins, ...group.moderators])]" :key="id" :to="`/profile/${id}`" class="flex items-center gap-3 rounded-xl p-1 hover:bg-ink-50 dark:hover:bg-white/5">
                <UiAvatar :src="users.byId(id).avatar" :name="users.byId(id).name" size="md" :status="users.byId(id).status" />
                <span class="min-w-0 flex-1">
                  <span class="block truncate text-sm font-semibold">{{ id === 'me' ? 'You' : users.byId(id).name }}</span>
                  <span class="flex items-center gap-1 text-[11px] capitalize muted">
                    <Crown v-if="id === group.ownerId" class="h-3 w-3 text-zest-500" />
                    <Shield v-else class="h-3 w-3 text-brand-500" />
                    {{ id === group.ownerId ? 'Owner' : group.admins.includes(id) ? 'Admin' : 'Moderator' }}
                  </span>
                </span>
              </NuxtLink>
            </div>
          </section>
          <section v-if="group.rules?.length" class="card card-pad">
            <h2 class="section-title mb-3 text-sm">
              Rules
            </h2>
            <ol class="space-y-2 text-sm">
              <li v-for="(r, i) in group.rules" :key="i" class="flex gap-2">
                <span class="font-bold text-brand-500">{{ i + 1 }}.</span>{{ r }}
              </li>
            </ol>
          </section>
          <!-- sponsored community announcement (side column, separated from user content) -->
          <SponsoredCard placement="community-announcement" />
        </aside>
      </div>
    </template>
    <UiEmpty v-else title="Group not found" description="It may have been removed." emoji="🏚️">
      <NuxtLink to="/discover" class="btn btn-primary btn-sm">
        Discover groups
      </NuxtLink>
    </UiEmpty>
  </div>
</template>
