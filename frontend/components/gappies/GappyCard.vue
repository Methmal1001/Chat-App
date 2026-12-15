<script setup lang="ts">
import { computed } from 'vue'
import { BadgeCheck, MessageCircle, UserPlus, Clock, Check, X, MoreHorizontal, UserMinus, Ban, Flag, MapPin } from 'lucide-vue-next'
import type { User } from '~/types'
import { categoryById } from '~/data/categories'

const props = defineProps<{ user: User, note?: string }>()
const gappies = useGappies()
const chat = useChat()
const confirm = useConfirm()
const rel = computed(() => gappies.relation(props.user.id))

function message() {
  navigateTo(`/chats/${chat.startDirect(props.user.id)}`)
}
async function removeConn() {
  if (await confirm.ask({ title: `Remove ${props.user.name}?`, message: 'They won\'t be notified. You can reconnect any time.', confirmText: 'Remove', danger: true }))
    gappies.remove(props.user.id)
}
async function block() {
  if (await confirm.ask({ title: `Block ${props.user.name}?`, message: 'They won\'t be able to message you, add you to groups or see your activity.', confirmText: 'Block', danger: true }))
    gappies.block(props.user.id)
}
async function report() {
  const reason = await confirm.ask({ title: `Report ${props.user.name}`, message: 'Reports are anonymous.', confirmText: 'Submit report', reasons: REPORT_REASONS, danger: true })
  if (reason) gappies.report(props.user.id, reason)
}
const menu = computed(() => [
  ...(rel.value === 'connected' ? [{ label: 'Remove Gappy', icon: UserMinus, action: removeConn }] : []),
  { label: 'Block', icon: Ban, danger: true, action: block },
  { label: 'Report', icon: Flag, danger: true, action: report },
])
</script>

<template>
  <article class="card flex flex-col p-4 transition hover:shadow-lift">
    <div class="flex items-start gap-3">
      <NuxtLink :to="`/profile/${user.id}`">
        <UiAvatar :src="user.avatar" :name="user.name" size="lg" :status="user.status" />
      </NuxtLink>
      <div class="min-w-0 flex-1">
        <NuxtLink :to="`/profile/${user.id}`" class="flex items-center gap-1 font-bold text-ink-900 hover:text-brand-600 dark:text-white">
          <span class="truncate">{{ user.name }}</span>
          <BadgeCheck v-if="user.verified" class="h-4 w-4 shrink-0 text-brand-500" />
          <UserBadges :user-id="user.id" :max="2" class="shrink-0" />
        </NuxtLink>
        <p class="truncate text-xs muted">
          @{{ user.username }} · {{ lastSeenLabel(user.lastSeen, user.status) }}
        </p>
        <p class="mt-0.5 flex items-center gap-1 text-[11px] muted">
          <MapPin class="h-3 w-3" />{{ user.location }}
        </p>
      </div>
      <UiMenu :items="menu">
        <button class="icon-btn -mr-2 -mt-1 h-8 w-8" aria-label="More options">
          <MoreHorizontal class="h-4 w-4" />
        </button>
      </UiMenu>
    </div>
    <p class="mt-3 line-clamp-2 text-xs leading-relaxed text-ink-600 dark:text-ink-300">
      {{ user.bio }}
    </p>
    <div class="mt-2 flex flex-wrap gap-1">
      <span v-for="i in user.interests.slice(0, 3)" :key="i" class="rounded-full bg-ink-100 px-2 py-0.5 text-[10px] font-semibold text-ink-600 dark:bg-white/5 dark:text-ink-300">{{ categoryById(i).emoji }} {{ categoryById(i).name }}</span>
    </div>
    <p v-if="note" class="mt-2 text-[11px] font-semibold text-brand-600 dark:text-brand-300">
      {{ note }}
    </p>
    <div class="mt-4 flex gap-2">
      <template v-if="rel === 'connected'">
        <button class="btn btn-primary btn-sm flex-1" @click="message">
          <MessageCircle class="h-3.5 w-3.5" /> Message
        </button>
      </template>
      <template v-else-if="rel === 'incoming'">
        <button class="btn btn-primary btn-sm flex-1" @click="gappies.accept(user.id)">
          <Check class="h-3.5 w-3.5" /> Accept
        </button>
        <button class="btn btn-secondary btn-sm flex-1" @click="gappies.reject(user.id)">
          <X class="h-3.5 w-3.5" /> Decline
        </button>
      </template>
      <button v-else-if="rel === 'sent'" class="btn btn-outline btn-sm flex-1" @click="gappies.cancelRequest(user.id)">
        <Clock class="h-3.5 w-3.5" /> Pending · Cancel
      </button>
      <button v-else-if="rel === 'blocked'" class="btn btn-outline btn-sm flex-1" @click="gappies.unblock(user.id)">
        Unblock
      </button>
      <button v-else class="btn btn-solid btn-sm flex-1" @click="gappies.sendRequest(user.id)">
        <UserPlus class="h-3.5 w-3.5" /> Add Gappy
      </button>
    </div>
  </article>
</template>
