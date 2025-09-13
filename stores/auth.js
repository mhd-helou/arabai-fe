// stores/auth.js
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const isAuthenticated = computed(() => !!user.value)

  // login -> backend يحفظ HttpOnly cookie
  async function login(credentials) {
    const config = useRuntimeConfig()
  
    try {
      const res = await $fetch(`${config.public.apiBase}/auth/login`, {
        method: 'POST',
        body: credentials,
        credentials: 'include'
      })
      console.log('Login response:', res)
      user.value = res.data?.user || res.user;
      return res  
    } catch (err) {
      console.error('Login error:', err)
      throw err
    }
  }

  async function signup(payload) {
    const config = useRuntimeConfig()
    try {
      const res = await $fetch(`${config.public.apiBase}/auth/signup`, {
        method: 'POST',
        body: payload,
        credentials: 'include'
      })
      user.value = res.data.user;
      
      console.log('Login response:', res.data)  // هذا يطبع كل البيانات اللي رجعت من السيرفر
      return res  // إذا بدك ترجعها للاستعمال في مكان ثاني
    } catch (err) {
      console.error('Login error:', err)
      throw err
    }
  }

  // يجلب بيانات المستخدم
  async function fetchUser() {
    const config = useRuntimeConfig()
    try {
      console.log('Fetching user profile with credentials: include')
      const data = await $fetch(`${config.public.apiBase}/auth/profile`, {
        credentials: 'include'
      })
      console.log('Profile fetch response:', data)
      user.value = data.user ?? data
      return user.value
    } catch (err) {
      console.log('Profile fetch error:', err)
      user.value = null
      throw err
    }
  }

  // يجدد الـ Access token باستعمال Refresh cookie
  async function refreshAccessToken() {
    const config = useRuntimeConfig()
    try {
      await $fetch(`${config.public.apiBase}/auth/refresh-token`, {
        method: 'POST',
        credentials: 'include'
      })
      return true
    } catch (err) {
      return false
    }
  }

  async function logout() {
    const config = useRuntimeConfig()
    try {
      await $fetch(`${config.public.apiBase}/auth/logout`, {
        method: 'POST',
        credentials: 'include'
      })
    } finally {
      user.value = null
    }
  }

  return {
    user,
    isAuthenticated,
    login,
    signup,
    fetchUser,
    refreshAccessToken,
    logout
  }
})
