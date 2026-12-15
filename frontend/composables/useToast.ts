import { ref } from 'vue'
import { uid } from '~/utils/time'

export type ToastType = 'success' | 'error' | 'info' | 'xp' | 'warning'

export interface Toast {
  id: string
  type: ToastType
  title: string
  description?: string
  action?: { label: string, onClick: () => void }
}

const toasts = ref<Toast[]>([])

function remove(id: string) {
  toasts.value = toasts.value.filter(t => t.id !== id)
}

function push(t: Omit<Toast, 'id'>, timeout = 3800) {
  const id = uid('t')
  toasts.value = [...toasts.value.slice(-3), { ...t, id }]
  if (timeout > 0) setTimeout(() => remove(id), timeout)
  return id
}

export function useToast() {
  return {
    toasts,
    remove,
    push,
    success: (title: string, description?: string) => push({ type: 'success', title, description }),
    error: (title: string, description?: string) => push({ type: 'error', title, description }),
    info: (title: string, description?: string) => push({ type: 'info', title, description }),
    warning: (title: string, description?: string) => push({ type: 'warning', title, description }),
    xp: (title: string, description?: string) => push({ type: 'xp', title, description }, 3000),
  }
}
