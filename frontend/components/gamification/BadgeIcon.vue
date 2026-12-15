<script setup lang="ts">
import { computed } from 'vue'
import {
  MessageSquarePlus, UserPlus, Compass, Users, MessagesSquare, Star, Crown, Heart, Flame, TrendingUp, Megaphone, Handshake, Hand, Sparkles, Lightbulb, Lock,
} from 'lucide-vue-next'
import type { AchievementTier } from '~/types'

const props = withDefaults(defineProps<{ icon: string, tier?: AchievementTier, locked?: boolean, size?: 'sm' | 'md' | 'lg' }>(), { tier: 'bronze', size: 'md' })
const map = { MessageSquarePlus, UserPlus, Compass, Users, MessagesSquare, Star, Crown, Heart, Flame, TrendingUp, Megaphone, Handshake, Hand, Sparkles, Lightbulb }
const comp = computed(() => map[props.icon as keyof typeof map] ?? Sparkles)
const tiers: Record<AchievementTier, string> = {
  bronze: 'from-[#E8A672] to-[#B9663A]',
  silver: 'from-[#D9DEE8] to-[#8E98AD]',
  gold: 'from-[#FFD66B] to-[#F59E0B]',
  platinum: 'from-[#A5F3FC] via-[#9277FF] to-[#FF4D79]',
}
const sizes = { sm: 'h-10 w-10 rounded-xl', md: 'h-14 w-14 rounded-2xl', lg: 'h-24 w-24 rounded-4xl' }
const iconSizes = { sm: 'h-5 w-5', md: 'h-7 w-7', lg: 'h-11 w-11' }
</script>

<template>
  <span
    class="relative inline-flex shrink-0 items-center justify-center bg-gradient-to-br shadow-sm"
    :class="[sizes[size], locked ? 'from-ink-200 to-ink-300 grayscale dark:from-ink-700 dark:to-ink-800' : tiers[tier]]"
  >
    <span class="absolute inset-[3px] rounded-[inherit] bg-white/10" />
    <component :is="comp" class="relative text-white drop-shadow" :class="iconSizes[size]" />
    <span v-if="locked" class="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-white text-ink-500 shadow dark:bg-ink-800">
      <Lock class="h-3 w-3" />
    </span>
  </span>
</template>
