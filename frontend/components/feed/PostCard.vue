<script setup lang="ts">
import { computed } from 'vue'
import { Heart, MessageCircle, Share2, BadgeCheck, Globe, Users, UsersRound, Lock, Link2, MoreHorizontal, Flag, EyeOff } from 'lucide-vue-next'
import type { FeedPost } from '~/types'

const props = defineProps<{ post: FeedPost }>()
const users = useUsers()
const groups = useGroups()
const feed = useFeed()
const toast = useToast()
const confirm = useConfirm()
const author = computed(() => users.byId(props.post.authorId))
const group = computed(() => groups.byId(props.post.groupId))
const audienceIcon = { public: Globe, gappies: Users, close: Lock, group: UsersRound }

async function report() {
  const r = await confirm.ask({ title: 'Report post', reasons: REPORT_REASONS, confirmText: 'Report', danger: true })
  if (r) toast.success('Report submitted', 'Thanks for keeping Gappora kind')
}
const menu = [
  { label: 'Hide post', icon: EyeOff, action: () => toast.info('Post hidden') },
  { label: 'Report post', icon: Flag, danger: true, action: report },
]
function share() {
  toast.success('Link copied', 'Share it with your Gappies')
}
</script>

<template>
  <article class="card overflow-hidden">
    <div class="flex items-start gap-3 p-4 pb-3">
      <NuxtLink :to="`/profile/${author.id}`">
        <UiAvatar :src="author.avatar" :name="author.name" size="md" :status="author.status" />
      </NuxtLink>
      <div class="min-w-0 flex-1">
        <p class="flex flex-wrap items-center gap-x-1 text-sm">
          <NuxtLink :to="`/profile/${author.id}`" class="font-bold text-ink-900 hover:underline dark:text-white">
            {{ author.id === 'me' ? 'You' : author.name }}
          </NuxtLink>
          <BadgeCheck v-if="author.verified" class="h-4 w-4 text-brand-500" />
          <UserBadges :user-id="author.id" :max="1" />
          <template v-if="group">
            <span class="muted">in</span>
            <NuxtLink :to="`/groups/${group.id}`" class="font-semibold text-ink-700 hover:underline dark:text-ink-200">
              {{ group.name }}
            </NuxtLink>
          </template>
        </p>
        <p class="flex items-center gap-1.5 text-xs muted">
          <span class="rounded bg-brand-50 px-1 text-[10px] font-bold uppercase text-brand-600 dark:bg-brand-500/10 dark:text-brand-300">Goppa</span>
          {{ timeAgo(post.createdAt, true) }} ·
          <component :is="audienceIcon[post.audience]" class="h-3 w-3" />
        </p>
      </div>
      <UiMenu :items="menu">
        <button class="icon-btn -mr-2 h-8 w-8" aria-label="Post options">
          <MoreHorizontal class="h-4 w-4" />
        </button>
      </UiMenu>
    </div>
    <p class="whitespace-pre-line px-4 pb-3 text-[15px] leading-relaxed text-ink-800 dark:text-ink-100">
      {{ post.text }}
      <span v-if="post.topic" class="font-semibold text-brand-600 dark:text-brand-300"> {{ post.topic }}</span>
    </p>
    <img v-if="post.image" :src="post.image" alt="" class="max-h-[420px] w-full object-cover" loading="lazy">
    <a v-if="post.link" href="#" class="mx-4 mb-3 flex overflow-hidden rounded-2xl border border-ink-200 transition hover:bg-ink-50 dark:border-white/10 dark:hover:bg-white/5" @click.prevent="toast.info('External links disabled in prototype')">
      <img v-if="post.link.image" :src="post.link.image" alt="" class="h-24 w-28 shrink-0 object-cover">
      <span class="min-w-0 p-3">
        <span class="flex items-center gap-1 text-[11px] muted"><Link2 class="h-3 w-3" />{{ post.link.domain }}</span>
        <span class="mt-0.5 line-clamp-2 block text-sm font-bold">{{ post.link.title }}</span>
      </span>
    </a>
    <div class="flex items-center gap-1 border-t border-ink-100 px-2 py-1.5 dark:border-white/5">
      <button class="btn btn-ghost btn-sm" :class="post.liked ? '!text-coral-500' : ''" :aria-pressed="!!post.liked" @click="feed.toggleLike(post.id)">
        <Heart class="h-4 w-4" :fill="post.liked ? 'currentColor' : 'none'" /> {{ compactNumber(post.likes) }}
      </button>
      <button class="btn btn-ghost btn-sm" @click="toast.info('Comments open in Phase 2')">
        <MessageCircle class="h-4 w-4" /> {{ compactNumber(post.comments) }}
      </button>
      <button class="btn btn-ghost btn-sm" @click="share">
        <Share2 class="h-4 w-4" /> {{ compactNumber(post.shares) }}
      </button>
    </div>
  </article>
</template>
