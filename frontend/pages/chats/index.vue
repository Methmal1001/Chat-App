<script setup lang="ts">
import { Sparkles, ShieldCheck, Lock } from 'lucide-vue-next'

definePageMeta({ title: 'Chats', fullHeight: true })
</script>

<template>
  <div class="flex h-full w-full flex-col items-center justify-center bg-ink-50 px-6 text-center dark:bg-ink-950">
    <div class="relative">
      <div class="absolute inset-0 animate-pulse rounded-full bg-brand-gradient opacity-25 blur-3xl" />
      <GapporaMark :size="88" class="relative" />
    </div>
    <h2 class="mt-6 font-display text-2xl font-extrabold">
      Choose a chat
    </h2>
    <p class="mt-2 max-w-sm text-base muted">
      Tap a chat on the left to start talking, or start a new one.
    </p>
    <NuxtLink to="/goppa" class="btn btn-primary mt-6">
      <Sparkles class="h-4 w-4" /> Start a Goppa
    </NuxtLink>
    <div class="mt-10 flex flex-wrap items-center justify-center gap-4 text-xs muted">
      <span class="flex items-center gap-1.5"><Lock class="h-3.5 w-3.5" /> Private by default</span>
      <span class="flex items-center gap-1.5"><ShieldCheck class="h-3.5 w-3.5" /> No ads inside conversations</span>
    </div>
  </div>
</template>
