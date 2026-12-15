<script setup lang="ts">
import { EyeOff, Flag, Info, MoreHorizontal } from 'lucide-vue-next'
import type { Advertisement } from '~/types'

const props = defineProps<{ ad: Advertisement, light?: boolean }>()
const ads = useAds()
const confirm = useConfirm()
const toast = useToast()

async function report() {
  const reason = await confirm.ask({ title: 'Report this ad', message: 'Help us keep Gappora ads relevant and safe.', confirmText: 'Report', reasons: AD_REPORT_REASONS, danger: true })
  if (reason) ads.report(props.ad.id, reason)
}
const items = [
  { label: 'Hide this ad', icon: EyeOff, action: () => ads.hide(props.ad.id) },
  { label: 'Report ad', icon: Flag, danger: true, action: report },
  { label: 'Why am I seeing this?', icon: Info, divider: true, action: () => toast.info('Why this ad?', `Shown because your groups talk about ${props.ad.category}. Manage in Settings → Ads.`) },
]
</script>

<template>
  <UiMenu :items="items">
    <button
      class="flex h-7 w-7 items-center justify-center rounded-lg transition"
      :class="light ? 'bg-black/30 text-white backdrop-blur hover:bg-black/50' : 'text-ink-400 hover:bg-ink-100 hover:text-ink-700 dark:hover:bg-white/10 dark:hover:text-white'"
      aria-label="Ad options"
    >
      <MoreHorizontal class="h-4 w-4" />
    </button>
  </UiMenu>
</template>
