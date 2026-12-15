<script setup lang="ts">
import { onMounted, ref } from 'vue'

/**
 * Opening splash: animated logo + tagline.
 * Shown once per browser session (sessionStorage), ~1.8s, tap to skip.
 */
const KEY = 'gappora:splash-seen'
const show = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined

function hide() {
  show.value = false
  if (timer) clearTimeout(timer)
}

onMounted(() => {
  if (sessionStorage.getItem(KEY)) return
  sessionStorage.setItem(KEY, '1')
  show.value = true
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  timer = setTimeout(hide, reduce ? 900 : 1800)
})
</script>

<template>
  <Transition name="splash">
    <div
      v-if="show"
      class="fixed inset-0 z-[100] flex cursor-pointer flex-col items-center justify-center bg-brand-gradient text-white"
      role="status"
      aria-label="Gappora is opening"
      data-testid="splash"
      @click="hide"
    >
      <div class="splash-mark rounded-[28px] bg-white/15 p-3 shadow-glow backdrop-blur">
        <GapporaMark :size="104" />
      </div>
      <h1 class="splash-word mt-6 font-display text-5xl font-extrabold tracking-tight">
        Gappora
      </h1>
      <p class="splash-tag mt-2 text-lg font-medium text-white/85">
        Share the buzz. Find your people.
      </p>
      <div class="splash-dots mt-10 flex gap-2" aria-hidden="true">
        <span v-for="i in 3" :key="i" class="h-2.5 w-2.5 animate-typing rounded-full bg-white/90" :style="{ animationDelay: `${i * 0.15}s` }" />
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.splash-mark { animation: splash-pop .7s cubic-bezier(.2, 1.4, .4, 1) both; }
.splash-word { animation: splash-up .5s .35s ease-out both; }
.splash-tag { animation: splash-up .5s .55s ease-out both; }
.splash-dots { animation: splash-up .4s .8s ease-out both; }
@keyframes splash-pop {
  0% { transform: scale(.3) rotate(-12deg); opacity: 0; }
  100% { transform: scale(1) rotate(0); opacity: 1; }
}
@keyframes splash-up {
  0% { transform: translateY(14px); opacity: 0; }
  100% { transform: translateY(0); opacity: 1; }
}
.splash-leave-active { transition: opacity .45s ease, transform .45s ease; }
.splash-leave-to { opacity: 0; transform: scale(1.06); }
@media (prefers-reduced-motion: reduce) {
  .splash-mark, .splash-word, .splash-tag, .splash-dots { animation: none; }
}
</style>
