<script setup lang="ts">
import { computed, ref } from 'vue'
import { Plus, Pause, Play, Eye, MousePointerClick, CircleDollarSign, Percent, Check } from 'lucide-vue-next'
import type { AdPlacement, Advertisement } from '~/types'

definePageMeta({ layout: 'admin' })
useHead({ title: 'Advertising · Admin · Gappora' })
const ads = useAds()
const toast = useToast()
const list = computed(() => ads.state.value.ads)
const totals = computed(() => {
  const imp = list.value.reduce((s, a) => s + a.impressions, 0)
  const clk = list.value.reduce((s, a) => s + a.clicks, 0)
  return { imp, clk, ctr: imp ? (clk / imp) * 100 : 0, spent: list.value.reduce((s, a) => s + a.spent, 0) }
})
const statusCls = {
  active: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
  paused: 'bg-ink-100 text-ink-600 dark:bg-white/10 dark:text-ink-300',
  review: 'bg-zest-100 text-zest-700 dark:bg-zest-500/15 dark:text-zest-300',
  ended: 'bg-ink-100 text-ink-400 dark:bg-white/5',
}
const placementLabel: Record<AdPlacement, string> = {
  'feed': 'Home feed',
  'discover-card': 'Discover card',
  'sidebar': 'Sidebar',
  'banner': 'Banner',
  'group-recommendation': 'Group rec.',
  'community-announcement': 'Community ann.',
}
const previewPlacement = ref<AdPlacement>('feed')
const previewPlacements: AdPlacement[] = ['feed', 'sidebar', 'discover-card', 'banner', 'community-announcement']

