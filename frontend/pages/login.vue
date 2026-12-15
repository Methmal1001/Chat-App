<script setup lang="ts">
import { ref } from 'vue'
import { Eye, EyeOff, LoaderCircle, Mail, Lock, Smartphone } from 'lucide-vue-next'

definePageMeta({ layout: 'blank' })
const { login } = useAuth()
const route = useRoute()
const toast = useToast()

const email = ref('ishara@gappora.app')
const password = ref('demo1234')
const show = ref(false)
const loading = ref(false)
const error = ref('')

async function submit() {
  error.value = ''
  if (!/^\S+@\S+\.\S+$/.test(email.value)) {
    error.value = 'Please enter a valid email address.'
    return
  }
  if (password.value.length < 6) {
    error.value = 'Password must be at least 6 characters.'
    return
  }
  loading.value = true
  await login(email.value, password.value)
  loading.value = false
  toast.success('Welcome back! 👋', 'Your Gappies missed you')
  navigateTo((route.query.next as string) || '/chats')
}
function social(name: string) {
  toast.info(`${name} sign-in`, 'Social login arrives in Phase 2 — using demo account')
  submit()
}
</script>

<template>
  <AuthShell title="Welcome back" subtitle="Sign in to catch up on the buzz.">
    <form class="space-y-4" novalidate @submit.prevent="submit">
      <div>
        <label for="email" class="label">Email</label>
        <div class="relative">
          <Mail class="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input id="email" v-model="email" type="email" autocomplete="email" class="input pl-11" placeholder="you@example.com">
        </div>
      </div>
      <div>
        <div class="flex items-center justify-between">
          <label for="password" class="label">Password</label>
          <button type="button" class="mb-1.5 text-xs font-semibold text-brand-600 hover:underline dark:text-brand-300" @click="toast.info('Password reset', 'A reset link would be emailed in Phase 2')">
            Forgot password?
          </button>
        </div>
        <div class="relative">
          <Lock class="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input id="password" v-model="password" :type="show ? 'text' : 'password'" autocomplete="current-password" class="input pl-11 pr-11">
          <button type="button" class="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-ink-400 hover:text-ink-700" :aria-label="show ? 'Hide password' : 'Show password'" @click="show = !show">
            <component :is="show ? EyeOff : Eye" class="h-4 w-4" />
          </button>
        </div>
      </div>
      <p v-if="error" class="rounded-xl bg-coral-50 px-3 py-2 text-sm font-medium text-coral-600 dark:bg-coral-500/10" role="alert">
        {{ error }}
      </p>
      <button type="submit" class="btn btn-primary btn-lg w-full" :disabled="loading">
        <LoaderCircle v-if="loading" class="h-5 w-5 animate-spin" />
        {{ loading ? 'Signing in…' : 'Sign in' }}
      </button>
      <p class="rounded-xl bg-brand-50 px-3 py-2 text-center text-xs text-brand-700 dark:bg-brand-500/10 dark:text-brand-200">
        Demo: any email + password (6+ chars) works.
      </p>
    </form>

    <div class="my-6 flex items-center gap-3 text-xs font-semibold muted">
      <span class="h-px flex-1 bg-ink-200 dark:bg-white/10" /> or continue with <span class="h-px flex-1 bg-ink-200 dark:bg-white/10" />
    </div>
    <div class="grid grid-cols-2 gap-3">
      <button class="btn btn-outline" @click="social('Google')">
        <span class="font-display text-base font-extrabold text-[#4285F4]">G</span> Google
      </button>
      <button class="btn btn-outline" @click="social('Phone')">
        <Smartphone class="h-4 w-4" /> Phone
      </button>
    </div>
    <p class="mt-8 text-center text-sm muted">
      New to Gappora?
      <NuxtLink to="/register" class="font-bold text-brand-600 hover:underline dark:text-brand-300">
        Create an account
      </NuxtLink>
    </p>
  </AuthShell>
</template>
