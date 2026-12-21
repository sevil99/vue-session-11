import { defineConfig } from '#q-app'

export default defineConfig(() => ({
  extras: ['roboto-font', 'material-icons'],

  build: {
    publicPath: './',
    vueRouterMode: 'hash',
    defineEnv: {
      API_URL: process.env.API_URL || 'http://localhost:3000',
    },
  },

  framework: {
    config: {},
    lang: 'ru',
    plugins: ['Notify', 'Dialog'],
  },
}))
