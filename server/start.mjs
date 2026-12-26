import fs from 'node:fs'
import { start, root } from './service.mjs'
if (fs.existsSync('.env')) process.loadEnvFile('.env')
if (!fs.existsSync(root + 'index.html')) throw Error('Missing dist. Run npm ci then npm run build.')
start()
// One shared refresh for the running local instance. Never send user input to providers.
let refreshing = false
async function tick() {
  if (refreshing) return
  refreshing = true
  try {
    const current = JSON.parse(fs.readFileSync(root + 'catalog.json', 'utf8'))
    if (Date.now() - current.updated >= 6 * 3600000) {
      console.log('Refreshing public sources in the background…')
      const { refresh } = await import('../scripts/refresh.mjs')
      await refresh()
      console.log('Open dashboards update automatically within two minutes.')
    }
  } catch {
    console.warn('Catalogue refresh incomplete. Run npm run refresh to retry.')
  } finally {
    refreshing = false
  }
}
if (process.env.AUTO_REFRESH !== '0') {
  setTimeout(tick, 3500).unref()
  setInterval(tick, 3600000).unref()
}
