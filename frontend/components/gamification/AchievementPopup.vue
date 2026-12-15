<script setup lang="ts">
import { computed } from 'vue'
import { Sparkles, Star } from 'lucide-vue-next'
import { TIER_STYLE } from '~/composables/useBadges'

const game = useGamification()
const badges = useBadges()
const promo = computed(() => badges.promotions.value[0])
const dismissPromo = () => badges.promotions.value.shift()
const current = computed(() => promo.value ? undefined : game.popupQueue.value[0])
const confetti = Array.from({ length: 18 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  delay: `${(i % 6) * 0.08}s`,
  color: ['#6C4DFF', '#FF4D79', '#FFB520', '#3B9EFF'][i % 4],
  rot: `${(i * 47) % 360}deg`,
}))
</script>

<template>
  <!-- Ranking promotion -->
  <UiModal :open="!!promo" size="sm" hide-close @close="dismissPromo">
    <div v-if="promo" class="relative overflow-hidden pt-4 text-center">
      <span
        v-for="(c, i) in confetti"
        :key="i"
        class="absolute top-0 h-2 w-1.5 animate-pop-in rounded-sm opacity-80"
        :style="{ left: c.left, background: c.color, transform: `rotate(${c.rot})`, animationDelay: c.delay, top: `${(i * 13) % 40}px` }"
      />
      <p class="relative z-10 mt-6 text-sm font-bold uppercase tracking-[.2em] text-brand-500">
        You were promoted!
      </p>
      <div
        class="mx-auto mt-5 flex h-28 w-28 animate-pop-in flex-col items-center justify-center rounded-full shadow-lift ring-4 ring-offset-4 ring-offset-white dark:ring-offset-ink-900"
        :class="[TIER_STYLE[promo.rank].chip, TIER_STYLE[promo.rank].ring]"
      >
        <span class="text-4xl" aria-hidden="true">{{ promo.category.emoji }}</span>
        <span class="font-display text-xl font-extrabold">#{{ promo.rank }}</span>
      </div>
      <h3 class="mt-5 font-display text-2xl font-extrabold text-ink-900 dark:text-white">
        {{ promo.category.title }}
      </h3>
      <p class="mt-1 text-base muted">
        You are <strong class="text-ink-800 dark:text-ink-100">number {{ promo.rank }}</strong> this week with {{ promo.value }} {{ promo.category.unit }}.
        Your new badge now shows next to your name.
      </p>
      <div class="mt-6 grid grid-cols-2 gap-2">
        <NuxtLink to="/rewards" class="btn btn-secondary" @click="dismissPromo">
          See rankings
        </NuxtLink>
        <button class="btn btn-primary" @click="dismissPromo">
          Great!
        </button>
      </div>
    </div>
  </UiModal>

  <!-- Achievement unlocked -->
  <UiModal :open="!!current" size="sm" hide-close @close="game.dismissPopup()">
    <div v-if="current" class="relative overflow-hidden pt-4 text-center">
      <span
        v-for="(c, i) in confetti"
        :key="i"
        class="absolute top-0 h-2 w-1.5 animate-pop-in rounded-sm opacity-80"
        :style="{ left: c.left, background: c.color, transform: `rotate(${c.rot})`, animationDelay: c.delay, top: `${(i * 13) % 40}px` }"
      />
      <p class="relative z-10 mt-6 text-xs font-bold uppercase tracking-[.2em] text-brand-500">
        Achievement unlocked
      </p>
      <div class="mx-auto mt-5 w-fit animate-pop-in">
        <BadgeIcon :icon="current.icon" :tier="current.tier" size="lg" />
      </div>
      <h3 class="mt-5 font-display text-2xl font-extrabold text-ink-900 dark:text-white">
        {{ current.name }}
      </h3>
      <p class="mt-1 text-sm muted">
        {{ current.description }}
      </p>
      <div class="mt-4 inline-flex items-center gap-1.5 rounded-full bg-zest-100 px-3 py-1 text-sm font-bold text-zest-600 dark:bg-zest-500/15 dark:text-zest-300">
        <Sparkles class="h-4 w-4" /> +{{ current.xp }} XP · {{ current.tier }}
      </div>
      <div class="mt-6 grid grid-cols-2 gap-2">
        <NuxtLink to="/rewards" class="btn btn-secondary" @click="game.dismissPopup()">
          View badges
        </NuxtLink>
        <button class="btn btn-primary" @click="game.dismissPopup()">
          Awesome!
        </button>
      </div>
    </div>
  </UiModal>

  <!-- Level up -->
  <UiModal :open="!promo && !current && game.levelUp.value !== null" size="sm" hide-close @close="game.levelUp.value = null">
    <div class="pt-4 text-center">
      <div class="relative mx-auto flex h-28 w-28 animate-pop-in items-center justify-center rounded-full bg-brand-gradient shadow-glow">
        <Star class="absolute -right-1 top-1 h-7 w-7 text-zest-400" fill="currentColor" />
        <span class="font-display text-5xl font-extrabold text-white">{{ game.levelUp.value }}</span>
      </div>
      <h3 class="mt-5 font-display text-2xl font-extrabold text-ink-900 dark:text-white">
        Level up!
      </h3>
      <p class="mt-1 text-sm muted">
        You're now a <strong class="text-ink-800 dark:text-ink-100">{{ game.title.value }}</strong>. New profile frame unlocked.
      </p>
      <button class="btn btn-primary mt-6 w-full" @click="game.levelUp.value = null">
        Keep buzzing
      </button>
    </div>
  </UiModal>
</template>
