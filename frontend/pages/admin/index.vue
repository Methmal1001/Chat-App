<script setup lang="ts">
import { computed } from 'vue'
import { Users, Activity, UserPlus, UsersRound, MessagesSquare, CircleDollarSign, Flag, MessageCircle } from 'lucide-vue-next'
import { ADMIN_KPIS, ADMIN_DAU, ADMIN_MESSAGES, ADMIN_REVENUE, ADMIN_ACTIVITY_SPLIT, REPORTS } from '~/data/admin'

definePageMeta({ layout: 'admin' })
useHead({ title: 'Admin · Gappora' })
const groups = useGroups()
const users = useUsers()

const labels = Array.from({ length: 14 }, (_, i) => {
  const d = new Date(Date.now() - (13 - i) * 86_400_000)
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
})
const topGroups = computed(() => [...groups.all.value].sort((a, b) => b.messagesToday - a.messagesToday).slice(0, 6))
const openReports = REPORTS.filter(r => r.status === 'open' || r.status === 'reviewing')
const sev = { high: 'bg-coral-100 text-coral-700 dark:bg-coral-500/15 dark:text-coral-300', medium: 'bg-zest-100 text-zest-700 dark:bg-zest-500/15 dark:text-zest-300', low: 'bg-ink-100 text-ink-600 dark:bg-white/10 dark:text-ink-300' }
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="font-display text-3xl font-extrabold tracking-tight">
        Platform overview
      </h1>
      <p class="text-sm muted">
        Last 14 days · all figures are sample data
      </p>
    </div>

    <section class="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <StatCard label="Total users" :value="compactNumber(ADMIN_KPIS.totalUsers)" :icon="Users" :change="6" />
      <StatCard label="Daily active users" :value="compactNumber(ADMIN_KPIS.dailyActive)" :icon="Activity" :change="11" tone="emerald" />
      <StatCard label="New sign-ups today" :value="ADMIN_KPIS.newSignups.toLocaleString()" :icon="UserPlus" :change="4" tone="sky" />
      <StatCard label="Total groups" :value="compactNumber(ADMIN_KPIS.totalGroups)" :icon="UsersRound" :change="3" tone="coral" />
      <StatCard label="Active conversations" :value="compactNumber(ADMIN_KPIS.activeConversations)" :icon="MessageCircle" :change="9" />
      <StatCard label="Messages today" :value="compactNumber(ADMIN_KPIS.messagesToday)" :icon="MessagesSquare" :change="7" tone="emerald" />
      <StatCard label="Ad revenue (month)" :value="`LKR ${compactNumber(ADMIN_KPIS.adRevenueMonth)}`" :icon="CircleDollarSign" :change="14" tone="zest" />
      <StatCard label="Open reports" :value="ADMIN_KPIS.openReports" :icon="Flag" :change="-12" tone="coral" />
    </section>

    <!-- Separate charts per measure (no dual axes) -->
    <section class="grid gap-4 xl:grid-cols-3">
      <div class="card card-pad">
        <h2 class="section-title text-sm">
          Daily active users
        </h2>
        <p class="font-display text-2xl font-extrabold">
          {{ ADMIN_DAU[ADMIN_DAU.length - 1] }}k
        </p>
        <AreaChart class="mt-3" :values="ADMIN_DAU" :labels="labels" :height="150" :format="(v: number) => `${v.toFixed(0)}k`" />
      </div>
      <div class="card card-pad">
        <h2 class="section-title text-sm">
          Messages per day
        </h2>
        <p class="font-display text-2xl font-extrabold">
          {{ ADMIN_MESSAGES[ADMIN_MESSAGES.length - 1] }}M
        </p>
        <AreaChart class="mt-3" :values="ADMIN_MESSAGES" :labels="labels" :height="150" color="#FF4D79" :format="(v: number) => `${v.toFixed(1)}M`" />
      </div>
      <div class="card card-pad">
        <h2 class="section-title text-sm">
          Ad revenue per day (LKR)
        </h2>
        <p class="font-display text-2xl font-extrabold">
          {{ ADMIN_REVENUE[ADMIN_REVENUE.length - 1] }}k
        </p>
        <AreaChart class="mt-3" :values="ADMIN_REVENUE" :labels="labels" :height="150" color="#F99707" :format="(v: number) => `${v.toFixed(0)}k`" />
      </div>
    </section>

    <section class="grid gap-4 lg:grid-cols-[1fr,1.4fr]">
      <div class="card card-pad">
        <h2 class="section-title">
          Group activity classification
        </h2>
        <p class="mb-5 text-xs muted">
          How all {{ (ADMIN_ACTIVITY_SPLIT.tooping + ADMIN_ACTIVITY_SPLIT.miding + ADMIN_ACTIVITY_SPLIT.looding).toLocaleString() }} groups are classified today
        </p>
        <ActivityDonut :counts="ADMIN_ACTIVITY_SPLIT" />
      </div>
      <div class="card card-pad">
        <h2 class="section-title mb-3">
          Most active groups today
        </h2>
        <div class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead>
              <tr class="text-left text-[11px] uppercase tracking-wider muted">
                <th class="pb-2 font-bold">
                  Group
                </th>
                <th class="pb-2 font-bold">
                  Class
                </th>
                <th class="pb-2 text-right font-bold">
                  Members
                </th>
                <th class="pb-2 text-right font-bold">
                  Msgs today
                </th>
              </tr>
            </thead>
            <tbody class="divide-y divide-ink-100 dark:divide-white/5">
              <tr v-for="g in topGroups" :key="g.id">
                <td class="py-2.5">
                  <div class="flex items-center gap-2.5">
                    <UiAvatar :src="g.image" :name="g.name" size="sm" square />
                    <span class="truncate font-semibold">{{ g.name }}</span>
                  </div>
                </td>
                <td><ActivityBadge :level="g.activity" size="sm" /></td>
                <td class="text-right tabular-nums">
                  {{ g.memberCount.toLocaleString() }}
                </td>
                <td class="text-right font-bold tabular-nums">
                  {{ g.messagesToday.toLocaleString() }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <section class="card card-pad">
      <div class="mb-3 flex items-center justify-between">
        <h2 class="section-title">
          Needs attention
        </h2>
        <NuxtLink to="/admin/moderation" class="text-sm font-bold text-brand-600 hover:underline dark:text-brand-300">
          Open moderation queue
        </NuxtLink>
      </div>
      <div class="space-y-2">
        <div v-for="r in openReports" :key="r.id" class="flex flex-wrap items-center gap-3 rounded-2xl bg-ink-50 p-3 dark:bg-white/5">
          <span class="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase" :class="sev[r.severity]">{{ r.severity }}</span>
          <span class="text-xs font-bold uppercase muted">{{ r.kind }}</span>
          <span class="min-w-0 flex-1 truncate text-sm">{{ r.reason }} — <span class="muted">{{ r.excerpt }}</span></span>
          <span class="text-xs muted">by {{ users.byId(r.reporterId).name }} · {{ timeAgo(r.createdAt, true) }}</span>
        </div>
      </div>
    </section>
  </div>
</template>
