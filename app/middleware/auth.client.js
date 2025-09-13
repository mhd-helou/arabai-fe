// middleware/auth.client.js
import { useAuthStore } from '../../stores/auth'

export default defineNuxtRouteMiddleware(async (to) => {
  const auth = useAuthStore()
  const publicPages = ['/login', '/signup']

  if (publicPages.includes(to.path)) return

  // If we already have a user, don't fetch again
  if (auth.user) return

  try {
    await auth.fetchUser()
  } catch (err) {
    if (err?.status === 401) {
      const refreshed = await auth.refreshAccessToken()
      if (refreshed) {
        try {
          await auth.fetchUser()
          return
        } catch {
          auth.user = null
          return navigateTo('/login')
        }
      } else {
        auth.user = null
        return navigateTo('/login')
      }
    } else {
      auth.user = null
      return navigateTo('/login')
    }
  }
})
