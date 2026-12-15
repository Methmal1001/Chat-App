import { ref, watch, effectScope, type Ref } from 'vue'

/**
 * Phase 1 local state: a ref that is mirrored to localStorage.
 * Stores are module-level singletons (the app runs client-side only),
 * so they can be used safely from timers and callbacks.
 * Phase 2 replaces these with API-backed stores.
 */
const PREFIX = 'gappora:v1:'
const scope = effectScope(true)

export function persistedRef<T>(key: string, init: () => T): Ref<T> {
  let initial: T
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(PREFIX + key) : null
    initial = raw ? (JSON.parse(raw) as T) : init()
  }
  catch {
    initial = init()
  }
  const state = ref(initial) as Ref<T>
  scope.run(() => {
    watch(state, (v) => {
      try {
        localStorage.setItem(PREFIX + key, JSON.stringify(v))
      }
      catch { /* storage full / private mode – ignore in prototype */ }
    }, { deep: true })
  })
  return state
}

/** Wipe every persisted demo store (Settings → Reset demo data). */
export function resetDemoData() {
  Object.keys(localStorage)
    .filter(k => k.startsWith(PREFIX))
    .forEach(k => localStorage.removeItem(k))
}
