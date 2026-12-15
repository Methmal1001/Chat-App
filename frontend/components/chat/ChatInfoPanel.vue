<script setup lang="ts">
import { computed } from 'vue'
import { X, BellOff, Bell, Archive, Ban, Flag, LogOut, Pin, Crown, Shield, MapPin, Image, FileText, Megaphone, UserPlus, Trash2, BadgeCheck } from 'lucide-vue-next'
import type { Conversation } from '~/types'

const props = defineProps<{ conversation: Conversation }>()
const emit = defineEmits<{ close: [], jump: [string] }>()
const chat = useChat()
const users = useUsers()
const groups = useGroups()
const gappies = useGappies()
const confirm = useConfirm()
const toast = useToast()

const meta = computed(() => chat.meta(props.conversation))
const user = computed(() => (props.conversation.participantId ? users.byId(props.conversation.participantId) : undefined))
const group = computed(() => groups.byId(props.conversation.groupId))
const msgs = computed(() => chat.messagesFor(props.conversation.id))
const media = computed(() => msgs.value.flatMap(m => (m.deleted ? [] : (m.attachments ?? []))).filter(a => a.type === 'image'))
const docs = computed(() => msgs.value.flatMap(m => (m.deleted ? [] : (m.attachments ?? []))).filter(a => a.type === 'document'))
const pinned = computed(() => msgs.value.filter(m => m.pinned && !m.deleted))
const mutualGroups = computed(() => (user.value ? groups.joined.value.filter(g => g.members.includes(user.value!.id)) : []))
const roleLabel = (id: string) => {
  if (!group.value) return ''
  if (group.value.ownerId === id) return 'owner'
  if (group.value.admins.includes(id)) return 'admin'
  if (group.value.moderators.includes(id)) return 'moderator'
  return ''
}

async function block() {
  if (!user.value) return
  if (await confirm.ask({ title: `Block ${user.value.name}?`, message: 'They won\'t be able to message or call you.', confirmText: 'Block', danger: true })) {
    gappies.block(user.value.id)
    chat.setBlocked(props.conversation.id, true)
  }
}
function unblock() {
  if (!user.value) return
  gappies.unblock(user.value.id)
  chat.setBlocked(props.conversation.id, false)
}
async function report() {
  const r = await confirm.ask({ title: `Report ${meta.value.title}`, message: 'Recent messages will be shared with Gappora moderators.', reasons: REPORT_REASONS, confirmText: 'Report', danger: true })
  if (r) toast.success('Report submitted', 'Thanks for helping keep Gappora safe')
}
async function leave() {
  if (!group.value) return
  if (await confirm.ask({ title: `Leave ${group.value.name}?`, message: 'You can re-join public groups any time.', confirmText: 'Leave group', danger: true })) {
    groups.leave(group.value.id)
    navigateTo('/chats')
  }
}
async function clear() {
  if (await confirm.ask({ title: 'Clear chat history?', message: 'Messages will be removed from this device.', confirmText: 'Clear', danger: true }))
    chat.clearHistory(props.conversation.id)
}
</script>

