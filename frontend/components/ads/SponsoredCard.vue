<script setup lang="ts">
import { computed, ref, watchEffect } from 'vue'
import { ArrowUpRight, Megaphone, EyeOff } from 'lucide-vue-next'
import type { AdPlacement } from '~/types'

/**
 * One component, several native-feeling ad formats.
 *  sidebar  – compact promo card in the discovery panel
 *  feed     – post-sized card in the home feed
 *  discover – group-card-sized tile in Discover grids
 *  banner   – horizontal strip (dashboard / discover header)
 *  announcement – sponsored community announcement row
 * All formats carry a "Sponsored" label and the hide/report menu.
 */
const props = withDefaults(defineProps<{ placement: AdPlacement, index?: number }>(), { index: 0 })
const ads = useAds()
const toast = useToast()
const candidate = computed(() => ads.forPlacement(props.placement, props.index))
/** The ad this slot showed first. If the user hides it, the slot collapses instead of rotating in another ad. */
const slotId = ref<string | null>(null)
watchEffect(() => {
  if (!slotId.value && candidate.value) slotId.value = candidate.value.id
})
const dismissed = computed(() => !!slotId.value && ads.isDismissed(slotId.value))
const ad = computed(() => {
  if (dismissed.value) return undefined
  const pinned = ads.state.value.ads.find(a => a.id === slotId.value)
  return pinned?.status === 'active' ? pinned : candidate.value
})
const click = () => toast.info(`Opening ${ad.value?.advertiser}`, 'Demo only — external links are disabled in Phase 1')
</script>

