<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { UserRound, Lock, Bell, MessageCircle, Palette, Ban, Megaphone, ShieldCheck, Sun, Moon, Monitor, LogOut, RotateCcw, Smartphone, Laptop } from 'lucide-vue-next'
import type { Advertisement } from '~/types'
import { TEXT_SIZES } from '~/composables/useSettings'

definePageMeta({ title: 'Settings' })
const route = useRoute()
const { settings } = useSettings()
const { isDark, set } = useTheme()
const { user, logout, updateProfile } = useAuth()
const gappies = useGappies()
const notifications = useNotifications()
const ads = useAds()
const toast = useToast()
const confirm = useConfirm()

const sections = [
  { id: 'account', label: 'Account', icon: UserRound },
  { id: 'privacy', label: 'Privacy', icon: Lock },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'chat', label: 'Chat', icon: MessageCircle },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'blocked', label: 'Blocked users', icon: Ban },
  { id: 'ads', label: 'Ad preferences', icon: Megaphone },
  { id: 'security', label: 'Security', icon: ShieldCheck },
]
const active = ref((route.query.s as string) || 'account')
watch(() => route.query.s, v => v && (active.value = v as string))
const current = computed(() => sections.find(s => s.id === active.value)!)

const username = ref(user.value?.username ?? '')
function saveAccount() {
  updateProfile({ username: username.value })
  toast.success('Account details saved')
}
const adCategories: { id: Advertisement['category'], label: string }[] = [
  { id: 'technology', label: 'Technology products' },
  { id: 'shopping', label: 'Online shopping' },
  { id: 'events', label: 'Events' },
  { id: 'restaurants', label: 'Restaurants & food' },
  { id: 'entertainment', label: 'Entertainment' },
  { id: 'education', label: 'Education & courses' },
]
const sessions = [
  { device: 'Chrome on Windows', where: 'Colombo, LK', when: 'Active now', icon: Laptop, current: true },
  { device: 'Gappora for Android', where: 'Colombo, LK', when: '2 hours ago', icon: Smartphone },
]
const FONT_SIZES = ['sm', 'md', 'lg'] as const
function matchSystem() {
  set(matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
}
async function reset() {
  if (await confirm.ask({ title: 'Reset demo data?', message: 'All chats, groups, XP and settings return to the original sample data.', confirmText: 'Reset', danger: true })) {
    resetDemoData()
    location.href = '/chats'
  }
}
async function signOut() {
  if (await confirm.ask({ title: 'Sign out?', confirmText: 'Sign out' })) {
    logout()
    navigateTo('/login')
  }
}
async function deleteAccount() {
  await confirm.ask({ title: 'Delete account?', message: 'In Phase 2 this would permanently delete your account after a 30-day grace period. Nothing is deleted in the prototype.', confirmText: 'I understand', danger: true })
}
</script>

<template>
  <div class="mx-auto max-w-5xl">
    <h1 class="font-display text-3xl font-extrabold tracking-tight">
      Settings
    </h1>
    <div class="mt-6 grid gap-6 md:grid-cols-[220px,1fr]">
      <!-- section nav -->
      <nav class="no-scrollbar -mx-4 flex gap-1 overflow-x-auto px-4 md:mx-0 md:flex-col md:px-0" aria-label="Settings sections">
        <button
          v-for="s in sections"
          :key="s.id"
          class="flex shrink-0 items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold transition"
          :class="active === s.id ? 'bg-white text-brand-700 shadow-soft dark:bg-white/10 dark:text-white' : 'text-ink-500 hover:bg-ink-100 dark:text-ink-400 dark:hover:bg-white/5'"
          @click="active = s.id"
        >
          <component :is="s.icon" class="h-4 w-4" /> {{ s.label }}
        </button>
        <div class="hidden h-px bg-ink-200 dark:bg-white/5 md:my-2 md:block" />
        <button class="flex shrink-0 items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold text-coral-600 hover:bg-coral-50 dark:hover:bg-coral-500/10" @click="signOut">
          <LogOut class="h-4 w-4" /> Sign out
        </button>
      </nav>

      <section class="card card-pad min-h-[420px]">
        <h2 class="flex items-center gap-2 font-display text-xl font-bold">
          <component :is="current.icon" class="h-5 w-5 text-brand-500" /> {{ current.label }}
        </h2>

        <!-- ACCOUNT -->
        <div v-if="active === 'account'" class="mt-5 space-y-4">
          <div class="grid gap-4 sm:grid-cols-2">
            <div>
              <label class="label" for="s-user">Username</label>
              <div class="relative">
                <span class="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-ink-400">@</span>
                <input id="s-user" v-model="username" class="input pl-8">
              </div>
            </div>
            <div>
              <label class="label" for="s-email">Email</label>
              <input id="s-email" v-model="settings.account.email" type="email" class="input">
            </div>
            <div>
              <label class="label" for="s-phone">Phone</label>
              <input id="s-phone" v-model="settings.account.phone" class="input">
            </div>
            <div>
              <label class="label" for="s-lang">Language</label>
              <select id="s-lang" v-model="settings.account.language" class="input">
                <option>English</option>
                <option>සිංහල (Sinhala)</option>
                <option>தமிழ் (Tamil)</option>
              </select>
            </div>
          </div>
          <div class="flex justify-end">
            <button class="btn btn-primary" @click="saveAccount">
              Save changes
            </button>
          </div>
          <div class="mt-6 rounded-2xl border border-coral-200 p-4 dark:border-coral-500/20">
            <p class="font-bold text-coral-600">
              Danger zone
            </p>
            <div class="mt-3 flex flex-wrap gap-2">
              <button class="btn btn-outline btn-sm" @click="reset">
                <RotateCcw class="h-4 w-4" /> Reset demo data
              </button>
              <button class="btn btn-danger btn-sm" @click="deleteAccount">
                Delete account
              </button>
            </div>
          </div>
        </div>

        <!-- PRIVACY -->
        <div v-else-if="active === 'privacy'" class="mt-3">
          <div class="grid gap-4 py-3 sm:grid-cols-3">
            <div>
              <label class="label" for="p-vis">Profile visibility</label>
              <select id="p-vis" v-model="settings.privacy.profileVisibility" class="input">
                <option value="public">
                  Everyone
                </option>
                <option value="gappies">
                  Gappies only
                </option>
                <option value="private">
                  Only me
                </option>
              </select>
            </div>
            <div>
              <label class="label" for="p-msg">Who can message me</label>
              <select id="p-msg" v-model="settings.privacy.whoCanMessage" class="input">
                <option value="everyone">
                  Everyone
                </option>
                <option value="gappies">
                  Gappies only
                </option>
                <option value="nobody">
                  Nobody
                </option>
              </select>
            </div>
            <div>
              <label class="label" for="p-grp">Who can add me to groups</label>
              <select id="p-grp" v-model="settings.privacy.whoCanAddToGroups" class="input">
                <option value="everyone">
                  Everyone
                </option>
                <option value="gappies">
                  Gappies only
                </option>
                <option value="nobody">
                  Nobody
                </option>
              </select>
            </div>
          </div>
          <div class="divide-y divide-ink-100 dark:divide-white/5">
            <UiToggle v-model="settings.privacy.showOnlineStatus" label="Show online status" hint="Let Gappies see when you're online" />
            <UiToggle v-model="settings.privacy.showLastSeen" label="Show last seen" hint="If off, you won't see others' last seen either" />
            <UiToggle v-model="settings.privacy.discoverableByEmail" label="Discoverable by email" hint="People with your email can find you" />
          </div>
        </div>

        <!-- NOTIFICATIONS -->
        <div v-else-if="active === 'notifications'" class="mt-3 divide-y divide-ink-100 dark:divide-white/5">
          <UiToggle v-for="(meta, key) in NOTIFICATION_PREF_LABELS" :key="key" v-model="notifications.prefs.value[key]" :label="meta.label" :hint="meta.hint" />
        </div>

        <!-- CHAT -->
        <div v-else-if="active === 'chat'" class="mt-3">
          <div class="divide-y divide-ink-100 dark:divide-white/5">
            <UiToggle v-model="settings.chat.enterToSend" label="Enter to send" hint="Shift + Enter adds a new line" />
            <UiToggle v-model="settings.chat.readReceipts" label="Read receipts" hint="Show blue ticks when messages are read" />
            <UiToggle v-model="settings.chat.typingIndicators" label="Typing indicators" hint="Show when others are typing" />
            <UiToggle v-model="settings.chat.autoDownloadMedia" label="Auto-download media" hint="Photos load automatically on Wi-Fi" />
            <UiToggle v-model="settings.chat.inAppToasts" label="In-app message pop-ups" hint="Brief toast when a message arrives" />
            <UiToggle v-model="settings.chat.simulateLiveActivity" label="Simulated live activity (prototype)" hint="Gappies occasionally message you so the demo feels real-time" />
          </div>
          <div class="mt-4">
            <p class="label">
              Message text size
            </p>
            <div class="flex gap-2">
              <button v-for="s in FONT_SIZES" :key="s" class="chip" :class="settings.chat.fontSize === s ? 'chip-active' : ''" @click="settings.chat.fontSize = s">
                {{ { sm: 'Smaller', md: 'Standard', lg: 'Bigger' }[s] }}
              </button>
            </div>
          </div>
        </div>

        <!-- APPEARANCE -->
        <div v-else-if="active === 'appearance'" class="mt-5">
          <p class="label">
            Text size (whole app)
          </p>
          <div class="mb-6 grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Text size">
            <button
              v-for="t in TEXT_SIZES"
              :key="t.id"
              role="radio"
              :aria-checked="(settings.appearance.textSize ?? 'normal') === t.id"
              class="rounded-3xl border-2 px-4 py-3 text-left transition"
              :class="(settings.appearance.textSize ?? 'normal') === t.id ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/10' : 'border-ink-200 dark:border-white/10'"
              :data-testid="`text-${t.id}`"
              @click="settings.appearance.textSize = t.id"
            >
              <span class="block font-display font-extrabold" :style="{ fontSize: `${t.px + 6}px` }">Aa</span>
              <span class="text-sm font-bold">{{ t.label }}</span>
            </button>
          </div>

          <p class="label">
            Theme
          </p>
          <div class="grid gap-3 sm:grid-cols-3">
            <button class="rounded-3xl border-2 p-3 text-left transition" :class="!isDark ? 'border-brand-500' : 'border-ink-200 dark:border-white/10'" @click="set('light')">
              <div class="h-20 rounded-2xl bg-ink-50 p-2">
                <div class="h-3 w-12 rounded bg-white shadow" /><div class="mt-2 h-8 rounded-lg bg-white shadow" />
              </div>
              <p class="mt-2 flex items-center gap-1.5 text-sm font-bold">
                <Sun class="h-4 w-4" /> Light
              </p>
            </button>
            <button class="rounded-3xl border-2 p-3 text-left transition" :class="isDark ? 'border-brand-500' : 'border-ink-200 dark:border-white/10'" @click="set('dark')">
              <div class="h-20 rounded-2xl bg-ink-950 p-2">
                <div class="h-3 w-12 rounded bg-ink-800" /><div class="mt-2 h-8 rounded-lg bg-ink-850" />
              </div>
              <p class="mt-2 flex items-center gap-1.5 text-sm font-bold">
                <Moon class="h-4 w-4" /> Dark
              </p>
            </button>
            <button class="rounded-3xl border-2 border-ink-200 p-3 text-left transition dark:border-white/10" @click="matchSystem">
              <div class="flex h-20 overflow-hidden rounded-2xl">
                <div class="flex-1 bg-ink-50" /><div class="flex-1 bg-ink-950" />
              </div>
              <p class="mt-2 flex items-center gap-1.5 text-sm font-bold">
                <Monitor class="h-4 w-4" /> Match system
              </p>
            </button>
          </div>
          <div class="mt-4 divide-y divide-ink-100 dark:divide-white/5">
            <UiToggle v-model="settings.appearance.reduceMotion" label="Reduce motion" hint="Minimise animations (also follows your OS setting)" />
          </div>
          <div class="mt-4 flex items-center gap-4 rounded-2xl bg-ink-50 p-4 dark:bg-white/5">
            <GapporaLogo :size="34" />
            <span class="text-xs muted">Brand assets: /brand/gappora-logo-light.svg · /brand/gappora-logo-dark.svg · /favicon.svg</span>
          </div>
        </div>

        <!-- BLOCKED -->
        <div v-else-if="active === 'blocked'" class="mt-4">
          <div v-if="gappies.blockedUsers.value.length" class="space-y-2">
            <div v-for="u in gappies.blockedUsers.value" :key="u.id" class="flex items-center gap-3 rounded-2xl bg-ink-50 p-3 dark:bg-white/5">
              <UiAvatar :src="u.avatar" :name="u.name" size="md" />
              <span class="flex-1"><span class="block text-sm font-bold">{{ u.name }}</span><span class="text-xs muted">@{{ u.username }}</span></span>
              <button class="btn btn-outline btn-sm" @click="gappies.unblock(u.id)">
                Unblock
              </button>
            </div>
          </div>
          <UiEmpty v-else title="No blocked users" description="People you block can't message you or see your activity." emoji="🛡️" />
        </div>

        <!-- ADS -->
        <div v-else-if="active === 'ads'" class="mt-3">
          <p class="rounded-2xl bg-zest-50 p-3 text-sm text-zest-700 dark:bg-zest-500/10 dark:text-zest-200">
            Ads keep Gappora free. They're always labelled <span class="sponsored-label">Sponsored</span>, never appear between your chat messages, and never cover what you're typing.
          </p>
          <div class="mt-2 divide-y divide-ink-100 dark:divide-white/5">
            <UiToggle v-model="ads.state.value.personalized" label="Personalised ads" hint="Use your interests and group topics to pick relevant ads" />
          </div>
          <p class="label mt-4">
            Ad topics I'm happy to see
          </p>
          <div class="grid gap-x-6 sm:grid-cols-2">
            <UiToggle v-for="c in adCategories" :key="c.id" v-model="ads.state.value.categories[c.id]" :label="c.label" />
          </div>
          <div class="mt-4 flex items-center justify-between rounded-2xl bg-ink-50 p-3 text-sm dark:bg-white/5">
            <span>{{ ads.state.value.hidden.length }} hidden · {{ ads.state.value.reported.length }} reported ads</span>
            <button class="btn btn-ghost btn-sm" :disabled="!ads.state.value.hidden.length && !ads.state.value.reported.length" @click="ads.restoreHidden()">
              Restore
            </button>
          </div>
        </div>

        <!-- SECURITY -->
        <div v-else-if="active === 'security'" class="mt-3">
          <div class="divide-y divide-ink-100 dark:divide-white/5">
            <UiToggle v-model="settings.security.twoFactor" label="Two-factor authentication" hint="Require a code from your phone when signing in" />
            <UiToggle v-model="settings.security.loginAlerts" label="Login alerts" hint="Get notified about sign-ins from new devices" />
          </div>
          <button class="btn btn-outline btn-sm mt-3" @click="toast.info('Password change', 'Available when real authentication arrives in Phase 2')">
            Change password
          </button>
          <p class="label mt-6">
            Active sessions
          </p>
          <div class="space-y-2">
            <div v-for="s in sessions" :key="s.device" class="flex items-center gap-3 rounded-2xl bg-ink-50 p-3 dark:bg-white/5">
              <component :is="s.icon" class="h-5 w-5 text-ink-500" />
              <span class="flex-1"><span class="block text-sm font-bold">{{ s.device }}</span><span class="text-xs muted">{{ s.where }} · {{ s.when }}</span></span>
              <span v-if="s.current" class="text-xs font-bold text-emerald-500">This device</span>
              <button v-else class="btn btn-ghost btn-sm" @click="toast.success('Session signed out')">
                Sign out
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>
