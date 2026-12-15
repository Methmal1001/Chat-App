<script setup lang="ts">
import { computed, ref } from 'vue'
import { Check, X, Eye, Ban, Trash2, Flag, MessageSquareWarning, UserX, UsersRound, Megaphone } from 'lucide-vue-next'
import type { Report } from '~/types'
import { REPORTS } from '~/data/admin'

definePageMeta({ layout: 'admin' })
useHead({ title: 'Moderation · Admin · Gappora' })
const users = useUsers()
const groups = useGroups()
const toast = useToast()
const reports = ref<Report[]>(structuredClone(REPORTS))
const tab = ref<'content' | 'users' | 'groups'>('content')
const groupFlags = ref<Record<string, 'ok' | 'watch' | 'restricted'>>({ g10: 'watch', g5: 'watch' })

const content = computed(() => reports.value.filter(r => r.kind !== 'user'))
const userReports = computed(() => reports.value.filter(r => r.kind === 'user'))
const sev = { high: 'bg-coral-100 text-coral-700 dark:bg-coral-500/15 dark:text-coral-300', medium: 'bg-zest-100 text-zest-700 dark:bg-zest-500/15 dark:text-zest-300', low: 'bg-ink-100 text-ink-600 dark:bg-white/10 dark:text-ink-300' }
const statusCls = { open: 'text-coral-500', reviewing: 'text-zest-600', resolved: 'text-emerald-600', dismissed: 'text-ink-400' }
const kindIcon = { message: MessageSquareWarning, post: Flag, group: UsersRound, ad: Megaphone, user: UserX }

function setHealth(id: string, name: string, e: Event) {
  groupFlags.value[id] = (e.target as HTMLSelectElement).value as 'ok' | 'watch' | 'restricted'
  toast.success(`${name} updated`)
}
function act(r: Report, status: Report['status'], msg: string) {
  r.status = status
  toast.success(msg)
}
function target(r: Report) {
  if (r.kind === 'user') return users.byId(r.targetId).name
  if (r.kind === 'group') return groups.byId(r.targetId)?.name ?? r.targetId
  if (r.kind === 'message') return `Message in ${groups.byId(r.targetId.replace('gc', 'g'))?.name ?? 'a chat'}`
  if (r.kind === 'ad') return `Ad ${r.targetId}`
  return `Post ${r.targetId}`
}
</script>

