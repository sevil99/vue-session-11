import axios from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.API_URL,
  timeout: 5000,
})

export function errorMessage(error) {
  if (error.response) {
    return `Ошибка сервера: HTTP ${error.response.status}`
  }
  return 'Не удалось связаться с сервером. Проверьте API.'
}
