const PUBLIC = ['/login', '/register']

export default defineNuxtRouteMiddleware((to) => {
  const { isAuthenticated } = useAuth()
  const isPublic = PUBLIC.includes(to.path)
  if (!isAuthenticated.value && !isPublic) {
    const next = to.path === '/' || to.path === '/home' || to.path === '/chats' ? undefined : to.fullPath
    return navigateTo({ path: '/login', query: next ? { next } : {} })
  }
  if (isAuthenticated.value && isPublic) return navigateTo('/chats')
})
