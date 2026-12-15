<script setup lang="ts">
import { computed } from 'vue'

const route = useRoute()
const showPanel = computed(() => route.meta.rightPanel === true)
/** Full-height pages (chat) manage their own scrolling and hide the mobile bottom nav when a chat is open */
const fullHeight = computed(() => route.meta.fullHeight === true)
const hideMobileNav = computed(() => route.meta.hideMobileNav === true || (route.path.startsWith('/chats/') && !!route.params.id))
</script>

<template>
  <div class="flex min-h-dvh">
    <AppSidebar />
    <div class="flex min-w-0 flex-1 flex-col">
      <!-- on phones an open chat has its own header, so the app top bar steps aside -->
      <AppTopbar :title="route.meta.title as string | undefined" :class="hideMobileNav ? 'hidden md:block' : ''" />
      <div class="flex min-w-0 flex-1">
        <main
          class="min-w-0 flex-1"
          :class="fullHeight ? (hideMobileNav ? 'h-dvh overflow-hidden md:h-[calc(100dvh-4rem)]' : 'h-[calc(100dvh-4rem)] overflow-hidden') : ['px-4 pb-28 pt-5 sm:px-6 lg:pb-10', hideMobileNav ? '' : '']"
        >
          <slot />
        </main>
        <DiscoveryPanel v-if="showPanel" />
      </div>
    </div>
    <MobileBottomNav v-if="!hideMobileNav" />
  </div>
</template>
