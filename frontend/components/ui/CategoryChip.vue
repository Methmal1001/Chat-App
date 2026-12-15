<script setup lang="ts">
import type { CategoryId } from '~/types'
import { categoryById } from '~/data/categories'

defineProps<{ id: CategoryId }>()
</script>

<template>
  <span class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold" :class="categoryById(id).color">
    <span aria-hidden="true">{{ categoryById(id).emoji }}</span>{{ categoryById(id).name }}
  </span>
</template>
