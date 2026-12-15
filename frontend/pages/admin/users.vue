<script setup lang="ts">
import { computed, ref } from 'vue'
import { Search, BadgeCheck, MoreHorizontal, ShieldCheck, Ban, MailWarning, RotateCcw } from 'lucide-vue-next'
import { USERS } from '~/data/users'

definePageMeta({ layout: 'admin' })
useHead({ title: 'Users · Admin · Gappora' })
const toast = useToast()
const confirm = useConfirm()
const q = ref('')
const filter = ref<'all' | 'active' | 'suspended' | 'flagged'>('all')
type Status = 'active' | 'suspended' | 'flagged'
const status = ref<Record<string, Status>>(Object.fromEntries(USERS.map(u => [u.id, (u.id === 'u22' ? 'flagged' : u.id === 'u16' ? 'flagged' : 'active') as Status])))
const verified = ref<Record<string, boolean>>(Object.fromEntries(USERS.map(u => [u.id, !!u.verified])))

const list = computed(() => USERS.filter((u) => {
  const t = q.value.toLowerCase()
  if (t && !u.name.toLowerCase().includes(t) && !u.username.includes(t)) return false
  return filter.value === 'all' || status.value[u.id] === filter.value
}))
const badge = { active: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300', suspended: 'bg-coral-100 text-coral-700 dark:bg-coral-500/15 dark:text-coral-300', flagged: 'bg-zest-100 text-zest-700 dark:bg-zest-500/15 dark:text-zest-300' }

function menu(id: string, name: string) {
  return [
    { label: verified.value[id] ? 'Remove verification' : 'Verify user', icon: BadgeCheck, action: () => { verified.value[id] = !verified.value[id]; toast.success(verified.value[id] ? `${name} verified` : 'Verification removed') } },
    { label: 'Send warning', icon: MailWarning, action: () => toast.info(`Warning sent to ${name}`) },
    ...(status.value[id] === 'suspended'
      ? [{ label: 'Reinstate', icon: RotateCcw, action: () => { status.value[id] = 'active'; toast.success(`${name} reinstated`) } }]
      : [{ label: 'Suspend', icon: Ban, danger: true, action: async () => {
          if (await confirm.ask({ title: `Suspend ${name}?`, message: 'They will be signed out and unable to post for 7 days.', confirmText: 'Suspend', danger: true })) {
            status.value[id] = 'suspended'
            toast.warning(`${name} suspended`)
          }
        } }]),
  ]
}
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="font-display text-3xl font-extrabold tracking-tight">
          User management
        </h1>
        <p class="text-sm muted">
          {{ USERS.length }} sample users
        </p>
      </div>
      <div class="relative w-full sm:w-72">
        <Search class="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
        <input v-model="q" class="input pl-11" placeholder="Search users">
      </div>
    </div>
    <div class="w-fit rounded-2xl bg-ink-100 p-1 dark:bg-white/5">
      <UiTabs v-model="filter" size="sm" :tabs="[{ id: 'all', label: 'All' }, { id: 'active', label: 'Active' }, { id: 'flagged', label: 'Flagged', count: Object.values(status).filter(s => s === 'flagged').length }, { id: 'suspended', label: 'Suspended' }]" />
    </div>
    <div class="card overflow-x-auto">
      <table class="w-full min-w-[720px] text-sm">
        <thead class="border-b border-ink-100 dark:border-white/5">
          <tr class="text-left text-[11px] uppercase tracking-wider muted">
            <th class="px-5 py-3 font-bold">
              User
            </th>
            <th class="px-3 py-3 font-bold">
              Status
            </th>
            <th class="px-3 py-3 font-bold">
              Level
            </th>
            <th class="px-3 py-3 text-right font-bold">
              Gappies
            </th>
            <th class="px-3 py-3 text-right font-bold">
              Groups
            </th>
            <th class="px-3 py-3 font-bold">
              Joined
            </th>
            <th class="px-3 py-3" />
          </tr>
        </thead>
        <tbody class="divide-y divide-ink-100 dark:divide-white/5">
          <tr v-for="u in list" :key="u.id" class="hover:bg-ink-50/60 dark:hover:bg-white/[.02]">
            <td class="px-5 py-3">
              <div class="flex items-center gap-3">
                <UiAvatar :src="u.avatar" :name="u.name" size="md" :status="u.status" />
                <div>
                  <p class="flex items-center gap-1 font-semibold">
                    {{ u.name }}<BadgeCheck v-if="verified[u.id]" class="h-4 w-4 text-brand-500" />
                  </p>
                  <p class="text-xs muted">
                    @{{ u.username }} · {{ u.location }}
                  </p>
                </div>
              </div>
            </td>
            <td class="px-3">
              <span class="rounded-full px-2 py-0.5 text-[11px] font-bold capitalize" :class="badge[status[u.id]!]">{{ status[u.id] }}</span>
            </td>
            <td class="px-3 font-semibold">
              {{ u.level }}
            </td>
            <td class="px-3 text-right tabular-nums">
              {{ u.gappiesCount }}
            </td>
            <td class="px-3 text-right tabular-nums">
              {{ u.groupsCount }}
            </td>
            <td class="px-3 text-xs muted">
              {{ formatDate(u.joinedAt, { day: 'numeric', month: 'short', year: 'numeric' }) }}
            </td>
            <td class="px-3 text-right">
              <UiMenu :items="menu(u.id, u.name)">
                <button class="icon-btn h-8 w-8" :aria-label="`Actions for ${u.name}`">
                  <MoreHorizontal class="h-4 w-4" />
                </button>
              </UiMenu>
            </td>
          </tr>
        </tbody>
      </table>
      <p v-if="!list.length" class="p-8 text-center text-sm muted">
        No users match.
      </p>
    </div>
    <p class="flex items-center gap-2 text-xs muted">
      <ShieldCheck class="h-4 w-4" /> Every admin action would be audit-logged in Phase 2.
    </p>
  </div>
</template>
