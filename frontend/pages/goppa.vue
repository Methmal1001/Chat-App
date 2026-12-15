<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  MessageCircle, UsersRound, Megaphone, Check, ArrowLeft, ArrowRight, Image, Link2, X, Globe, Users, Lock, Search, Sparkles, Hash, Eye, Send, Upload,
} from 'lucide-vue-next'
import type { Audience, CategoryId, GroupPrivacy } from '~/types'
import { CATEGORIES } from '~/data/categories'
import { TRENDING_TOPICS } from '~/data/feed'

definePageMeta({ title: 'Start a Goppa', rightPanel: false })

type Mode = 'chat' | 'group' | 'update'
const gappies = useGappies()
const groups = useGroups()
const chat = useChat()
const feed = useFeed()
const game = useGamification()
const toast = useToast()
const { user } = useAuth()

const mode = ref<Mode | null>(null)
const step = ref(1)
const STEPS = ['Type', 'Compose', 'Audience', 'Preview']

// shared compose state
const text = ref('')
const context = ref('')
const image = ref<string | null>(null)
const link = ref('')
const topic = ref('')
const recipients = ref<string[]>([])
const q = ref('')
// update audience
const audience = ref<Audience>('public')
const audienceGroup = ref<string>('')
const allowComments = ref(true)
const allowShares = ref(true)
// group
const groupName = ref('')
const groupCategory = ref<CategoryId>('gossip')
const groupPrivacy = ref<GroupPrivacy>('private')
const publishing = ref(false)
const fileInput = ref<HTMLInputElement>()

const modes = [
  { id: 'chat' as Mode, icon: MessageCircle, title: 'Start a conversation', text: 'Message one or more Gappies directly.', color: 'from-brand-500 to-brand-700' },
  { id: 'group' as Mode, icon: UsersRound, title: 'Group conversation', text: 'Bring several Gappies into a new group chat.', color: 'from-coral-400 to-coral-600' },
  { id: 'update' as Mode, icon: Megaphone, title: 'Share an update', text: 'Post news, gossip, photos or links to your audience.', color: 'from-zest-400 to-coral-500' },
]
const audiences: { id: Audience, icon: unknown, label: string, hint: string }[] = [
  { id: 'public', icon: Globe, label: 'Public', hint: 'Anyone on Gappora' },
  { id: 'gappies', icon: Users, label: 'My Gappies', hint: `${gappies.gappies.value.length} people` },
  { id: 'close', icon: Lock, label: 'Close Gappies', hint: 'Your inner circle only' },
  { id: 'group', icon: UsersRound, label: 'A group', hint: 'Members of one group' },
]
const filtered = computed(() => gappies.gappies.value.filter(u => u.name.toLowerCase().includes(q.value.toLowerCase())))
const selectedUsers = computed(() => recipients.value.map(id => gappies.gappies.value.find(u => u.id === id)!).filter(Boolean))
const linkDomain = computed(() => {
  try { return link.value ? new URL(link.value.startsWith('http') ? link.value : `https://${link.value}`).hostname : '' }
  catch { return '' }
})

function toggleRecipient(id: string) {
  recipients.value = recipients.value.includes(id) ? recipients.value.filter(x => x !== id) : [...recipients.value, id]
}
function pickImage(e: Event) {
  const f = (e.target as HTMLInputElement).files?.[0]
  if (f) image.value = URL.createObjectURL(f)
}

const canNext = computed(() => {
  if (step.value === 1) return !!mode.value
  if (step.value === 2) {
    if (mode.value === 'chat') return recipients.value.length > 0 && (!!text.value.trim() || !!image.value)
    if (mode.value === 'group') return groupName.value.trim().length >= 3 && recipients.value.length >= 2
    return !!text.value.trim() || !!image.value
  }
  if (step.value === 3) return audience.value !== 'group' || !!audienceGroup.value || mode.value !== 'update'
  return true
})

function choose(m: Mode) {
  mode.value = m
  step.value = 2
}