<template>
  <div v-if="dismissed" class="flex items-center justify-between gap-3 rounded-2xl border border-dashed border-ink-200 px-4 py-3 text-xs muted dark:border-white/10">
    <span class="flex items-center gap-2"><EyeOff class="h-4 w-4" /> Ad hidden — you'll see fewer ads like this.</span>
    <button v-if="slotId && ads.state.value.hidden.includes(slotId)" class="font-bold text-brand-600 hover:underline dark:text-brand-300" @click="ads.unhide(slotId)">
      Undo
    </button>
  </div>
  <template v-else-if="ad">
    <!-- SIDEBAR -->
    <div v-if="placement === 'sidebar'" class="card overflow-hidden">
      <div class="relative">
        <img :src="ad.image" :alt="ad.title" class="h-28 w-full object-cover" loading="lazy">
        <div class="absolute right-2 top-2">
          <AdMenu :ad="ad" light />
        </div>
      </div>
      <div class="p-4">
        <div class="flex items-center gap-2">
          <span class="sponsored-label">Sponsored</span>
          <span class="truncate text-xs font-semibold muted">{{ ad.logo }} {{ ad.advertiser }}</span>
        </div>
        <p class="mt-2 text-sm font-bold leading-snug text-ink-900 dark:text-white">
          {{ ad.title }}
        </p>
        <p class="mt-1 line-clamp-2 text-xs muted">
          {{ ad.body }}
        </p>
        <button class="btn btn-outline btn-sm mt-3 w-full" @click="click">
          {{ ad.cta }} <ArrowUpRight class="h-3.5 w-3.5" />
        </button>
      </div>
    </div>

    <!-- FEED -->
    <article v-else-if="placement === 'feed'" class="card overflow-hidden ring-1 ring-zest-300/30 dark:ring-zest-400/10">
      <div class="flex items-center gap-3 p-4">
        <span class="flex h-10 w-10 items-center justify-center rounded-2xl bg-ink-100 text-xl dark:bg-white/10">{{ ad.logo }}</span>
        <div class="min-w-0 flex-1">
          <p class="text-sm font-bold text-ink-900 dark:text-white">
            {{ ad.advertiser }}
          </p>
          <span class="sponsored-label mt-0.5">Sponsored</span>
        </div>
        <AdMenu :ad="ad" />
      </div>
      <p class="px-4 pb-3 text-sm text-ink-700 dark:text-ink-200">
        {{ ad.body }}
      </p>
      <img :src="ad.image" :alt="ad.title" class="aspect-[16/8] w-full object-cover" loading="lazy">
      <div class="flex items-center justify-between gap-3 bg-ink-50 px-4 py-3 dark:bg-white/[.03]">
        <p class="truncate text-sm font-bold text-ink-900 dark:text-white">
          {{ ad.title }}
        </p>
        <button class="btn btn-solid btn-sm" @click="click">
          {{ ad.cta }}
        </button>
      </div>
    </article>

    <!-- DISCOVER CARD -->
    <div v-else-if="placement === 'discover-card' || placement === 'group-recommendation'" class="card group flex flex-col overflow-hidden ring-1 ring-zest-300/30 dark:ring-zest-400/10">
      <div class="relative h-28">
        <img :src="ad.image" :alt="ad.title" class="h-full w-full object-cover" loading="lazy">
        <span class="sponsored-label absolute left-3 top-3 !bg-white/90 dark:!bg-ink-900/80">Sponsored</span>
        <div class="absolute right-2 top-2">
          <AdMenu :ad="ad" light />
        </div>
      </div>
      <div class="flex flex-1 flex-col p-4">
        <p class="text-xs font-semibold muted">
          {{ ad.logo }} {{ ad.advertiser }}
        </p>
        <h3 class="mt-1 font-bold leading-snug text-ink-900 dark:text-white">
          {{ ad.title }}
        </h3>
        <p class="mt-1 line-clamp-2 flex-1 text-xs muted">
          {{ ad.body }}
        </p>
        <button class="btn btn-outline btn-sm mt-4 w-full" @click="click">
          {{ ad.cta }}
        </button>
      </div>
    </div>

    <!-- BANNER -->
    <div v-else-if="placement === 'banner'" class="relative overflow-hidden rounded-3xl bg-ink-900 text-white shadow-soft">
      <img :src="ad.image" :alt="ad.title" class="absolute inset-0 h-full w-full object-cover opacity-40" loading="lazy">
      <div class="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/80 to-transparent" />
      <div class="relative flex flex-col gap-3 p-5 sm:flex-row sm:items-center">
        <div class="min-w-0 flex-1">
          <div class="flex items-center gap-2">
            <span class="sponsored-label !bg-white/15 !text-white">Sponsored</span>
            <span class="text-xs font-semibold text-white/70">{{ ad.logo }} {{ ad.advertiser }}</span>
          </div>
          <p class="mt-1.5 font-display text-lg font-bold">
            {{ ad.title }}
          </p>
          <p class="text-sm text-white/70">
            {{ ad.body }}
          </p>
        </div>
        <div class="flex items-center gap-2">
          <button class="btn btn-sm bg-white text-ink-900 hover:bg-white/90" @click="click">
            {{ ad.cta }}
          </button>
          <AdMenu :ad="ad" light />
        </div>
      </div>
    </div>

    <!-- SPONSORED COMMUNITY ANNOUNCEMENT -->
    <div v-else-if="placement === 'community-announcement'" class="flex items-start gap-3 rounded-2xl border border-dashed border-zest-300 bg-zest-50/60 p-3.5 dark:border-zest-400/25 dark:bg-zest-500/5">
      <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-zest-gradient text-white">
        <Megaphone class="h-4 w-4" />
      </span>
      <div class="min-w-0 flex-1">
        <div class="flex items-center gap-2">
          <span class="sponsored-label">Sponsored announcement</span>
        </div>
        <p class="mt-1 text-sm font-bold text-ink-900 dark:text-white">
          {{ ad.title }}
        </p>
        <p class="text-xs muted">
          {{ ad.body }}
        </p>
        <button class="mt-2 text-xs font-bold text-zest-600 hover:underline dark:text-zest-300" @click="click">
          {{ ad.cta }} →
        </button>
      </div>
      <AdMenu :ad="ad" />
    </div>
  </template>
</template>