<template>
  <aside class="scrollbar-thin flex h-full w-full flex-col overflow-y-auto border-l border-ink-200/70 bg-white dark:border-white/5 dark:bg-ink-900 sm:w-[340px]">
    <div class="sticky top-0 z-10 flex items-center justify-between border-b border-ink-100 bg-white/90 px-4 py-3 backdrop-blur dark:border-white/5 dark:bg-ink-900/90">
      <p class="font-display font-bold">
        {{ meta.isGroup ? 'Group info' : 'Contact info' }}
      </p>
      <button class="icon-btn h-9 w-9" aria-label="Close info" @click="emit('close')">
        <X class="h-5 w-5" />
      </button>
    </div>

    <div class="flex flex-col items-center px-5 pt-6 text-center">
      <UiAvatar :src="meta.avatar" :name="meta.title" size="2xl" :square="meta.isGroup" :status="user?.status" />
      <p class="mt-3 flex items-center gap-1 font-display text-lg font-bold">
        {{ meta.title }}<BadgeCheck v-if="user?.verified" class="h-5 w-5 text-brand-500" />
      </p>
      <template v-if="user">
        <p class="text-sm muted">
          @{{ user.username }}
        </p>
        <UserBadges :user-id="user.id" mode="full" class="mt-3 justify-center" />
        <p class="mt-1 text-xs" :class="user.status === 'online' ? 'text-emerald-500' : 'muted'">
          {{ lastSeenLabel(user.lastSeen, user.status) }}
        </p>
        <p class="mt-3 text-sm text-ink-600 dark:text-ink-300">
          {{ user.bio }}
        </p>
        <p class="mt-2 flex items-center gap-1 text-xs muted">
          <MapPin class="h-3.5 w-3.5" />{{ user.location }}
        </p>
        <NuxtLink :to="`/profile/${user.id}`" class="btn btn-outline btn-sm mt-4">
          View profile
        </NuxtLink>
      </template>
      <template v-if="group">
        <div class="mt-2 flex flex-wrap items-center justify-center gap-2">
          <ActivityBadge :level="group.activity" size="sm" />
          <CategoryChip :id="group.category" />
        </div>
        <p class="mt-2 text-xs muted">
          {{ group.memberCount.toLocaleString() }} members · {{ group.activeMembers.toLocaleString() }} active · {{ group.privacy.replace('-', ' ') }}
        </p>
        <p class="mt-3 text-sm text-ink-600 dark:text-ink-300">
          {{ group.description }}
        </p>
        <NuxtLink :to="`/groups/${group.id}`" class="btn btn-outline btn-sm mt-4">
          Open group page
        </NuxtLink>
      </template>
    </div>

    <div class="mt-6 space-y-5 px-5 pb-8">
      <!-- announcement -->
      <div v-if="group?.announcement" class="rounded-2xl bg-brand-50 p-3.5 dark:bg-brand-500/10">
        <p class="flex items-center gap-1.5 text-xs font-bold text-brand-700 dark:text-brand-200">
          <Megaphone class="h-3.5 w-3.5" /> Announcement
        </p>
        <p class="mt-1 text-sm">
          {{ group.announcement }}
        </p>
      </div>

      <!-- sponsored community announcement — lives in the side panel, never in the message stream -->
      <SponsoredCard v-if="group" placement="community-announcement" />

      <!-- pinned -->
      <div v-if="pinned.length">
        <p class="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider muted">
          <Pin class="h-3.5 w-3.5" /> Pinned ({{ pinned.length }})
        </p>
        <button v-for="m in pinned" :key="m.id" class="mb-1.5 block w-full rounded-xl bg-ink-50 p-2.5 text-left text-xs hover:bg-ink-100 dark:bg-white/5 dark:hover:bg-white/10" @click="emit('jump', m.id)">
          <span class="font-bold">{{ users.firstName(m.senderId) }}:</span> <span class="line-clamp-2">{{ m.text || 'Attachment' }}</span>
        </button>
      </div>

      <!-- members -->
      <div v-if="group">
        <div class="mb-2 flex items-center justify-between">
          <p class="text-xs font-bold uppercase tracking-wider muted">
            Members
          </p>
          <button class="flex items-center gap-1 text-xs font-bold text-brand-600 dark:text-brand-300" @click="toast.info('Invite link copied', 'Share it with your Gappies')">
            <UserPlus class="h-3.5 w-3.5" /> Invite
          </button>
        </div>
        <div class="space-y-1">
          <NuxtLink v-for="id in group.members" :key="id" :to="`/profile/${id}`" class="flex items-center gap-3 rounded-xl p-1.5 hover:bg-ink-50 dark:hover:bg-white/5">
            <UiAvatar :src="users.byId(id).avatar" :name="users.byId(id).name" size="sm" :status="users.byId(id).status" />
            <span class="flex min-w-0 flex-1 items-center gap-1.5"><span class="truncate text-sm font-semibold">{{ id === 'me' ? 'You' : users.byId(id).name }}</span><UserBadges :user-id="id" :max="1" /></span>
            <span v-if="roleLabel(id)" class="flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase" :class="roleLabel(id) === 'owner' ? 'bg-zest-100 text-zest-600 dark:bg-zest-500/15' : roleLabel(id) === 'admin' ? 'bg-brand-100 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300' : 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15'">
              <Crown v-if="roleLabel(id) === 'owner'" class="h-3 w-3" />
              <Shield v-else class="h-3 w-3" />{{ roleLabel(id) }}
            </span>
          </NuxtLink>
          <p class="pl-1.5 pt-1 text-xs muted">
            + {{ (group.memberCount - group.members.length).toLocaleString() }} more members
          </p>
        </div>
      </div>

      <!-- mutual groups -->
      <div v-if="mutualGroups.length">
        <p class="mb-2 text-xs font-bold uppercase tracking-wider muted">
          Groups in common
        </p>
        <NuxtLink v-for="g in mutualGroups" :key="g.id" :to="`/groups/${g.id}`" class="flex items-center gap-3 rounded-xl p-1.5 hover:bg-ink-50 dark:hover:bg-white/5">
          <UiAvatar :src="g.image" :name="g.name" size="sm" square />
          <span class="truncate text-sm font-semibold">{{ g.name }}</span>
        </NuxtLink>
      </div>

      <!-- media -->
      <div>
        <p class="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider muted">
          <Image class="h-3.5 w-3.5" /> Shared media · {{ media.length }}
        </p>
        <div v-if="media.length" class="grid grid-cols-3 gap-1.5">
          <img v-for="(a, i) in media.slice(0, 6)" :key="i" :src="a.url" alt="" class="aspect-square w-full rounded-xl object-cover">
        </div>
        <p v-else class="text-xs muted">
          No photos yet
        </p>
        <div v-for="(d, i) in docs" :key="`d${i}`" class="mt-1.5 flex items-center gap-2 rounded-xl bg-ink-50 p-2 text-xs dark:bg-white/5">
          <FileText class="h-4 w-4 text-coral-500" /><span class="truncate font-semibold">{{ d.name }}</span><span class="ml-auto muted">{{ d.size }}</span>
        </div>
      </div>

      <!-- actions -->
      <div class="space-y-1 border-t border-ink-100 pt-4 dark:border-white/5">
        <button class="flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-sm font-semibold hover:bg-ink-50 dark:hover:bg-white/5" @click="chat.toggleMute(conversation.id)">
          <component :is="conversation.muted ? Bell : BellOff" class="h-4 w-4" /> {{ conversation.muted ? 'Unmute notifications' : 'Mute notifications' }}
        </button>
        <button class="flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-sm font-semibold hover:bg-ink-50 dark:hover:bg-white/5" @click="chat.toggleArchive(conversation.id)">
          <Archive class="h-4 w-4" /> {{ conversation.archived ? 'Unarchive chat' : 'Archive chat' }}
        </button>
        <button class="flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-sm font-semibold hover:bg-ink-50 dark:hover:bg-white/5" @click="clear">
          <Trash2 class="h-4 w-4" /> Clear history
        </button>
        <template v-if="user">
          <button v-if="conversation.blocked" class="flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-sm font-semibold text-coral-600 hover:bg-coral-50 dark:hover:bg-coral-500/10" @click="unblock">
            <Ban class="h-4 w-4" /> Unblock {{ user.name.split(' ')[0] }}
          </button>
          <button v-else class="flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-sm font-semibold text-coral-600 hover:bg-coral-50 dark:hover:bg-coral-500/10" @click="block">
            <Ban class="h-4 w-4" /> Block {{ user.name.split(' ')[0] }}
          </button>
        </template>
        <button class="flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-sm font-semibold text-coral-600 hover:bg-coral-50 dark:hover:bg-coral-500/10" @click="report">
          <Flag class="h-4 w-4" /> Report {{ meta.isGroup ? 'group' : 'user' }}
        </button>
        <button v-if="group" class="flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-sm font-semibold text-coral-600 hover:bg-coral-50 dark:hover:bg-coral-500/10" @click="leave">
          <LogOut class="h-4 w-4" /> Leave group
        </button>
      </div>
    </div>
  </aside>
</template>
