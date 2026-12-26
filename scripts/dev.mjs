import { existsSync, watch } from 'node:fs'
import { spawn } from 'node:child_process'
const installed = existsSync('node_modules/esbuild')
if (!installed) console.log('Using the packaged build. Run npm ci to enable source rebuilds.')
else {
  let busy = false,
    again = false,
    timer
  const build = () =>
    new Promise((resolve) => {
      if (busy) {
        again = true
        return resolve()
      }
      busy = true
      spawn(process.execPath, ['scripts/build.mjs'], { stdio: 'inherit' }).on('exit', () => {
        busy = false
        if (again) {
          again = false
          build()
        }
        resolve()
      })
    })
  await build()
  for (const dir of ['src', 'public', 'data'])
    watch(dir, { recursive: true }, () => {
      clearTimeout(timer)
      timer = setTimeout(build, 180)
    })
}
await import('../server/start.mjs')
