import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import startup from './src/plugins/vite-plugin-startup'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), startup()],
  server:{
    host: 'localhost',
    port: 23793
  }
})