// create ad
const creating = ref(false)
const form = ref({ advertiser: '', title: '', body: '', cta: 'Learn more', category: 'technology' as Advertisement['category'], budget: 100000, placements: ['feed'] as AdPlacement[] })
function togglePlacement(p: AdPlacement) {
  form.value.placements = form.value.placements.includes(p) ? form.value.placements.filter(x => x !== p) : [...form.value.placements, p]
}
function create() {
  ads.addAd({
    id: `ad${Date.now()}`,
    advertiser: form.value.advertiser,
    logo: '✨',
    title: form.value.title,
    body: form.value.body,
    image: `https://picsum.photos/seed/ad-${Date.now()}/800/450`,
    cta: form.value.cta,
    url: '#',
    category: form.value.category,
    placements: form.value.placements,
    status: 'review',
    impressions: 0,
    clicks: 0,
    budget: form.value.budget,
    spent: 0,
    startDate: new Date().toISOString(),
    endDate: new Date(Date.now() + 30 * 86_400_000).toISOString(),
  })
  creating.value = false
  toast.success('Campaign submitted for review')
}
const approve = (a: Advertisement) => {
  ads.setStatus(a.id, 'active')
  toast.success(`${a.advertiser} approved & live`)
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="font-display text-3xl font-extrabold tracking-tight">
          Advertising
        </h1>
        <p class="text-sm muted">
          Campaigns, placements and sponsored content previews
        </p>
      </div>
      <button class="btn btn-primary" @click="creating = true">
        <Plus class="h-4 w-4" /> New campaign
      </button>
    </div>

    <section class="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <StatCard label="Impressions (30d)" :value="compactNumber(totals.imp)" :icon="Eye" :change="18" />
      <StatCard label="Clicks (30d)" :value="compactNumber(totals.clk)" :icon="MousePointerClick" :change="9" tone="coral" />
      <StatCard label="Average CTR" :value="`${totals.ctr.toFixed(2)}%`" :icon="Percent" :change="2" tone="emerald" />
      <StatCard label="Spend (LKR)" :value="compactNumber(totals.spent)" :icon="CircleDollarSign" :change="14" tone="zest" />
    </section>

    <section class="card overflow-x-auto">
      <table class="w-full min-w-[900px] text-sm">
        <thead class="border-b border-ink-100 dark:border-white/5">
          <tr class="text-left text-[11px] uppercase tracking-wider muted">
            <th class="px-5 py-3 font-bold">
              Campaign
            </th>
            <th class="px-3 py-3 font-bold">
              Placements
            </th>
            <th class="px-3 py-3 font-bold">
              Status
            </th>
            <th class="px-3 py-3 text-right font-bold">
              Impr.
            </th>
            <th class="px-3 py-3 text-right font-bold">
              CTR
            </th>
            <th class="w-40 px-3 py-3 font-bold">
              Budget used
            </th>
            <th class="px-3 py-3" />
          </tr>
        </thead>
        <tbody class="divide-y divide-ink-100 dark:divide-white/5">
          <tr v-for="a in list" :key="a.id">
            <td class="px-5 py-3">
              <div class="flex items-center gap-3">
                <img :src="a.image" alt="" class="h-10 w-14 rounded-lg object-cover">
                <div class="min-w-0">
                  <p class="truncate font-semibold">
                    {{ a.title }}
                  </p>
                  <p class="text-xs capitalize muted">
                    {{ a.logo }} {{ a.advertiser }} · {{ a.category }}
                  </p>
                </div>
              </div>
            </td>
            <td class="px-3">
              <div class="flex flex-wrap gap-1">
                <span v-for="p in a.placements" :key="p" class="rounded-md bg-ink-100 px-1.5 py-0.5 text-[10px] font-semibold dark:bg-white/10">{{ placementLabel[p] }}</span>
              </div>
            </td>
            <td class="px-3">
              <span class="rounded-full px-2 py-0.5 text-[11px] font-bold capitalize" :class="statusCls[a.status]">{{ a.status }}</span>
            </td>
            <td class="px-3 text-right tabular-nums">
              {{ compactNumber(a.impressions) }}
            </td>
            <td class="px-3 text-right tabular-nums">
              {{ a.impressions ? ((a.clicks / a.impressions) * 100).toFixed(2) : '—' }}%
            </td>
            <td class="px-3">
              <UiProgress :value="a.spent" :max="a.budget" size="sm" tone="zest" />
              <p class="mt-1 text-[10px] tabular-nums muted">
                {{ compactNumber(a.spent) }} / {{ compactNumber(a.budget) }}
              </p>
            </td>
            <td class="px-3 text-right">
              <button v-if="a.status === 'review'" class="btn btn-primary btn-sm" @click="approve(a)">
                <Check class="h-3.5 w-3.5" /> Approve
              </button>
              <button v-else-if="a.status === 'active'" class="btn btn-secondary btn-sm" @click="ads.setStatus(a.id, 'paused')">
                <Pause class="h-3.5 w-3.5" /> Pause
              </button>
              <button v-else-if="a.status === 'paused'" class="btn btn-outline btn-sm" @click="ads.setStatus(a.id, 'active')">
                <Play class="h-3.5 w-3.5" /> Resume
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </section>

    <!-- Sponsored content preview -->
    <section class="card card-pad">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="section-title">
            Sponsored content preview
          </h2>
          <p class="text-xs muted">
            Exactly how each placement renders for users (live ads only)
          </p>
        </div>
        <div class="flex flex-wrap gap-1.5">
          <button v-for="p in previewPlacements" :key="p" class="chip" :class="previewPlacement === p ? 'chip-active' : ''" @click="previewPlacement = p">
            {{ placementLabel[p] }}
          </button>
        </div>
      </div>
      <div class="mt-5 rounded-3xl bg-ink-50 p-5 dark:bg-white/[.03]">
        <div :class="previewPlacement === 'banner' ? '' : previewPlacement === 'feed' ? 'mx-auto max-w-lg' : 'mx-auto max-w-xs'">
          <SponsoredCard :key="previewPlacement" :placement="previewPlacement" />
          <p v-if="!ads.forPlacement(previewPlacement)" class="py-8 text-center text-sm muted">
            No active campaign for this placement.
          </p>
        </div>
      </div>
      <div class="mt-4 grid gap-2 text-xs muted sm:grid-cols-2">
        <p>✅ Always labelled "Sponsored" with hide & report controls</p>
        <p>✅ Max one ad per slot; never more than 2 slots per screen</p>
        <p>🚫 Never inside chat threads, composer or message lists</p>
        <p>🚫 No full-screen, auto-playing or interruptive formats</p>
      </div>
    </section>

    <UiModal :open="creating" title="New ad campaign" size="lg" @close="creating = false">
      <div class="grid gap-4 sm:grid-cols-2">
        <div>
          <label class="label" for="a-adv">Advertiser</label>
          <input id="a-adv" v-model="form.advertiser" class="input" placeholder="Brand name">
        </div>
        <div>
          <label class="label" for="a-cat">Category</label>
          <select id="a-cat" v-model="form.category" class="input">
            <option v-for="c in ['technology', 'shopping', 'events', 'restaurants', 'entertainment', 'education']" :key="c" :value="c" class="capitalize">
              {{ c }}
            </option>
          </select>
        </div>
        <div class="sm:col-span-2">
          <label class="label" for="a-title">Headline</label>
          <input id="a-title" v-model="form.title" class="input" maxlength="60">
        </div>
        <div class="sm:col-span-2">
          <label class="label" for="a-body">Body</label>
          <textarea id="a-body" v-model="form.body" rows="2" maxlength="140" class="input resize-none" />
        </div>
        <div>
          <label class="label" for="a-cta">Call to action</label>
          <input id="a-cta" v-model="form.cta" class="input">
        </div>
        <div>
          <label class="label" for="a-budget">Budget (LKR)</label>
          <input id="a-budget" v-model.number="form.budget" type="number" min="10000" step="10000" class="input">
        </div>
        <div class="sm:col-span-2">
          <p class="label">
            Placements
          </p>
          <div class="flex flex-wrap gap-2">
            <button v-for="(label, p) in placementLabel" :key="p" type="button" class="chip" :class="form.placements.includes(p) ? 'chip-active' : ''" @click="togglePlacement(p)">
              {{ label }}
            </button>
          </div>
          <p class="mt-2 text-xs muted">
            Chat threads are not an available placement — by design.
          </p>
        </div>
      </div>
      <template #footer>
        <button class="btn btn-secondary" @click="creating = false">
          Cancel
        </button>
        <button class="btn btn-primary" :disabled="!form.advertiser || !form.title || !form.placements.length" @click="create">
          Submit for review
        </button>
      </template>
    </UiModal>
  </div>
</template>
