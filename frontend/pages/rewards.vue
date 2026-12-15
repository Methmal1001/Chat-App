<script setup lang="ts">
import { computed, ref } from 'vue'
import { Flame, Gift, Check, Sparkles, ShieldCheck, Hand, Heart, Compass, Lightbulb, UserPlus, ChevronDown, Trophy } from 'lucide-vue-next'
import { GROUP_COMPETITION, LOGIN_REWARDS } from '~/data/gamification'
import { BADGE_CATEGORIES, DAILY_MESSAGE_CAP, TIER_STYLE, type BadgeCategory } from '~/composables/useBadges'

definePageMeta({ title: 'Badges' })
const game = useGamification()
const badges = useBadges()
const users = useUsers()
const groups = useGroups()

const challengeIcons: Record<string, unknown> = { Hand, Heart, Compass, Sparkles, Lightbulb, UserPlus }
const MEDALS = ['🥇', '🥈', '🥉']

const selected = ref<BadgeCategory>('starter')
const cat = computed(() => BADGE_CATEGORIES.find(c => c.id === selected.value)!)
const board = computed(() => badges.boards.value[selected.value])
const top = computed(() => board.value.slice(0, 10))
const meEntry = computed(() => board.value.find(e => e.userId === 'me')!)
const myBadges = computed(() => badges.badgesFor('me'))

/** For each category: my rank and how far I am from the next place */
const standing = computed(() => BADGE_CATEGORIES.map((c) => {
  const b = badges.boards.value[c.id]
  const me = b.find(e => e.userId === 'me')!
  const target = me.rank > 3 ? b[2]! : me.rank > 1 ? b[me.rank - 2]! : null
  return { c, rank: me.rank, value: me.value, gap: target ? target.value - me.value + 1 : 0, targetRank: target?.rank ?? 1 }
}))

const challenges = computed(() => game.state.value.challenges.filter(c => c.period === 'daily'))
const showMore = ref(false)
</script>

