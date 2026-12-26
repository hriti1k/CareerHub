import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import resources from '../data/resources.mjs'

test('placement additions are present in both the seeds and bundled catalogue', async () => {
  const data = JSON.parse(await readFile(new URL('../data/catalog.json', import.meta.url), 'utf8'))
  for (const [kind, ids] of [
    [
      'certificates',
      [
        'hr-sql_intermediate',
        'hr-sql_advanced',
        'hr-rest_api_intermediate',
        'hr-javascript_intermediate',
        'hr-react_basic',
        'hr-problem_solving_intermediate',
      ],
    ],
    [
      'hackathons',
      ['mlh-directory', 'nasa-space-apps-directory', 'atcoder-directory', 'codechef-directory'],
    ],
  ]) {
    for (const id of ids) {
      const seed = resources.find((item) => item.id === id)
      assert.equal(seed?.kind, kind)
      const listed = data.items.find((item) => item.id === id)
      assert.ok(listed)
      assert.equal(listed.kind, seed.kind)
      assert.equal(listed.url, seed.url)
      assert.equal(listed.about, seed.about)
      assert.ok(seed.tags.every((tag) => listed.tags.includes(tag)))
      assert.equal(seed.portal, kind === 'hackathons')
      assert.equal(seed.deadline, undefined)
      assert.equal(seed.fee, undefined)
    }
  }
})
