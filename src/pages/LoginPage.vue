<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth.js'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()

const username = ref('')
const password = ref('')
const errorMessage = ref('')
const loading = ref(false)

async function onSubmit() {
  if (loading.value || auth.loginBlocked) return

  errorMessage.value = ''
  loading.value = true
  try {
    await auth.login(username.value.trim(), password.value)
    const redirect = route.query.redirect
    await router.replace(typeof redirect === 'string' && redirect.startsWith('/') ? redirect : '/students')
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <q-page class="flex flex-center q-pa-md">
    <q-card flat bordered style="width: 320px; max-width: 100%">
      <q-card-section>
        <div class="text-h6">Вход в систему</div>
      </q-card-section>
      <q-card-section class="q-pt-none">
        <q-form novalidate @submit="onSubmit" class="q-gutter-y-md">
          <q-input
            v-model="username"
            label="Логин"
            outlined
            hide-bottom-space
            autocomplete="username"
            :rules="[(val) => !!val?.trim() || 'Введите логин']"
          />
          <q-input
            v-model="password"
            label="Пароль"
            type="password"
            outlined
            hide-bottom-space
            autocomplete="current-password"
            :rules="[(val) => !!val || 'Введите пароль']"
          />
          <q-banner
            v-if="errorMessage || auth.loginBlocked"
            dense
            rounded
            :class="$q.dark.isActive ? 'bg-red-10 text-white' : 'bg-red-1 text-negative'"
          >
            {{ auth.loginBlocked ? 'Повторите попытку через 10 секунд' : errorMessage }}
          </q-banner>
          <q-btn
            label="Войти"
            type="submit"
            color="primary"
            class="full-width"
            :loading="loading"
            :disable="auth.loginBlocked"
          />
        </q-form>
      </q-card-section>
    </q-card>
  </q-page>
</template>
