<script setup lang="ts">
import { computed } from 'vue'
import { TIER_STYLE } from '~/composables/useBadges'

/**
 * Ranking badges shown next to a person's name.
 * - compact: small emoji chips (lists, chat headers, message names)
 * - full: labelled chips (profiles)
 */
const props = withDefaults(defineProps<{
  userId: string
  mode?: 'compact' | 'full'
  max?: number
  /** show a '+N' count when there are more badges than max */
  showMore?: boolean
}>(), { mode: 'compact', max: 2, showMore: true })

const { badgesFor } = useBadges()
const all = computed(() => badgesFor(props.userId))
const shown = computed(() => props.mode === 'full' ? all.value : all.value.slice(0, props.max))
const extra = computed(() => all.value.length - shown.value.length)
</script>

<template>
  <span v-if="all.length" class="inline-flex flex-wrap items-center gap-1 align-middle">
    <template v-if="mode === 'compact'">
      <span
        v-for="b in shown"
        :key="b.category.id"
        class="inline-flex h-5 items-center gap-0.5 rounded-full px-1.5 text-[11px] font-bold leading-none shadow-sm"
        :class="TIER_STYLE[b.rank].chip"
        :title="`#${b.rank} ${b.category.title} this week`"
        :aria-label="`Rank ${b.rank} ${b.category.title}`"
      >
        <span aria-hidden="true">{{ b.category.emoji }}</span>#{{ b.rank }}
      </span>
      <span v-if="showMore && extra > 0" class="text-[11px] font-semibold muted" :title="`${extra} more badge${extra > 1 ? 's' : ''}`">+{{ extra }}</span>
    </template>
    <template v-else>
      <span
        v-for="b in shown"
        :key="b.category.id"
        class="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-bold shadow-sm"
        :class="TIER_STYLE[b.rank].chip"
      >
        <span class="text-base" aria-hidden="true">{{ b.category.emoji }}</span>
        #{{ b.rank }} {{ b.category.title }}
      </span>
    </template>
  </span>
</template>
