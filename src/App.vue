<script setup>
import { onMounted } from 'vue'
import { useUiStore } from './stores/ui.js'

const uiStore = useUiStore()

onMounted(() => {
  uiStore.applyDarkMode()
})
</script>

<template>
  <router-view />
</template>

<style>
body.body--dark {
  color-scheme: dark;
}
</style>
