<script setup>
import { reactive, ref, watch } from 'vue'
import { date } from 'quasar'
import { enrollmentLabel, STUDENT_STATUS_OPTIONS } from '../constants.js'

const show = defineModel({ type: Boolean, default: false })

const props = defineProps({
  student: { type: Object, default: null },
  saving: { type: Boolean, default: false },
})

const emit = defineEmits(['save'])
const step = ref(1)

const form = reactive({
  name: '',
  grade: '',
  group: '',
  enrollmentDate: '',
  status: 'active',
  expelledReason: '',
  leaveEndDate: '',
})

watch(show, (isOpen) => {
  if (!isOpen) return
  step.value = 1
  const student = props.student
  Object.assign(form, {
    name: student?.name ?? '',
    grade: student?.grade ?? '',
    group: student?.group ?? '',
    enrollmentDate: student?.enrollmentDate ?? '',
    status: student?.status ?? 'active',
    expelledReason: student?.expelledReason ?? '',
    leaveEndDate: student?.leaveEndDate ?? '',
  })
})

const groupOptions = [
  { label: 'ИВТ-101', value: 'ИВТ-101' },
  { label: 'ИВТ-102', value: 'ИВТ-102' },
  { label: 'ПИ-201', value: 'ПИ-201' },
]

const nameRules = [
  (val) => (val && val.trim().length >= 2) || 'Минимум 2 символа',
]

const gradeRules = [
  (val) => (val !== '' && val !== null) || 'Введите оценку',
  (val) => (Number(val) >= 0 && Number(val) <= 100) || 'Оценка от 0 до 100',
]

function validDate(val) {
  const parsed = new Date(`${val}T00:00:00`)
  return date.formatDate(parsed, 'YYYY-MM-DD') === val || 'Введите дату в формате ГГГГ-ММ-ДД'
}

const enrollmentDateRules = [
  (val) => !!val || 'Укажите дату поступления',
  validDate,
  (val) => val <= date.formatDate(new Date(), 'YYYY-MM-DD') || 'Дата не может быть в будущем',
]

const expelledReasonRules = [
  (val) => {
    if (form.status !== 'expelled') return true
    return !!val?.trim() || 'Укажите причину отчисления'
  },
]

const leaveEndDateRules = [
  (val) => {
    if (form.status !== 'leave') return true
    return !!val || 'Укажите дату окончания отпуска'
  },
  validDate,
]

function onSubmit() {
  if (props.saving) return
  emit('save', {
    name: form.name.trim(),
    grade: Number(form.grade),
    group: form.group,
    enrollmentDate: form.enrollmentDate,
    status: form.status,
    expelledReason: form.status === 'expelled' ? form.expelledReason.trim() : '',
    leaveEndDate: form.status === 'leave' ? form.leaveEndDate : '',
  })
}
</script>

