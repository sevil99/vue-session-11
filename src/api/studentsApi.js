import { api } from './api.js'

export async function getStudents() {
  const { data } = await api.get('/students')
  return data
}

export async function createStudent(student) {
  const { data } = await api.post('/students', student)
  return data
}

export async function patchStudent(id, student) {
  const { data } = await api.patch(`/students/${id}`, student)
  return data
}

export async function deleteStudent(id) {
  await api.delete(`/students/${id}`)
}
