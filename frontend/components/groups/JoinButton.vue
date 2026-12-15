<script setup lang="ts">
import { computed } from 'vue'
import { Clock, Lock, MessageCircle, Plus } from 'lucide-vue-next'
import type { Group } from '~/types'

const props = withDefaults(defineProps<{ group: Group, size?: 'sm' | 'md', block?: boolean }>(), { size: 'sm' })
const groups = useGroups()
const chat = useChat()
const state = computed(() => {
  if (groups.isJoined(props.group.id)) return 'joined'
  if (groups.isRequested(props.group.id)) return 'requested'
  if (props.group.privacy === 'invite-only') return 'invite'
  return 'join'
})
function openChat() {
  const id = chat.ensureGroupConversation(props.group.id)
  navigateTo(`/chats/${id}`)
}
</script>

<template>
  <button
    v-if="state === 'joined'"
    class="btn btn-secondary"
    :class="[size === 'sm' ? 'btn-sm' : '', block ? 'w-full' : '']"
    @click.stop="openChat"
  >
    <MessageCircle class="h-3.5 w-3.5" /> Open chat
  </button>
  <button
    v-else-if="state === 'requested'"
    class="btn btn-outline"
    :class="[size === 'sm' ? 'btn-sm' : '', block ? 'w-full' : '']"
    title="Cancel request"
    @click.stop="groups.cancelRequest(group.id)"
  >
    <Clock class="h-3.5 w-3.5" /> Requested
  </button>
  <button
    v-else-if="state === 'invite'"
    class="btn btn-outline"
    :class="[size === 'sm' ? 'btn-sm' : '', block ? 'w-full' : '']"
    @click.stop="groups.join(group.id)"
  >
    <Lock class="h-3.5 w-3.5" /> Invite only
  </button>
  <button
    v-else
    class="btn btn-primary"
    :class="[size === 'sm' ? 'btn-sm' : '', block ? 'w-full' : '']"
    @click.stop="groups.join(group.id)"
  >
    <component :is="group.privacy === 'private' ? Lock : Plus" class="h-3.5 w-3.5" />
    {{ group.privacy === 'private' ? 'Request to join' : 'Join' }}
  </button>
</template>