<template>
  <q-dialog v-model="show" persistent>
    <q-card style="width: 640px; max-width: 100%">
      <q-card-section>
        <div class="text-h6">{{ student ? 'Редактирование' : 'Новый студент' }}</div>
      </q-card-section>

      <q-separator />
      <q-stepper
        v-model="step"
        :vertical="$q.screen.xs"
        :active-color="$q.dark.isActive ? 'blue-4' : 'primary'"
        :done-color="$q.dark.isActive ? 'green-4' : 'primary'"
        :inactive-color="$q.dark.isActive ? 'grey-5' : 'grey-7'"
        flat
        animated
      >
        <q-step :name="1" title="Личные данные" icon="person" :done="step > 1">
          <q-form novalidate @submit="step = 2">
            <div class="q-gutter-y-md">
              <q-input
                v-model="form.name"
                label="Имя"
                outlined
                hide-bottom-space
                autofocus
                :rules="nameRules"
                :disable="saving"
              />
            </div>
            <q-stepper-navigation>
              <q-btn type="submit" color="primary" label="Далее" />
            </q-stepper-navigation>
          </q-form>
        </q-step>

        <q-step :name="2" title="Учебные данные" icon="school" :done="step > 2">
          <q-form novalidate @submit="step = 3">
            <div class="q-gutter-y-md">
              <q-input
                v-model="form.grade"
                label="Оценка (0-100)"
                type="number"
                outlined
                hide-bottom-space
                :rules="gradeRules"
                :disable="saving"
              />
              <q-select
                v-model="form.group"
                :options="groupOptions"
                label="Группа *"
                outlined
                hide-bottom-space
                emit-value
                map-options
                :rules="[(val) => !!val || 'Выберите группу']"
                :disable="saving"
              />
              <q-input
                v-model="form.enrollmentDate"
                label="Дата поступления *"
                outlined
                hide-bottom-space
                :rules="enrollmentDateRules"
                :disable="saving"
              >
                <template #append>
                  <q-icon name="event" class="cursor-pointer">
                    <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                      <q-date v-model="form.enrollmentDate" mask="YYYY-MM-DD" :disable="saving">
                        <div class="row items-center justify-end">
                          <q-btn v-close-popup label="Закрыть" color="primary" flat />
                        </div>
                      </q-date>
                    </q-popup-proxy>
                  </q-icon>
                </template>
              </q-input>
              <q-option-group
                v-model="form.status"
                :options="STUDENT_STATUS_OPTIONS"
                :color="$q.dark.isActive ? 'blue-4' : 'primary'"
                :inline="!$q.screen.xs"
                :disable="saving"
              />
              <q-input
                v-if="form.status === 'expelled'"
                v-model="form.expelledReason"
                label="Причина отчисления *"
                outlined
                hide-bottom-space
                :rules="expelledReasonRules"
                :disable="saving"
              />
              <q-input
                v-if="form.status === 'leave'"
                v-model="form.leaveEndDate"
                label="Дата окончания отпуска *"
                outlined
                hide-bottom-space
                :rules="leaveEndDateRules"
                :disable="saving"
              >
                <template #append>
                  <q-icon name="event" class="cursor-pointer">
                    <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                      <q-date v-model="form.leaveEndDate" mask="YYYY-MM-DD" :disable="saving">
                        <div class="row items-center justify-end">
                          <q-btn v-close-popup label="Закрыть" color="primary" flat />
                        </div>
                      </q-date>
                    </q-popup-proxy>
                  </q-icon>
                </template>
              </q-input>
            </div>
            <q-stepper-navigation class="q-gutter-sm">
              <q-btn flat label="Назад" @click="step = 1" />
              <q-btn type="submit" color="primary" label="Далее" />
            </q-stepper-navigation>
          </q-form>
        </q-step>

        <q-step :name="3" title="Подтверждение" icon="check">
          <div class="q-gutter-xs">
            <div>Имя: {{ form.name.trim() }}</div>
            <div>Группа: {{ form.group }}</div>
            <div>Дата поступления: {{ form.enrollmentDate }}</div>
            <div>Оценка: {{ form.grade }}</div>
            <div>Статус обучения: {{ enrollmentLabel(form.status) }}</div>
            <div v-if="form.status === 'expelled'">
              Причина отчисления: {{ form.expelledReason.trim() }}
            </div>
            <div v-if="form.status === 'leave'">
              Дата окончания отпуска: {{ form.leaveEndDate }}
            </div>
          </div>
          <q-stepper-navigation class="q-gutter-sm">
            <q-btn flat label="Назад" :disable="saving" @click="step = 2" />
            <q-btn
              color="green-9"
              label="Сохранить"
              :loading="saving"
              :disable="saving"
              @click="onSubmit"
            />
          </q-stepper-navigation>
        </q-step>
      </q-stepper>
      <q-separator />
      <q-card-actions align="right">
        <q-btn flat label="Отмена" v-close-popup :disable="saving" />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>
