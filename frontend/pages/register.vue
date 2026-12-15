<script setup lang="ts">
import { computed, ref } from 'vue'
import { ArrowLeft, LoaderCircle, Check } from 'lucide-vue-next'
import type { CategoryId } from '~/types'
import { CATEGORIES } from '~/data/categories'

definePageMeta({ layout: 'blank' })
const { register } = useAuth()
const toast = useToast()

const step = ref<1 | 2>(1)
const form = ref({ name: '', username: '', email: '', password: '', agree: false })
const interests = ref<CategoryId[]>(['technology', 'food', 'gossip'])
const loading = ref(false)
const errors = ref<Record<string, string>>({})

const strength = computed(() => {
  const p = form.value.password
  let s = 0
  if (p.length >= 8) s++
  if (/[A-Z]/.test(p)) s++
  if (/\d/.test(p)) s++
  if (/[^A-Za-z0-9]/.test(p)) s++
  return s
})

function next() {
  const e: Record<string, string> = {}
  if (form.value.name.trim().length < 2) e.name = 'Tell us your name'
  if (!/^[a-z0-9._]{3,20}$/i.test(form.value.username)) e.username = '3–20 letters, numbers, dots or underscores'
  if (!/^\S+@\S+\.\S+$/.test(form.value.email)) e.email = 'Enter a valid email'
  if (form.value.password.length < 6) e.password = 'At least 6 characters'
  if (!form.value.agree) e.agree = 'Please accept the community guidelines'
  errors.value = e
  if (!Object.keys(e).length) step.value = 2
}

function toggle(id: CategoryId) {
  interests.value = interests.value.includes(id) ? interests.value.filter(i => i !== id) : [...interests.value, id]
}

async function finish() {
  loading.value = true
  await register({ ...form.value, interests: interests.value })
  loading.value = false
  toast.success(`Welcome to Gappora, ${form.value.name.split(' ')[0]}! 🎉`, 'We picked some groups for you')
  navigateTo('/discover')
}
</script>

<template>
  <AuthShell :title="step === 1 ? 'Join the buzz' : 'What are you into?'" :subtitle="step === 1 ? 'Create your Gappora account in under a minute.' : 'Pick at least 3 interests so we can suggest the right communities.'">
    <div class="mb-6 flex gap-2">
      <span class="h-1.5 flex-1 rounded-full bg-brand-500" />
      <span class="h-1.5 flex-1 rounded-full transition" :class="step === 2 ? 'bg-brand-500' : 'bg-ink-200 dark:bg-white/10'" />
    </div>

    <form v-if="step === 1" class="space-y-4" novalidate @submit.prevent="next">
      <div class="grid gap-4 sm:grid-cols-2">
        <div>
          <label for="name" class="label">Full name</label>
          <input id="name" v-model="form.name" class="input" placeholder="Ishara Fernando" autocomplete="name">
          <p v-if="errors.name" class="mt-1 text-xs text-coral-500">
            {{ errors.name }}
          </p>
        </div>
        <div>
          <label for="username" class="label">Username</label>
          <div class="relative">
            <span class="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-ink-400">@</span>
            <input id="username" v-model="form.username" class="input pl-8" placeholder="ishara">
          </div>
          <p v-if="errors.username" class="mt-1 text-xs text-coral-500">
            {{ errors.username }}
          </p>
        </div>
      </div>
      <div>
        <label for="remail" class="label">Email</label>
        <input id="remail" v-model="form.email" type="email" class="input" placeholder="you@example.com" autocomplete="email">
        <p v-if="errors.email" class="mt-1 text-xs text-coral-500">
          {{ errors.email }}
        </p>
      </div>
      <div>
        <label for="rpass" class="label">Password</label>
        <input id="rpass" v-model="form.password" type="password" class="input" autocomplete="new-password">
        <div class="mt-2 flex gap-1">
          <span v-for="i in 4" :key="i" class="h-1 flex-1 rounded-full transition" :class="i <= strength ? ['bg-coral-500', 'bg-zest-400', 'bg-sky-500', 'bg-emerald-500'][strength - 1] : 'bg-ink-200 dark:bg-white/10'" />
        </div>
        <p v-if="errors.password" class="mt-1 text-xs text-coral-500">
          {{ errors.password }}
        </p>
      </div>
      <label class="flex items-start gap-2.5 text-sm text-ink-600 dark:text-ink-300">
        <input v-model="form.agree" type="checkbox" class="mt-0.5 h-4 w-4 rounded accent-brand-500">
        I agree to keep it kind and follow the Gappora community guidelines.
      </label>
      <p v-if="errors.agree" class="-mt-2 text-xs text-coral-500">
        {{ errors.agree }}
      </p>
      <button type="submit" class="btn btn-primary btn-lg w-full">
        Continue
      </button>
    </form>

    <div v-else>
      <div class="flex flex-wrap gap-2">
        <button
          v-for="c in CATEGORIES"
          :key="c.id"
          type="button"
          class="chip !px-3.5 !py-2 !text-sm"
          :class="interests.includes(c.id) ? 'chip-active' : ''"
          :aria-pressed="interests.includes(c.id)"
          @click="toggle(c.id)"
        >
          <span>{{ c.emoji }}</span>{{ c.name }}
          <Check v-if="interests.includes(c.id)" class="h-3.5 w-3.5" />
        </button>
      </div>
      <p class="mt-4 text-sm muted">
        {{ interests.length }} selected
      </p>
      <div class="mt-6 flex gap-3">
        <button class="btn btn-secondary btn-lg" @click="step = 1">
          <ArrowLeft class="h-5 w-5" />
        </button>
        <button class="btn btn-primary btn-lg flex-1" :disabled="interests.length < 3 || loading" @click="finish">
          <LoaderCircle v-if="loading" class="h-5 w-5 animate-spin" />
          {{ loading ? 'Setting things up…' : 'Enter Gappora' }}
        </button>
      </div>
    </div>

    <p class="mt-8 text-center text-sm muted">
      Already have an account?
      <NuxtLink to="/login" class="font-bold text-brand-600 hover:underline dark:text-brand-300">
        Sign in
      </NuxtLink>
    </p>
  </AuthShell>
</template>
