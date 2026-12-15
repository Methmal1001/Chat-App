/**
 * Phase 1 only: simulates "real-time" activity so the prototype feels alive.
 * Every ~75 s an online Gappy sends you a message (toggle in Settings → Chat).
 * Phase 2 replaces this with a WebSocket / SignalR connection.
 */
export default defineNuxtPlugin(() => {
  const { isAuthenticated } = useAuth()
  const { settings } = useSettings()
  const chat = useChat()

  setInterval(() => {
    if (!isAuthenticated.value || !settings.value.chat.simulateLiveActivity) return
    if (document.hidden) return
    chat.simulateIncoming()
  }, 75_000)
})
