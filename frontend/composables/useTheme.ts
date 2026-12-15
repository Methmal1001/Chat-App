import { ref, watch } from 'vue'

const KEY = 'gappora:theme'
const isDark = ref(typeof document !== 'undefined' && document.documentElement.classList.contains('dark'))

watch(isDark, (dark) => {
  document.documentElement.classList.toggle('dark', dark)
  try { localStorage.setItem(KEY, dark ? 'dark' : 'light') }
  catch { /* ignore */ }
})

export function useTheme() {
  return {
    isDark,
    toggle: () => { isDark.value = !isDark.value },
    set: (mode: 'light' | 'dark') => { isDark.value = mode === 'dark' },
  }
}
