import { TEXT_SIZES } from '~/composables/useSettings'

/** Applies persisted appearance preferences to <html>. */
export default defineNuxtPlugin(() => {
  const { settings } = useSettings()
  watch(
    () => settings.value.appearance.reduceMotion,
    on => document.documentElement.classList.toggle('reduce-motion', on),
    { immediate: true },
  )
  watch(
    () => settings.value.appearance.textSize ?? 'normal',
    (size) => {
      const px = TEXT_SIZES.find(s => s.id === size)?.px ?? 16
      document.documentElement.style.fontSize = `${px}px`
    },
    { immediate: true },
  )
})
