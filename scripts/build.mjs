import * as esbuild from 'esbuild'
import fs from 'node:fs/promises'
import postcss from 'postcss'
import tailwind from 'tailwindcss'
import autoprefixer from 'autoprefixer'
const out = 'dist'
await fs.rm(out, { recursive: true, force: true })
await fs.cp('public', out, { recursive: true })
await fs.copyFile('data/catalog.json', 'dist/catalog.json')
for (const face of ['inter', 'manrope'])
  await fs.copyFile(
    'node_modules/@fontsource-variable/' + face + '/files/' + face + '-latin-wght-normal.woff2',
    'dist/' + face + '.woff2',
  )
await fs.copyFile('node_modules/pdfjs-dist/build/pdf.worker.min.mjs', 'dist/pdf.worker.min.mjs')
await fs.cp('node_modules/pdfjs-dist/standard_fonts', 'dist/standard_fonts', { recursive: true })
const css = await postcss([
  tailwind({ content: ['./src/**/*.{js,jsx,mjs}'], corePlugins: { preflight: false } }),
  autoprefixer,
]).process(await fs.readFile('src/styles.css', 'utf8'), { from: 'src/styles.css' })
const output = await esbuild.transform(css.css, { loader: 'css', minify: true })
await fs.writeFile(out + '/app.css', output.code)
await esbuild.build({
  entryPoints: { app: 'src/main.jsx', 'doc-reader': 'src/files.js' },
  outdir: out,
  bundle: true,
  format: 'esm',
  jsx: 'automatic',
  target: 'es2022',
  minify: true,
  treeShaking: true,
  sourcemap: false,
  legalComments: 'external',
  define: { 'process.env.NODE_ENV': '"production"' },
  logLevel: 'info',
})
let notices = 'Third-party components distributed with CareerHub\n'
for (const p of [
  'react',
  'react-dom',
  'scheduler',
  'lucide-react',
  'fflate',
  'pdfjs-dist',
  '@fontsource-variable/manrope',
  '@fontsource-variable/inter',
  'tailwindcss',
]) {
  const dir = 'node_modules/' + p
  const name = (await fs.readdir(dir)).find((f) => /^licen[cs]e(\.|$)/i.test(f))
  if (name) notices += '\n\n' + p + '\n' + (await fs.readFile(dir + '/' + name, 'utf8'))
}
await fs.writeFile('dist/THIRD-PARTY.txt', notices)
console.log('Ready. npm start')
