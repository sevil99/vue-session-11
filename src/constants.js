export const PASS_GRADE = 60

export const STUDENT_STATUS_OPTIONS = [
  { label: 'Активен', value: 'active' },
  { label: 'Академический отпуск', value: 'leave' },
  { label: 'Отчислен', value: 'expelled' },
]

export function enrollmentLabel(status = 'active') {
  return STUDENT_STATUS_OPTIONS.find((option) => option.value === status)?.label ?? '—'
}

export function enrollmentColor(status = 'active') {
  return { active: 'green-9', leave: 'warning', expelled: 'negative' }[status] ?? 'grey-8'
}
