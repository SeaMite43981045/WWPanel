import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import startup from './src/plugins/vite-plugin-startup'
import fs from 'node:fs'
import path from 'node:path'

const configPath = path.resolve(__dirname, './Data/config.json')
const rawConfig = fs.readFileSync(configPath, 'utf-8')
const config = JSON.parse(rawConfig)

const backendUrl = `http://${config.server.config.host}:${config.server.config.port}`

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), startup()],
  server:{
    host: '0.0.0.0',
    port: 23793
  },
  define: {
    '__BACKEND_URL__': JSON.stringify(backendUrl)
  }
})