async function publish() {
  publishing.value = true
  await new Promise(r => setTimeout(r, 600))
  const attachments = [
    ...(image.value ? [{ type: 'image' as const, url: image.value, name: 'goppa.jpg' }] : []),
    ...(linkDomain.value ? [{ type: 'link' as const, url: link.value, title: context.value || link.value, domain: linkDomain.value }] : []),
  ]
  const body = [text.value.trim(), context.value && !linkDomain.value ? `\n— ${context.value}` : ''].join('')
  let target = '/discover?tab=updates'

  if (mode.value === 'chat') {
    for (const id of recipients.value) {
      const cid = chat.startDirect(id)
      chat.send(cid, body, { attachments: attachments.length ? attachments : undefined })
      target = `/chats/${cid}`
    }
    if (recipients.value.length > 1) target = '/chats'
    toast.success('Goppa sent 🚀', `Delivered to ${recipients.value.length} Gappie${recipients.value.length > 1 ? 's' : ''}`)
  }
  else if (mode.value === 'group') {
    const g = groups.create({ name: groupName.value, description: context.value || `Started by ${user.value?.name}`, category: groupCategory.value, privacy: groupPrivacy.value, members: recipients.value, tags: [] })
    const cid = chat.ensureGroupConversation(g.id)
    if (body || attachments.length) chat.send(cid, body, { attachments: attachments.length ? attachments : undefined })
    target = `/chats/${cid}`
  }
  else {
    feed.publish({
      text: text.value.trim(),
      image: image.value ?? undefined,
      link: linkDomain.value ? { url: link.value, title: context.value || link.value, domain: linkDomain.value } : undefined,
      topic: topic.value || undefined,
      audience: audience.value,
      groupId: audience.value === 'group' ? audienceGroup.value : undefined,
    })
    toast.success('Your Goppa is live ✨', 'Watch the buzz roll in')
  }
  useBadges().trackGoppa()
  game.award(25, 'Started a Goppa')
  game.progress('first-goppa')
  game.progressChallenge('w1')
  publishing.value = false
  navigateTo(target)
}
</script>

