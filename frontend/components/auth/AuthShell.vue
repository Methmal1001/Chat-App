<script setup lang="ts">
import { USERS } from '~/data/users'

defineProps<{ title: string, subtitle: string }>()
const bubbles = [
  { u: USERS[0]!, text: 'Did you finish episode 12?? 😭', cls: 'left-10 top-[22%]' },
  { u: USERS[9]!, text: 'New kottu spot — 9/10 already 🍤', cls: 'right-8 top-[42%]' },
  { u: USERS[4]!, text: 'Guest list is locked 🎉', cls: 'left-16 top-[62%]' },
]
</script>

<template>
  <div class="grid min-h-dvh lg:grid-cols-[1.05fr,1fr]">
    <!-- brand side -->
    <div class="relative hidden overflow-hidden bg-brand-gradient p-12 text-white lg:flex lg:flex-col">
      <div class="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,.18),transparent_45%)]" />
      <NuxtLink to="/" class="relative">
        <GapporaLogo :size="42" tone="dark" tagline />
      </NuxtLink>
      <div class="relative flex-1">
        <div
          v-for="(b, i) in bubbles"
          :key="i"
          class="absolute flex max-w-xs animate-float items-end gap-2"
          :class="b.cls"
          :style="{ animationDelay: `${i * 1.2}s` }"
        >
          <UiAvatar :src="b.u.avatar" :name="b.u.name" size="md" ring />
          <div class="rounded-2xl rounded-bl-md bg-white/95 px-4 py-2.5 text-sm font-medium text-ink-800 shadow-lift">
            <p class="text-[11px] font-bold text-brand-600">
              {{ b.u.name }}
            </p>
            {{ b.text }}
          </div>
        </div>
      </div>
      <div class="relative">
        <p class="font-display text-3xl font-extrabold leading-tight">
          Where every conversation<br>finds its crowd.
        </p>
        <p class="mt-2 text-white/75">
          Chat with Gappies · Join Tooping groups · Earn badges for good vibes
        </p>
      </div>
    </div>

    <!-- form side -->
    <div class="flex flex-col bg-white px-5 py-8 dark:bg-ink-950 sm:px-10">
      <NuxtLink to="/" class="lg:hidden">
        <GapporaLogo :size="36" />
      </NuxtLink>
      <div class="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
        <h1 class="font-display text-3xl font-extrabold tracking-tight text-ink-900 dark:text-white">
          {{ title }}
        </h1>
        <p class="mt-2 muted">
          {{ subtitle }}
        </p>
        <div class="mt-8">
          <slot />
        </div>
      </div>
      <p class="text-center text-xs muted">
        Phase 1 prototype · mock authentication · no data leaves your browser
      </p>
    </div>
  </div>
</template>