<template>
  <div class="mx-auto max-w-5xl space-y-6">
    <!-- Intro + my badges -->
    <section class="relative overflow-hidden rounded-4xl bg-ink-900 p-6 text-white sm:p-8">
      <div class="absolute -right-10 -top-16 h-64 w-64 rounded-full bg-zest-400/30 blur-3xl" />
      <div class="absolute -bottom-20 left-10 h-56 w-56 rounded-full bg-brand-500/40 blur-3xl" />
      <div class="relative">
        <h1 class="font-display text-3xl font-extrabold sm:text-4xl">
          Badges & rankings
        </h1>
        <p class="mt-2 max-w-2xl text-lg text-white/80">
          Every week, the most active people are ranked. The <strong class="text-white">top 3</strong> in each list win a
          <span class="font-bold text-[#FFD66B]">Gold</span>, <span class="font-bold text-[#D9DEEA]">Silver</span> or
          <span class="font-bold text-[#F0A877]">Bronze</span> badge that shows next to their name everywhere in Gappora.
        </p>
        <div class="mt-5 rounded-3xl bg-white/10 p-4">
          <p class="mb-2 text-sm font-bold uppercase tracking-wider text-white/60">
            Your badges this week
          </p>
          <UserBadges v-if="myBadges.length" user-id="me" mode="full" data-testid="my-badges" />
          <p v-else class="text-base text-white/80">
            None yet – pick a list below to see how close you are.
          </p>
        </div>
      </div>
    </section>

    <!-- Choose a ranking list -->
    <section>
      <h2 class="section-title mb-3 text-xl">
        Rankings this week
      </h2>
      <div class="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7" role="tablist" aria-label="Ranking lists">
        <button
          v-for="s in standing"
          :key="s.c.id"
          role="tab"
          :aria-selected="selected === s.c.id"
          class="flex flex-col items-center gap-1 rounded-3xl border-2 px-2 py-3 text-center transition"
          :class="selected === s.c.id ? 'border-brand-500 bg-brand-50 shadow-soft dark:bg-brand-500/15' : 'border-transparent bg-white shadow-soft hover:border-brand-200 dark:bg-white/5 dark:hover:border-white/10'"
          :data-testid="`board-${s.c.id}`"
          @click="selected = s.c.id"
        >
          <span class="text-3xl" aria-hidden="true">{{ s.c.emoji }}</span>
          <span class="text-sm font-bold leading-tight">{{ s.c.title }}</span>
          <span class="rounded-full px-2 text-xs font-bold leading-5" :class="s.rank <= 3 ? TIER_STYLE[s.rank as 1 | 2 | 3].chip : 'bg-ink-100 text-ink-600 dark:bg-white/10 dark:text-ink-300'">
            You: #{{ s.rank }}
          </span>
        </button>
      </div>
    </section>

    <!-- Selected leaderboard -->
    <section class="grid gap-4 lg:grid-cols-[1.4fr,1fr]">
      <div class="card card-pad">
        <div class="flex items-start gap-3">
          <span class="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-ink-50 text-3xl dark:bg-white/5">{{ cat.emoji }}</span>
          <div>
            <h3 class="font-display text-xl font-bold">
              {{ cat.title }}
            </h3>
            <p class="text-base muted">
              Ranked by {{ cat.unit }} this week
            </p>
          </div>
        </div>
        <ol class="mt-4 space-y-1.5" data-testid="leaderboard">
          <li
            v-for="e in top"
            :key="e.userId"
            class="flex items-center gap-3 rounded-2xl px-3 py-2"
            :class="e.userId === 'me' ? 'bg-brand-50 ring-2 ring-brand-300 dark:bg-brand-500/15 dark:ring-brand-500/40' : e.rank <= 3 ? 'bg-ink-50 dark:bg-white/5' : ''"
          >
            <span class="w-8 text-center font-display text-lg font-extrabold" :class="e.rank > 3 ? 'text-ink-400' : ''">
              {{ e.rank <= 3 ? MEDALS[e.rank - 1] : e.rank }}
            </span>
            <NuxtLink :to="e.userId === 'me' ? '/profile' : `/profile/${e.userId}`" class="flex min-w-0 flex-1 items-center gap-3">
              <UiAvatar :src="users.byId(e.userId).avatar" :name="users.byId(e.userId).name" size="md" />
              <span class="min-w-0">
                <span class="block truncate text-base font-bold">{{ e.userId === 'me' ? 'You' : users.byId(e.userId).name }}</span>
                <UserBadges :user-id="e.userId" :max="3" />
              </span>
            </NuxtLink>
            <span class="text-right">
              <span class="block font-display text-lg font-extrabold tabular-nums">{{ e.value.toLocaleString() }}</span>
              <span class="block text-xs muted">{{ cat.unit }}</span>
            </span>
          </li>
          <template v-if="meEntry.rank > 10">
            <li class="py-1 text-center text-ink-300" aria-hidden="true">
              ⋯
            </li>
            <li class="flex items-center gap-3 rounded-2xl bg-brand-50 px-3 py-2 ring-2 ring-brand-300 dark:bg-brand-500/15 dark:ring-brand-500/40">
              <span class="w-8 text-center font-display text-lg font-extrabold text-ink-400">{{ meEntry.rank }}</span>
              <UiAvatar :src="users.byId('me').avatar" :name="users.byId('me').name" size="md" />
              <span class="flex-1 text-base font-bold">You</span>
              <span class="font-display text-lg font-extrabold tabular-nums">{{ meEntry.value }}</span>
            </li>
          </template>
        </ol>
      </div>

      <div class="space-y-4">
        <!-- How to earn -->
        <div class="card card-pad">
          <h3 class="section-title text-lg">
            How to climb this list
          </h3>
          <p class="mt-2 text-base text-ink-700 dark:text-ink-200">
            {{ cat.how }}
          </p>
          <div class="mt-4 rounded-2xl bg-ink-50 p-4 dark:bg-white/5">
            <template v-for="s in standing.filter(x => x.c.id === selected)" :key="s.c.id">
              <p v-if="s.rank === 1" class="text-base font-bold text-emerald-600 dark:text-emerald-400">
                🎉 You're number 1! Keep it up to stay on top.
              </p>
              <p v-else class="text-base">
                You are <strong>#{{ s.rank }}</strong>. Just <strong class="text-brand-600 dark:text-brand-300">{{ s.gap }} more {{ cat.unit }}</strong> to reach <strong>#{{ s.targetRank }}</strong>{{ s.targetRank <= 3 ? ' and earn a badge' : '' }}.
              </p>
            </template>
          </div>
        </div>
        <!-- Fair play -->
        <div class="card card-pad">
          <h3 class="flex items-center gap-2 text-base font-bold">
            <ShieldCheck class="h-5 w-5 text-emerald-500" /> Fair play
          </h3>
          <p class="mt-1 text-sm muted">
            Only your first {{ DAILY_MESSAGE_CAP }} messages each day count towards rankings ({{ badges.mine.value.messagesToday }} counted today), so sending lots of messages to spam never wins a badge.
            Rankings start fresh every Monday.
          </p>
        </div>
      </div>
    </section>

    <!-- Level, streak, daily reward (secondary) -->
    <section class="card card-pad">
      <div class="flex flex-wrap items-center gap-4">
        <div class="flex h-16 w-16 flex-col items-center justify-center rounded-2xl bg-brand-gradient text-white shadow-glow">
          <span class="text-[10px] font-bold uppercase">Level</span>
          <span class="font-display text-2xl font-extrabold leading-none">{{ game.level.value.level }}</span>
        </div>
        <div class="min-w-[180px] flex-1">
          <p class="text-base font-bold">
            {{ game.title.value }} · {{ game.state.value.xp.toLocaleString() }} points
          </p>
          <UiProgress :value="game.level.value.current" :max="game.level.value.needed" class="mt-2" />
          <p class="mt-1 text-sm muted">
            {{ game.level.value.needed - game.level.value.current }} points to level {{ game.level.value.level + 1 }}
          </p>
        </div>
        <span class="flex items-center gap-1.5 rounded-full bg-zest-100 px-3 py-1.5 text-base font-bold text-zest-700 dark:bg-zest-500/15 dark:text-zest-300">
          <Flame class="h-5 w-5" fill="currentColor" /> {{ game.state.value.streak }}-day streak
        </span>
        <button class="btn btn-primary btn-lg" :disabled="!game.canClaimDaily.value" @click="game.claimDaily()">
          <Gift class="h-5 w-5" />
          {{ game.canClaimDaily.value ? `Get today's gift (+${LOGIN_REWARDS[game.state.value.loginDay]})` : 'Gift collected – see you tomorrow' }}
        </button>
      </div>

      <button class="mt-5 flex w-full items-center justify-between rounded-2xl bg-ink-50 px-4 py-3 text-base font-bold dark:bg-white/5" :aria-expanded="showMore" @click="showMore = !showMore">
        Achievements, daily tasks & group battle
        <ChevronDown class="h-5 w-5 transition" :class="showMore ? 'rotate-180' : ''" />
      </button>

      <div v-if="showMore" class="mt-5 space-y-6">
        <!-- daily tasks -->
        <div>
          <h3 class="section-title mb-3">
            Today's tasks
          </h3>
          <ul class="grid gap-3 sm:grid-cols-2">
            <li v-for="c in challenges" :key="c.id" class="flex items-center gap-3 rounded-2xl border border-ink-100 p-3 dark:border-white/10">
              <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl" :class="c.claimed ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15' : 'bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300'">
                <component :is="challengeIcons[c.icon]" class="h-5 w-5" />
              </span>
              <div class="min-w-0 flex-1">
                <p class="truncate text-sm font-bold">
                  {{ c.title }}
                </p>
                <div class="mt-1 flex items-center gap-2">
                  <UiProgress :value="c.progress" :max="c.goal" size="sm" :tone="c.progress >= c.goal ? 'emerald' : 'brand'" />
                  <span class="text-xs tabular-nums muted">{{ c.progress }}/{{ c.goal }}</span>
                </div>
              </div>
              <button v-if="c.progress >= c.goal && !c.claimed" class="btn btn-primary btn-sm" @click="game.claimChallenge(c.id)">
                Collect
              </button>
              <Check v-else-if="c.claimed" class="h-5 w-5 text-emerald-500" />
            </li>
          </ul>
        </div>

        <!-- achievements -->
        <div>
          <h3 class="section-title mb-3">
            Achievements ({{ game.unlocked.value.length }}/{{ game.achievements.value.length }})
          </h3>
          <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div v-for="a in game.achievements.value" :key="a.id" class="flex items-center gap-3 rounded-2xl border p-3" :class="a.unlockedAt ? 'border-ink-200 dark:border-white/10' : 'border-dashed border-ink-200 opacity-80 dark:border-white/10'">
              <BadgeIcon :icon="a.icon" :tier="a.tier" :locked="!a.unlockedAt" size="sm" />
              <div class="min-w-0 flex-1">
                <p class="truncate text-sm font-bold">
                  {{ a.name }}
                </p>
                <p class="line-clamp-1 text-xs muted">
                  {{ a.description }}
                </p>
                <UiProgress v-if="!a.unlockedAt" :value="a.progress" :max="a.goal" size="sm" tone="zest" class="mt-1.5" />
              </div>
            </div>
          </div>
        </div>

        <!-- group battle -->
        <div>
          <h3 class="section-title flex items-center gap-2">
            <Trophy class="h-5 w-5 text-zest-500" /> Group battle
          </h3>
          <p class="mb-3 text-sm muted">
            Groups compete on helpful replies and welcoming new members – not on message volume.
          </p>
          <div class="space-y-3">
            <div v-for="(c, i) in GROUP_COMPETITION" :key="c.groupId" class="flex items-center gap-3">
              <span class="w-7 text-center text-lg">{{ i < 3 ? MEDALS[i] : i + 1 }}</span>
              <UiAvatar :src="groups.byId(c.groupId)?.image" :name="groups.byId(c.groupId)?.name ?? ''" size="sm" square />
              <div class="min-w-0 flex-1">
                <div class="flex justify-between text-sm">
                  <span class="truncate font-semibold">{{ groups.byId(c.groupId)?.name }}</span>
                  <span class="font-bold tabular-nums">{{ c.score.toLocaleString() }}</span>
                </div>
                <UiProgress :value="c.score" :max="GROUP_COMPETITION[0]!.score" size="sm" :tone="i === 0 ? 'zest' : 'brand'" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