<template>
  <div class="space-y-5">
    <div>
      <h1 class="font-display text-3xl font-extrabold tracking-tight">
        Moderation
      </h1>
      <p class="text-sm muted">
        Reported content, reported users and group health
      </p>
    </div>
    <div class="w-fit rounded-2xl bg-ink-100 p-1 dark:bg-white/5">
      <UiTabs
        v-model="tab"
        size="sm"
        :tabs="[
          { id: 'content', label: 'Reported content', count: content.filter(r => r.status === 'open').length },
          { id: 'users', label: 'Reported users', count: userReports.filter(r => r.status === 'open').length },
          { id: 'groups', label: 'Group moderation' },
        ]"
      />
    </div>

    <section v-if="tab !== 'groups'" class="space-y-3">
      <article v-for="r in (tab === 'content' ? content : userReports)" :key="r.id" class="card p-4">
        <div class="flex flex-wrap items-start gap-3">
          <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ink-100 dark:bg-white/5">
            <component :is="kindIcon[r.kind]" class="h-5 w-5 text-ink-500" />
          </span>
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-2">
              <span class="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase" :class="sev[r.severity]">{{ r.severity }}</span>
              <p class="font-bold">
                {{ r.reason }}
              </p>
              <span class="text-xs font-bold capitalize" :class="statusCls[r.status]">● {{ r.status }}</span>
            </div>
            <p class="mt-0.5 text-xs muted">
              {{ target(r) }} · reported by {{ users.byId(r.reporterId).name }} · {{ timeAgo(r.createdAt, true) }}
            </p>
            <p class="mt-2 rounded-xl bg-ink-50 px-3 py-2 text-sm italic dark:bg-white/5">
              {{ r.excerpt }}
            </p>
          </div>
        </div>
        <div v-if="r.status === 'open' || r.status === 'reviewing'" class="mt-3 flex flex-wrap justify-end gap-2">
          <button class="btn btn-ghost btn-sm" @click="act(r, 'reviewing', 'Marked as reviewing')">
            <Eye class="h-4 w-4" /> Review
          </button>
          <button class="btn btn-secondary btn-sm" @click="act(r, 'dismissed', 'Report dismissed')">
            <X class="h-4 w-4" /> Dismiss
          </button>
          <button v-if="r.kind === 'user'" class="btn btn-danger btn-sm" @click="act(r, 'resolved', `${users.byId(r.targetId).name} suspended for 7 days`)">
            <Ban class="h-4 w-4" /> Suspend user
          </button>
          <button v-else class="btn btn-danger btn-sm" @click="act(r, 'resolved', 'Content removed & author warned')">
            <Trash2 class="h-4 w-4" /> Remove content
          </button>
        </div>
        <p v-else class="mt-3 flex items-center justify-end gap-1 text-xs font-semibold text-emerald-600">
          <Check class="h-4 w-4" /> Closed
        </p>
      </article>
    </section>

    <section v-else class="card overflow-x-auto">
      <table class="w-full min-w-[760px] text-sm">
        <thead class="border-b border-ink-100 dark:border-white/5">
          <tr class="text-left text-[11px] uppercase tracking-wider muted">
            <th class="px-5 py-3 font-bold">
              Group
            </th>
            <th class="px-3 py-3 font-bold">
              Activity
            </th>
            <th class="px-3 py-3 font-bold">
              Privacy
            </th>
            <th class="px-3 py-3 text-right font-bold">
              Members
            </th>
            <th class="px-3 py-3 font-bold">
              Health
            </th>
            <th class="px-3 py-3 text-right font-bold">
              Actions
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-ink-100 dark:divide-white/5">
          <tr v-for="g in groups.all.value" :key="g.id">
            <td class="px-5 py-3">
              <div class="flex items-center gap-3">
                <UiAvatar :src="g.image" :name="g.name" size="sm" square />
                <div class="min-w-0">
                  <p class="truncate font-semibold">
                    {{ g.name }}
                  </p>
                  <p class="text-xs muted">
                    Owner: {{ users.byId(g.ownerId).name }} · {{ g.moderators.length }} mods
                  </p>
                </div>
              </div>
            </td>
            <td class="px-3">
              <ActivityBadge :level="g.activity" size="sm" />
            </td>
            <td class="px-3 text-xs capitalize">
              {{ g.privacy.replace('-', ' ') }}
            </td>
            <td class="px-3 text-right tabular-nums">
              {{ g.memberCount.toLocaleString() }}
            </td>
            <td class="px-3">
              <span
                class="rounded-full px-2 py-0.5 text-[11px] font-bold capitalize"
                :class="(groupFlags[g.id] ?? 'ok') === 'ok' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300' : groupFlags[g.id] === 'watch' ? 'bg-zest-100 text-zest-700 dark:bg-zest-500/15 dark:text-zest-300' : 'bg-coral-100 text-coral-700 dark:bg-coral-500/15 dark:text-coral-300'"
              >{{ groupFlags[g.id] ?? 'ok' }}</span>
            </td>
            <td class="px-3 text-right">
              <select :value="groupFlags[g.id] ?? 'ok'" class="rounded-lg border border-ink-200 bg-transparent px-2 py-1 text-xs dark:border-white/10" :aria-label="`Set health for ${g.name}`" @change="setHealth(g.id, g.name, $event)">
                <option value="ok">
                  Healthy
                </option>
                <option value="watch">
                  Watchlist
                </option>
                <option value="restricted">
                  Restrict
                </option>
              </select>
            </td>
          </tr>
        </tbody>
      </table>
    </section>
  </div>
</template>