<template>
  <div class="mx-auto max-w-5xl">
    <div class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p class="flex items-center gap-1.5 text-sm font-bold text-brand-600 dark:text-brand-300">
          <Sparkles class="h-4 w-4" /> Be the Goppa
        </p>
        <h1 class="font-display text-3xl font-extrabold tracking-tight">
          Start a Goppa
        </h1>
        <p class="mt-1 text-sm muted">
          A Goppa is the one who gets the conversation going. What's the buzz?
        </p>
      </div>
      <!-- stepper -->
      <ol class="flex items-center gap-2" aria-label="Progress">
        <li v-for="(s, i) in STEPS" :key="s" class="flex items-center gap-2">
          <span
            class="flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-bold transition"
            :class="step > i + 1 ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300' : step === i + 1 ? 'bg-brand-gradient text-white shadow-glow' : 'bg-ink-100 text-ink-400 dark:bg-white/5'"
            :aria-current="step === i + 1 ? 'step' : undefined"
          >
            <Check v-if="step > i + 1" class="h-3.5 w-3.5" />
            <span v-else>{{ i + 1 }}</span>
            <span class="hidden md:inline">{{ s }}</span>
          </span>
          <span v-if="i < STEPS.length - 1" class="h-px w-3 bg-ink-200 dark:bg-white/10 md:w-5" />
        </li>
      </ol>
    </div>

    <!-- STEP 1: type -->
    <div v-if="step === 1" class="grid gap-4 md:grid-cols-3">
      <button
        v-for="m in modes"
        :key="m.id"
        class="card group p-6 text-left transition hover:-translate-y-1 hover:shadow-lift"
        :class="mode === m.id ? 'ring-2 ring-brand-500' : ''"
        @click="choose(m.id)"
      >
        <span class="flex h-14 w-14 items-center justify-center rounded-3xl bg-gradient-to-br text-white shadow-lift transition group-hover:scale-110" :class="m.color">
          <component :is="m.icon" class="h-7 w-7" />
        </span>
        <h2 class="mt-5 font-display text-lg font-bold">
          {{ m.title }}
        </h2>
        <p class="mt-1 text-sm muted">
          {{ m.text }}
        </p>
        <span class="mt-5 inline-flex items-center gap-1 text-sm font-bold text-brand-600 dark:text-brand-300">Choose <ArrowRight class="h-4 w-4 transition group-hover:translate-x-1" /></span>
      </button>
    </div>

    <!-- STEP 2: compose -->
    <div v-else-if="step === 2" class="grid gap-6 lg:grid-cols-[1fr,320px]">
      <div class="card card-pad space-y-5">
        <!-- group details -->
        <template v-if="mode === 'group'">
          <div class="grid gap-4 sm:grid-cols-2">
            <div class="sm:col-span-2">
              <label class="label" for="gname">Group name</label>
              <input id="gname" v-model="groupName" class="input" maxlength="40" placeholder="e.g. Friday Night Spill ☕">
            </div>
            <div>
              <label class="label" for="gcat">Category</label>
              <select id="gcat" v-model="groupCategory" class="input">
                <option v-for="c in CATEGORIES" :key="c.id" :value="c.id">
                  {{ c.emoji }} {{ c.name }}
                </option>
              </select>
            </div>
            <div>
              <label class="label" for="gpriv">Privacy</label>
              <select id="gpriv" v-model="groupPrivacy" class="input">
                <option value="public">
                  🌍 Public
                </option>
                <option value="private">
                  🔒 Private
                </option>
                <option value="invite-only">
                  ✉️ Invite only
                </option>
              </select>
            </div>
          </div>
        </template>

        <!-- recipients -->
        <div v-if="mode !== 'update'">
          <label class="label">{{ mode === 'group' ? 'Add members (2+)' : 'Send to' }}</label>
          <div class="flex flex-wrap gap-2 rounded-2xl border border-ink-200 p-2 dark:border-white/10">
            <span v-for="u in selectedUsers" :key="u.id" class="flex items-center gap-1.5 rounded-full bg-brand-50 py-1 pl-1 pr-2 text-xs font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-brand-200">
              <UiAvatar :src="u.avatar" :name="u.name" size="xs" />{{ u.name.split(' ')[0] }}
              <button :aria-label="`Remove ${u.name}`" @click="toggleRecipient(u.id)"><X class="h-3 w-3" /></button>
            </span>
            <div class="relative min-w-[160px] flex-1">
              <Search class="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
              <input v-model="q" class="w-full bg-transparent py-1 pl-8 text-sm focus:outline-none" placeholder="Search Gappies…">
            </div>
          </div>
          <div class="scrollbar-thin mt-2 grid max-h-56 gap-1 overflow-y-auto sm:grid-cols-2">
            <button v-for="u in filtered" :key="u.id" class="flex items-center gap-2.5 rounded-xl p-2 text-left transition hover:bg-ink-50 dark:hover:bg-white/5" :class="recipients.includes(u.id) ? 'bg-brand-50 dark:bg-brand-500/10' : ''" @click="toggleRecipient(u.id)">
              <UiAvatar :src="u.avatar" :name="u.name" size="sm" :status="u.status" />
              <span class="flex-1 truncate text-sm font-medium">{{ u.name }}</span>
              <span class="flex h-5 w-5 items-center justify-center rounded-full border-2" :class="recipients.includes(u.id) ? 'border-brand-500 bg-brand-500 text-white' : 'border-ink-300 dark:border-ink-600'">
                <Check v-if="recipients.includes(u.id)" class="h-3 w-3" />
              </span>
            </button>
          </div>
        </div>

        <!-- message -->
        <div>
          <label class="label" for="gtext">{{ mode === 'update' ? 'What\'s the buzz?' : mode === 'group' ? 'Opening message (optional)' : 'Message' }}</label>
          <textarea id="gtext" v-model="text" rows="4" maxlength="600" class="input resize-none" :placeholder="mode === 'update' ? 'Spill it… (keep it kind, no real names in gossip 🙏)' : 'Say something to get things going…'" />
          <p class="mt-1 text-right text-[11px] muted">
            {{ text.length }}/600
          </p>
        </div>

        <!-- media + link -->
        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <p class="label">
              Image
            </p>
            <div v-if="image" class="relative overflow-hidden rounded-2xl">
              <img :src="image" alt="" class="h-36 w-full object-cover">
              <button class="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/50 text-white" aria-label="Remove image" @click="image = null">
                <X class="h-4 w-4" />
              </button>
            </div>
            <div v-else class="flex h-36 flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-ink-200 text-sm muted dark:border-white/10">
              <Image class="h-6 w-6" />
              <div class="flex gap-2">
                <button class="btn btn-secondary btn-sm" @click="fileInput?.click()">
                  <Upload class="h-3.5 w-3.5" /> Upload
                </button>
                <button class="btn btn-ghost btn-sm" @click="image = `https://picsum.photos/seed/goppa-${Date.now()}/900/560`">
                  Sample
                </button>
              </div>
              <input ref="fileInput" type="file" accept="image/*" class="hidden" @change="pickImage">
            </div>
          </div>
          <div class="space-y-4">
            <div>
              <label class="label" for="glink">Link</label>
              <div class="relative">
                <Link2 class="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                <input id="glink" v-model="link" class="input pl-11" placeholder="https://…">
              </div>
            </div>
            <div>
              <label class="label" for="gctx">{{ mode === 'group' ? 'Group description' : 'Context / description' }}</label>
              <input id="gctx" v-model="context" class="input" maxlength="140" :placeholder="mode === 'group' ? 'What is this group about?' : 'Add a little context (optional)'">
            </div>
          </div>
        </div>

        <div v-if="mode === 'update'">
          <p class="label">
            Topic (optional)
          </p>
          <div class="flex flex-wrap gap-2">
            <button v-for="t in TRENDING_TOPICS.slice(0, 6)" :key="t.id" class="chip" :class="topic === t.tag ? 'chip-active' : ''" @click="topic = topic === t.tag ? '' : t.tag">
              <Hash class="h-3 w-3" />{{ t.tag.slice(1) }}
            </button>
          </div>
        </div>
      </div>
      <aside class="space-y-4">
        <div class="card card-pad">
          <p class="section-title text-sm">
            Goppa tips
          </p>
          <ul class="mt-3 space-y-2 text-sm text-ink-600 dark:text-ink-300">
            <li>☕ Lead with the hook — first line matters.</li>
            <li>🙈 Blur names & faces in screenshots.</li>
            <li>💬 Ask a question to get replies.</li>
            <li>🏆 Goppas that spark kind replies earn XP. Spam doesn't.</li>
          </ul>
        </div>
      </aside>
    </div>

    <!-- STEP 3: audience & privacy -->
    <div v-else-if="step === 3" class="card card-pad mx-auto max-w-2xl space-y-6">
      <template v-if="mode === 'update'">
        <div>
          <p class="section-title">
            Who can see this?
          </p>
          <div class="mt-3 grid gap-2 sm:grid-cols-2">
            <button v-for="a in audiences" :key="a.id" class="flex items-center gap-3 rounded-2xl border-2 p-3.5 text-left transition" :class="audience === a.id ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/10' : 'border-ink-200 hover:border-ink-300 dark:border-white/10'" @click="audience = a.id">
              <span class="flex h-10 w-10 items-center justify-center rounded-xl" :class="audience === a.id ? 'bg-brand-500 text-white' : 'bg-ink-100 dark:bg-white/5'">
                <component :is="a.icon" class="h-5 w-5" />
              </span>
              <span>
                <span class="block text-sm font-bold">{{ a.label }}</span>
                <span class="block text-xs muted">{{ a.hint }}</span>
              </span>
            </button>
          </div>
          <select v-if="audience === 'group'" v-model="audienceGroup" class="input mt-3" aria-label="Choose group">
            <option value="" disabled>
              Choose one of your groups…
            </option>
            <option v-for="g in groups.joined.value" :key="g.id" :value="g.id">
              {{ g.name }}
            </option>
          </select>
        </div>
        <div class="divide-y divide-ink-100 dark:divide-white/5">
          <UiToggle v-model="allowComments" label="Allow comments" hint="People in the audience can reply" />
          <UiToggle v-model="allowShares" label="Allow sharing" hint="Others can forward this Goppa" />
        </div>
      </template>
      <template v-else>
        <div>
          <p class="section-title">
            Privacy
          </p>
          <p class="mt-1 text-sm muted">
            {{ mode === 'chat'
              ? `Your Goppa will be sent privately to ${recipients.length} Gappie${recipients.length > 1 ? 's' : ''}, each as a separate conversation.`
              : `"${groupName}" will be a ${groupPrivacy.replace('-', ' ')} group with ${recipients.length + 1} members. You'll be the owner.` }}
          </p>
        </div>
        <div class="divide-y divide-ink-100 dark:divide-white/5">
          <UiToggle v-model="allowShares" label="Allow forwarding" hint="Recipients can forward your message" />
          <UiToggle v-model="allowComments" :label="mode === 'group' ? 'Members can invite others' : 'Allow replies'" hint="You can change this later" />
        </div>
      </template>
    </div>

    <!-- STEP 4: preview -->
    <div v-else class="mx-auto max-w-xl space-y-4">
      <p class="flex items-center gap-2 text-sm font-semibold muted">
        <Eye class="h-4 w-4" /> Preview — this is how others will see it
      </p>
      <article v-if="mode === 'update'" class="card overflow-hidden">
        <div class="flex items-center gap-3 p-4">
          <UiAvatar :src="user?.avatar" :name="user?.name ?? ''" size="md" />
          <div>
            <p class="text-sm font-bold">
              {{ user?.name }}
            </p>
            <p class="text-xs muted">
              Just now · {{ audiences.find(a => a.id === audience)?.label }}{{ audience === 'group' ? ` · ${groups.byId(audienceGroup)?.name}` : '' }}
            </p>
          </div>
        </div>
        <p class="whitespace-pre-line px-4 pb-3 text-[15px]">
          {{ text }} <span v-if="topic" class="font-semibold text-brand-600">{{ topic }}</span>
        </p>
        <p v-if="context && !linkDomain" class="px-4 pb-3 text-sm italic muted">
          {{ context }}
        </p>
        <img v-if="image" :src="image" alt="" class="max-h-80 w-full object-cover">
        <div v-if="linkDomain" class="m-4 flex items-center gap-2 rounded-2xl border border-ink-200 p-3 text-sm dark:border-white/10">
          <Link2 class="h-4 w-4" /><span class="font-semibold">{{ context || link }}</span><span class="ml-auto text-xs muted">{{ linkDomain }}</span>
        </div>
      </article>
      <div v-else class="card card-pad">
        <div class="mb-4 flex items-center gap-2">
          <div class="flex -space-x-2">
            <UiAvatar v-for="u in selectedUsers.slice(0, 5)" :key="u.id" :src="u.avatar" :name="u.name" size="sm" ring />
          </div>
          <p class="text-sm font-semibold">
            {{ mode === 'group' ? groupName : selectedUsers.map(u => u.name.split(' ')[0]).join(', ') }}
          </p>
        </div>
        <div class="flex justify-end">
          <div class="max-w-[85%] rounded-3xl rounded-br-lg bg-brand-gradient px-4 py-2.5 text-white">
            <img v-if="image" :src="image" alt="" class="-mx-1.5 mb-2 max-h-48 w-[calc(100%+12px)] rounded-2xl object-cover">
            <p class="text-sm">
              {{ text || (mode === 'group' ? `You created "${groupName}"` : '') }}
            </p>
            <p v-if="linkDomain" class="mt-1 text-xs text-white/80">
              🔗 {{ linkDomain }}
            </p>
          </div>
        </div>
      </div>
      <p class="rounded-2xl bg-zest-50 p-3 text-center text-sm font-semibold text-zest-700 dark:bg-zest-500/10 dark:text-zest-300">
        ✨ Publishing earns +25 XP and progress toward "Start 3 Goppas"
      </p>
    </div>

    <!-- nav -->
    <div v-if="step > 1" class="mx-auto mt-6 flex max-w-5xl items-center justify-between">
      <button class="btn btn-secondary" @click="step--">
        <ArrowLeft class="h-4 w-4" /> Back
      </button>
      <button v-if="step < 4" class="btn btn-primary" :disabled="!canNext" @click="step++">
        Continue <ArrowRight class="h-4 w-4" />
      </button>
      <button v-else class="btn btn-primary btn-lg" :disabled="publishing" @click="publish">
        <Send class="h-4 w-4" /> {{ publishing ? 'Publishing…' : 'Publish Goppa' }}
      </button>
    </div>
  </div>
</template>
