<script setup>
import { computed, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useQuasar } from 'quasar'
import { enrollmentColor, enrollmentLabel, PASS_GRADE } from '../constants.js'
import StudentDialog from '../components/StudentDialog.vue'
import StudentActions from '../components/StudentActions.vue'
import { useStudentsStore } from '../stores/students.js'

const $q = useQuasar()
const store = useStudentsStore()
const { students, average, loading, saving, busy, loaded } = storeToRefs(store)

const columns = [
  { name: 'name', label: 'Имя', field: 'name', align: 'left', sortable: true },
  { name: 'group', label: 'Группа', field: 'group', align: 'left', sortable: true },
  { name: 'grade', label: 'Оценка', field: 'grade', align: 'center', sortable: true },
  {
    name: 'status',
    label: 'Статус',
    field: (row) => (row.grade >= PASS_GRADE ? 'Сдал' : 'Не сдал'),
    align: 'center',
  },
  {
    name: 'enrollmentStatus',
    label: 'Статус обучения',
    field: (row) => enrollmentLabel(row.status),
    align: 'center',
  },
  { name: 'actions', label: 'Действия', field: 'actions', align: 'right' },
]

const filter = ref('')
const selected = ref([])
const compactStudents = computed(() => filterStudents(students.value, filter.value))
const pagination = ref({
  sortBy: 'name',
  descending: false,
  page: 1,
  rowsPerPage: 5,
})

const dialogOpen = ref(false)
const editing = ref(null)

function filterStudents(rows, filterValue) {
  const search = filterValue.trim().toLowerCase()
  return rows.filter((row) => [
    row.name,
    row.group,
    row.grade,
    row.grade >= PASS_GRADE ? 'Сдал' : 'Не сдал',
    enrollmentLabel(row.status),
  ].some((value) => String(value ?? '').toLowerCase().includes(search)))
}

function openAdd() {
  editing.value = null
  dialogOpen.value = true
}

function openEdit(row) {
  editing.value = row
  dialogOpen.value = true
}

async function onSave(data) {
  const ok = editing.value
    ? await store.updateStudent(editing.value.id, data)
    : await store.addStudent(data)
  if (!ok) {
    $q.notify({ type: 'negative', message: store.error || 'Повторите позже' })
    return
  }
  selected.value = []
  dialogOpen.value = false
  $q.notify({
    type: 'positive',
    message: editing.value ? 'Данные сохранены' : `Студент ${data.name} добавлен`,
  })
}

function refreshStudents() {
  selected.value = []
  store.loadStudents()
}

function confirmDelete(row) {
  confirmIds([row.id], `Удалить студента ${row.name}?`, 'Студент удалён')
}

function confirmDeleteSelected() {
  const ids = selected.value.map((student) => student.id)
  confirmIds(ids, `Удалить выбранных студентов (${ids.length})?`, `Удалено: ${ids.length}`)
}

function confirmIds(ids, message, successMessage) {
  $q.dialog({
    title: 'Удаление',
    message,
    cancel: 'Отмена',
    ok: { label: 'Удалить', color: 'negative' },
    persistent: true,
  }).onOk(async () => {
    const ok = await store.removeStudents(ids)
    selected.value = []
    $q.notify({
      type: ok ? 'info' : 'negative',
      message: ok ? successMessage : store.error || 'Повторите позже',
    })
  })
}
</script>

