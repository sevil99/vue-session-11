import { defineStore } from 'pinia'
import { Dark } from 'quasar'
import { useLocalStorage } from '../composables/useLocalStorage.js'

export const useUiStore = defineStore('ui', () => {
  const darkMode = useLocalStorage('dark-mode', false)

  function applyDarkMode() {
    Dark.set(darkMode.value)
  }

  function setDarkMode(mode) {
    darkMode.value = mode
    applyDarkMode()
  }

  return { darkMode, applyDarkMode, setDarkMode }
})
