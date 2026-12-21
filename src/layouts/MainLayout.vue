<script setup>
import { ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth.js'
import { useStudentsStore } from '../stores/students.js'
import { useUiStore } from '../stores/ui.js'

const auth = useAuthStore()
const router = useRouter()
const store = useStudentsStore()
const uiStore = useUiStore()
const leftDrawerOpen = ref(false)

watch(
  () => auth.isAuthenticated,
  (isAuthenticated) => {
    if (isAuthenticated) store.loadStudents()
  },
  { immediate: true },
)

function onLogout() {
  auth.logout()
  router.push({ name: 'login' })
}

const links = [
  { label: 'Главная', icon: 'home', to: '/', exact: true },
  { label: 'Студенты', icon: 'people', to: '/students' },
  { label: 'О курсе', icon: 'info', to: '/about' },
]

const themeOptions = [
  { label: 'Светлая', value: false },
  { label: 'Тёмная', value: true },
  { label: 'Системная', value: 'auto' },
]
</script>

<template>
  <q-layout view="lHh Lpr lFf">
    <q-header elevated class="bg-primary text-white">
      <q-toolbar>
        <q-btn
          flat
          round
          icon="menu"
          aria-label="Меню"
          @click="leftDrawerOpen = !leftDrawerOpen"
        />
        <q-toolbar-title>
          {{ $q.screen.xs ? 'Студенты' : 'Управление студентами' }}
        </q-toolbar-title>
        <q-btn-dropdown
          flat
          :icon="$q.dark.isActive ? 'dark_mode' : 'light_mode'"
          aria-label="Тема оформления"
        >
          <q-list>
            <q-item
              v-for="option in themeOptions"
              :key="option.label"
              clickable
              v-close-popup
              :active="uiStore.darkMode === option.value"
              :active-class="$q.dark.isActive ? 'bg-green-10 text-white' : 'bg-green-1 text-primary'"
              @click="uiStore.setDarkMode(option.value)"
            >
              <q-item-section>{{ option.label }}</q-item-section>
            </q-item>
          </q-list>
        </q-btn-dropdown>
        <template v-if="auth.isAuthenticated">
          <div class="gt-xs q-mr-sm">{{ auth.user.name }}</div>
          <q-btn
            flat
            :icon="$q.screen.xs ? 'logout' : undefined"
            :label="$q.screen.xs ? undefined : 'Выйти'"
            aria-label="Выйти"
            @click="onLogout"
          />
        </template>
      </q-toolbar>
    </q-header>

    <q-drawer v-model="leftDrawerOpen" show-if-above bordered>
      <q-list>
        <q-item
          v-for="link in links"
          :key="link.to"
          clickable
          v-ripple
          :to="link.to"
          :exact="link.exact"
          :active-class="$q.dark.isActive ? 'bg-green-10 text-white' : 'bg-green-1 text-primary'"
        >
          <q-item-section avatar>
            <q-icon :name="link.icon" />
          </q-item-section>
          <q-item-section>{{ link.label }}</q-item-section>
        </q-item>
      </q-list>
    </q-drawer>

    <q-page-container>
      <q-banner
        v-if="auth.isAuthenticated && store.error"
        :class="$q.dark.isActive ? 'bg-red-10 text-white' : 'bg-red-1 text-negative'"
      >
        {{ store.error }}
        <template #action>
          <q-btn
            flat
            label="Обновить данные"
            :disable="store.busy"
            @click="store.loadStudents()"
          />
        </template>
      </q-banner>
      <router-view />
    </q-page-container>
  </q-layout>
</template>