<template>
  <q-page padding>
    <div class="row items-center q-mb-md">
      <h1 class="text-h5 q-my-none">Студенты</h1>
      <q-space />
      <q-badge v-if="loaded" color="primary" class="q-pa-sm">
        Средний балл: {{ average }}
      </q-badge>
    </div>

    <div class="row items-center q-col-gutter-sm q-mb-md">
      <div class="col-12 col-sm-auto">
        <q-input
          v-model="filter"
          dense
          outlined
          debounce="300"
          placeholder="Поиск"
          aria-label="Поиск студентов"
        >
          <template #append>
            <q-icon name="search" />
          </template>
        </q-input>
      </div>
      <div class="col-12 col-sm-auto">
        <div class="row items-center q-gutter-sm">
          <q-btn
            flat
            icon="refresh"
            aria-label="Обновить"
            :disable="busy"
            @click="refreshStudents"
          />
          <q-btn
            v-if="selected.length"
            :color="$q.dark.isActive ? 'red-3' : 'negative'"
            flat
            icon="delete"
            :label="`Удалить (${selected.length})`"
            :disable="busy || !loaded"
            @click="confirmDeleteSelected"
          />
          <q-btn
            color="primary"
            icon="add"
            label="Добавить"
            :disable="busy || !loaded"
            @click="openAdd"
          />
        </div>
      </div>
    </div>

    <template v-if="$q.screen.xs">
      <q-spinner v-if="loading" color="primary" size="40px" />
      <q-list v-else-if="compactStudents.length" bordered separator>
        <q-item v-for="student in compactStudents" :key="student.id" dense class="q-px-sm">
          <q-item-section side class="q-pr-xs">
            <q-checkbox v-model="selected" :val="student" :aria-label="`Выбрать ${student.name}`" />
          </q-item-section>
          <q-item-section>
            <q-item-label>{{ student.name }}</q-item-label>
            <q-item-label caption>{{ student.group || '—' }}</q-item-label>
          </q-item-section>
          <q-item-section side class="q-pl-xs">
            <q-badge :color="student.grade >= PASS_GRADE ? 'green-9' : 'negative'">
              {{ student.grade }}
            </q-badge>
          </q-item-section>
          <q-item-section side class="q-pl-xs">
            <StudentActions
              :student="student"
              :disable="busy || !loaded"
              @edit="openEdit(student)"
              @remove="confirmDelete(student)"
            />
          </q-item-section>
        </q-item>
      </q-list>
      <q-banner v-else>
        {{ !loaded ? 'Данные не загружены' : filter ? 'Ничего не найдено' : 'Студентов нет' }}
      </q-banner>
    </template>

    <q-table
      v-else
      :rows="students"
      :columns="columns"
      :grid="$q.screen.lt.md"
      row-key="id"
      :filter="filter"
      :filter-method="filterStudents"
      v-model:pagination="pagination"
      :rows-per-page-options="[5, 10, 20]"
      selection="multiple"
      v-model:selected="selected"
      :loading="loading"
      :no-data-label="loaded ? 'Студентов нет' : 'Данные не загружены'"
      flat
      bordered
    >
      <template #item="props">
        <div class="col-6 q-pa-xs">
          <q-card flat bordered class="full-height">
            <q-card-section class="row items-start no-wrap">
              <div class="col">
                <div class="text-subtitle1">{{ props.row.name }}</div>
                <div class="text-caption">{{ props.row.group || '—' }}</div>
              </div>
              <q-checkbox v-model="props.selected" :aria-label="`Выбрать ${props.row.name}`" />
            </q-card-section>
            <q-card-section class="q-pt-none">
              <div class="q-gutter-xs">
                <q-badge :color="props.row.grade >= PASS_GRADE ? 'green-9' : 'negative'">
                  {{ props.row.grade }} · {{ props.row.grade >= PASS_GRADE ? 'Сдал' : 'Не сдал' }}
                </q-badge>
                <q-badge
                  :color="enrollmentColor(props.row.status)"
                  :text-color="props.row.status === 'leave' ? 'black' : 'white'"
                >
                  {{ enrollmentLabel(props.row.status) }}
                </q-badge>
              </div>
            </q-card-section>
            <q-card-actions align="right">
              <StudentActions
                :student="props.row"
                :disable="busy || !loaded"
                @edit="openEdit(props.row)"
                @remove="confirmDelete(props.row)"
              />
            </q-card-actions>
          </q-card>
        </div>
      </template>

      <template #body-cell-grade="props">
        <q-td :props="props">
          <q-badge
            :color="props.row.grade >= PASS_GRADE ? 'green-9' : 'negative'"
            :label="props.row.grade"
          />
        </q-td>
      </template>

      <template #body-cell-enrollmentStatus="props">
        <q-td :props="props">
          <q-badge
            :color="enrollmentColor(props.row.status)"
            :text-color="props.row.status === 'leave' ? 'black' : 'white'"
          >
            {{ props.value }}
          </q-badge>
        </q-td>
      </template>

      <template #body-cell-actions="props">
        <q-td :props="props">
          <StudentActions
            :student="props.row"
            :disable="busy || !loaded"
            @edit="openEdit(props.row)"
            @remove="confirmDelete(props.row)"
          />
        </q-td>
      </template>
    </q-table>

    <StudentDialog v-model="dialogOpen" :student="editing" :saving="saving" @save="onSave" />
  </q-page>
</template>
