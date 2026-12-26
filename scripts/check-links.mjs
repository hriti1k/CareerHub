// Optional provider availability report. Only the maintainer's fixed list is used.
// A response code describes reachability, never programme availability or fees.
import fs from 'node:fs/promises'
import resources from '../data/resources.mjs'
const urls = [...new Set(resources.map((r) => r.url))]
const records = new Map()
async function visit(url) {
  const u = new URL(url)
  if (u.protocol !== 'https:' || u.port || u.username || u.password) throw Error('Invalid provider URL')
  try {
    const resp = await fetch(url, {
      method: 'HEAD',
      redirect: 'manual',
      signal: AbortSignal.timeout(10000),
    })
    return resp.ok
      ? 'reached'
      : resp.status === 404 || resp.status === 410
        ? 'missing'
        : resp.status >= 300 && resp.status < 400
          ? 'redirect'
          : 'recheck'
  } catch {
    return 'recheck'
  }
}
await Promise.all(
  Array.from({ length: 3 }, async () => {
    while (urls.length) {
      const url = urls.shift()
      records.set(url, { at: Date.now(), state: await visit(url) })
    }
  }),
)
const catalog = JSON.parse(await fs.readFile('data/catalog.json', 'utf8'))
for (const r of catalog.items) if (records.has(r.url)) r.link = records.get(r.url)
await fs.writeFile('data/catalog.json', JSON.stringify(catalog, null, 2) + '\n')
await fs.copyFile('data/catalog.json', 'dist/catalog.json').catch((e) => {
  if (e.code !== 'ENOENT') throw e
})
console.table(
  catalog.items
    .filter((r) => r.link && r.link.state !== 'reached')
    .map((r) => ({ provider: r.org, check: r.link.state })),
)
