import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { useLocalStorage } from '../composables/useLocalStorage.js'
import { errorMessage } from '../api/api.js'
import { findUser } from '../api/authApi.js'

export const useAuthStore = defineStore('auth', () => {
  const user = useLocalStorage('auth-user', null)
  const failedAttempts = ref(0)
  const loginBlocked = ref(false)
  const isAuthenticated = computed(() => user.value !== null)

  function recordFailedAttempt() {
    failedAttempts.value += 1
    if (failedAttempts.value === 3) {
      loginBlocked.value = true
      setTimeout(() => {
        failedAttempts.value = 0
        loginBlocked.value = false
      }, 10000)
    }
  }

  async function login(username, password) {
    if (loginBlocked.value) throw new Error('Повторите попытку через 10 секунд')

    let found
    try {
      found = await findUser(username, password)
    } catch (error) {
      recordFailedAttempt()
      throw new Error(errorMessage(error))
    }

    if (!found) {
      recordFailedAttempt()
      throw new Error('Неверный логин или пароль')
    }

    failedAttempts.value = 0
    user.value = { id: found.id, username: found.username, name: found.name }
  }

  function logout() {
    user.value = null
  }

  return { user, failedAttempts, loginBlocked, isAuthenticated, login, logout }
})
