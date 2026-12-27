// Local release guard for this repository. No site is contacted.
import fs from 'node:fs'
import { execFileSync } from 'node:child_process'
import { headers, policy } from '../server/service.mjs'
import { safeURL } from '../src/core.mjs'
import assert from 'node:assert/strict'
const allowed = [
  'engine.js', 'round-one.html', 'round.js', 'round.css', 'bank.js', 'asha.webp', 'asha-speaking.webp',
  'theme.js',
  'dsa-practice-expansion.js', 'dsa-practice-array.js', 'dsa-practice-graph.js', 'dsa-practice-structure.js', 'dsa-practice-dp.js',
  'interview-tree-graph-extra.js', 'interview-strings-extra.js', 'interview-systems-extra.js',
  'interview-search-extra.js', 'interview-matrix-extra.js', 'interview-queues-extra.js', 'interview-dp-extra.js', 'technical-quiz.js',
  'quiz-coding-bank.js', 'quiz-web-bank.js', 'quiz-data-bank.js', 'quiz-infra-bank.js',
  'quiz-quality-bank.js', 'quiz-mobile-bank.js',
  'quiz-coding-extra.js', 'quiz-web-extra.js', 'quiz-data-extra.js', 'quiz-infra-extra.js',
  'quiz-quality-extra.js', 'quiz-mobile-extra.js',
  'interview-tree-patterns.js', 'interview-graph-patterns.js', 'interview-array-patterns.js',
  'interview-structure-patterns.js', 'interview-dynamic-patterns.js',
  'app.css',
  'app.js',
  'app.js.LEGAL.txt',
  'doc-reader.js',
  'doc-reader.js.LEGAL.txt',
  'catalog.json',
  'index.html',
  'inter.woff2',
  'manrope.woff2',
  'mark.svg',
  'orbit.webp',
  'pdf.worker.min.mjs',
  'standard_fonts',
  'THIRD-PARTY.txt',
]
for (const path of fs.readdirSync('dist'))
  assert(allowed.includes(path), 'Unapproved build output: ' + path)
const rules = [
  /-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----/,
  /AIza[0-9A-Za-z_-]{35}/,
  /sk-or-v1-[a-zA-Z0-9_-]{40,}/,
  /gh[pousr]_[0-9A-Za-z]{36,}/,
  /github_pat_[0-9A-Za-z_]{60,}/,
  /sb_secret_[A-Za-z0-9_-]{16,}/,
  /(?:AKIA|ASIA)[A-Z0-9]{16}/,
]
const localCredentialFile = (filename) =>
  filename !== '.env.example' && (/^\.env(?:\.|$)/i.test(filename) || /\.(?:key|pem|p12|pfx)$/i.test(filename))
// Do not open local credential files. Reject them by path if included in Git.
if (fs.existsSync('.git')) {
  const tracked = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' })
  for (const name of tracked.split('\0').filter(Boolean))
    assert(!localCredentialFile(name.split('/').at(-1)), 'Credential file tracked by Git: ' + name)
}
const skipped = new Set(['node_modules', 'target', '.git'])
const scanned = new Set(['.github', '.vscode', 'api', 'backend', 'data', 'dist', 'public', 'scripts', 'server', 'src', 'tests'])
const check = (dir) => {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const name = dir === '.' ? ent.name : dir + '/' + ent.name
    if (ent.isDirectory()) {
      if (dir === '.' ? scanned.has(ent.name) : !skipped.has(ent.name)) check(name)
      continue
    }
    if (ent.isSymbolicLink()) {
      assert(!name.startsWith('dist/'), 'Unexpected build symlink: ' + name)
      continue
    }
    if (!ent.isFile()) continue
    if (localCredentialFile(ent.name)) {
      assert(!name.startsWith('dist/'), 'Credential file in build output: ' + name)
      continue
    }
    assert(!/\.map$/i.test(name), 'Unexpected source map: ' + name)
    if (ent.name !== '.env.example' && !/\.(?:[cm]?js|jsx|ts|tsx|java|json|html|css|ya?ml|properties|sql|xml|txt|md|sh|ps1|bat)$/i.test(name))
      continue
    const source = fs.readFileSync(name, 'utf8')
    for (const re of rules)
      assert(!re.test(source), 'Possible secret in ' + name + ' ; review privately.')
    if (name.startsWith('dist/'))
      assert(
        !/GEMINI_API_KEY|OPENROUTER_API_KEY|SUPABASE_SERVICE_ROLE_KEY|sourceMappingURL=/.test(source),
        'Private build reference: ' + name,
      )
  }
}
check('.')
assert(
  policy.includes("frame-ancestors 'none'") &&
    policy.includes("object-src 'none'") &&
    !policy.includes('unsafe-eval'),
)
assert(headers['X-Content-Type-Options'] === 'nosniff')
const lock = JSON.parse(fs.readFileSync('package-lock.json'))
for (const [pkg, version] of Object.entries(lock.packages[''].devDependencies)) {
  assert(/^\d+\.\d+\.\d+$/.test(version), 'Unpinned version: ' + pkg)
  assert.equal(version, lock.packages['node_modules/' + pkg].version)
}
const stored = JSON.parse(fs.readFileSync('data/catalog.json'))
assert.deepEqual(stored, JSON.parse(fs.readFileSync('dist/catalog.json')))
for (const entry of stored.items) assert(safeURL(entry.url))
assert(!fs.existsSync('public/.env'))
console.log(
  'Release checks passed: asset list, secret patterns, headers, lockfile, HTTPS destinations and catalogue parity.',
)
console.log('Run npm audit for published dependency advisories and npm outdated for available versions.')
