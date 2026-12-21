<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStudentsStore } from '../stores/students.js'
import { enrollmentColor, enrollmentLabel, PASS_GRADE } from '../constants.js'

const route = useRoute()
const router = useRouter()
const store = useStudentsStore()

const tab = computed({
  get: () => (route.query.tab === 'history' ? 'history' : 'info'),
  set: (value) => router.replace({ query: { ...route.query, tab: value }, hash: route.hash }),
})

const history = ['Студент добавлен в список', 'Учебные данные обновлены']

const studentId = computed(() => Number(route.params.id))
const student = computed(() =>
  store.students.find((s) => s.id === studentId.value) || null,
)
</script>

<template>
  <q-page padding>
    <q-btn
      flat
      icon="arrow_back"
      label="Назад к списку"
      :to="{ name: 'students' }"
      class="q-mb-md"
    />

    <q-spinner v-if="store.loading" color="primary" size="40px" />
    <div v-else-if="!store.loaded">Данные ещё не загружены.</div>
    <q-card v-else-if="student" flat bordered>
      <q-card-section>
        <div class="text-h5">{{ student.name }}</div>
      </q-card-section>
      <q-tabs v-model="tab" align="justify" :active-color="$q.dark.isActive ? 'blue-3' : 'primary'">
        <q-tab name="info" label="Информация" no-caps />
        <q-tab name="history" label="История изменений" no-caps />
      </q-tabs>
      <q-separator />
      <q-tab-panels v-model="tab" animated>
        <q-tab-panel name="info">
          <p>ID: {{ student.id }}</p>
          <p>Группа: {{ student.group || '—' }}</p>
          <p>Дата поступления: {{ student.enrollmentDate || '—' }}</p>
          <p>Оценка: {{ student.grade }}</p>
          <div class="q-gutter-xs">
            <q-badge :color="student.grade >= PASS_GRADE ? 'green-9' : 'negative'">
              {{ student.grade >= PASS_GRADE ? 'Сдал' : 'Не сдал' }}
            </q-badge>
            <q-badge
              :color="enrollmentColor(student.status)"
              :text-color="student.status === 'leave' ? 'black' : 'white'"
            >
              {{ enrollmentLabel(student.status) }}
            </q-badge>
          </div>
          <div
            v-if="student.status === 'expelled'"
            class="text-caption q-mt-sm"
            :class="$q.dark.isActive ? 'text-red-3' : 'text-negative'"
          >
            Причина отчисления: {{ student.expelledReason }}
          </div>
          <div v-if="student.status === 'leave'" class="text-caption q-mt-sm">
            Дата окончания отпуска: {{ student.leaveEndDate || '—' }}
          </div>
          <q-btn
            class="q-mt-md"
            color="primary"
            label="Повысить оценку на 5"
            :loading="store.saving"
            :disable="store.busy || student.grade >= 100"
            @click="store.increaseGrade(studentId)"
          />
        </q-tab-panel>
        <q-tab-panel name="history">
          <div class="text-subtitle2 q-mb-sm">Пример записей</div>
          <q-list bordered separator>
            <q-item v-for="entry in history" :key="entry">
              <q-item-section>{{ entry }}</q-item-section>
            </q-item>
          </q-list>
        </q-tab-panel>
      </q-tab-panels>
    </q-card>

    <q-banner v-else class="bg-negative text-white">
      Студент с ID {{ route.params.id }} не найден.
    </q-banner>
  </q-page>
</template>
