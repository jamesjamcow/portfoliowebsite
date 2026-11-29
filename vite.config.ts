import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { copyFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'
import { defineConfig, type Plugin } from 'vite'

// Client-side routes other than '/' (keep in sync with ROUTES in src/router.ts).
const ROUTES = ['community', 'projects', 'projects/tibby', 'hna', 'parallel-computer-use']

/**
 * Copies the built index.html to <route>/index.html for each route, so a static host such
 * as GitHub Pages serves the app (not a 404) when someone opens or refreshes /community.
 */
function routePages(): Plugin {
  let outDir = ''
  return {
    name: 'route-pages',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir)
    },
    async closeBundle() {
      for (const route of ROUTES) {
        await mkdir(path.join(outDir, route), { recursive: true })
        await copyFile(path.join(outDir, 'index.html'), path.join(outDir, route, 'index.html'))
      }
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), routePages()],
  base: process.env.VITE_BASE_URL || '/portfoliowebsite',
})
