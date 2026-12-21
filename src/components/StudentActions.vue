<script setup>
defineProps({
  student: { type: Object, required: true },
  disable: { type: Boolean, default: false },
})

const emit = defineEmits(['edit', 'remove'])
</script>

<template>
  <div class="row no-wrap justify-end">
    <q-btn
      flat
      round
      dense
      icon="visibility"
      aria-label="Подробнее"
      :to="{ name: 'student', params: { id: student.id } }"
    />
    <q-btn
      flat
      round
      dense
      :color="$q.dark.isActive ? 'blue-3' : 'primary'"
      icon="edit"
      aria-label="Редактировать студента"
      :disable="disable"
      @click="emit('edit')"
    />
    <q-btn
      flat
      round
      dense
      :color="$q.dark.isActive ? 'red-3' : 'negative'"
      icon="delete"
      aria-label="Удалить студента"
      :disable="disable"
      @click="emit('remove')"
    />
  </div>
</template>
