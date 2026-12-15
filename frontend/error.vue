<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const notFound = props.error.statusCode === 404
</script>

<template>
  <div class="flex min-h-dvh flex-col items-center justify-center bg-ink-50 px-6 text-center dark:bg-ink-950">
    <GapporaMark :size="72" />
    <p class="mt-6 font-display text-6xl font-extrabold text-gradient">
      {{ error.statusCode }}
    </p>
    <h1 class="mt-2 font-display text-2xl font-bold text-ink-900 dark:text-white">
      {{ notFound ? 'This page went quiet' : 'Something went wrong' }}
    </h1>
    <p class="mt-2 max-w-sm text-sm text-ink-500">
      {{ notFound ? 'The buzz moved somewhere else. Let\'s get you back to your people.' : error.message }}
    </p>
    <button class="btn btn-primary mt-6" @click="clearError({ redirect: '/chats' })">
      Back to Gappora
    </button>
  </div>
</template>
