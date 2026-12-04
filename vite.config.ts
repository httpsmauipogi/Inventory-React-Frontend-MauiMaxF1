import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import path from 'path'

const laravelPublic = path.resolve(__dirname, '../inventory-management-system/public')

export default defineConfig({
  plugins: [react()],
  base: '/',
  build: {
    outDir: laravelPublic,
    assetsDir: 'assets',
    // Don't wipe Laravel's public/ (keeps index.php, .htaccess, etc.)
    emptyOutDir: false,
  },
})
