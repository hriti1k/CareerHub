import test from 'node:test'
import assert from 'node:assert/strict'
import { resumeLayoutLines } from '../src/resume-layout.mjs'
import { makeResumePDF } from '../src/resume-pdf.js'

const textLines = (pdf) =>
  [
    ...Buffer.from(pdf)
      .toString('ascii')
      .matchAll(/stream\n([\s\S]*?)endstream/g),
  ].map(([, stream]) =>
    [
      ...stream.matchAll(/BT \/F(\d) ([\d.]+) Tf [\d. ]+ rg ([\d.]+) ([\d.]+) Td <([a-f0-9]+)> Tj ET/g),
    ].map(([, font, size, x, y, hex]) => ({
      font: +font,
      size: +size,
      x: +x,
      y: +y,
      text: Buffer.from(hex, 'hex').toString('latin1'),
    })),
  )

test('layout preserves entry names, metadata, bullet text, numbered labels and paragraph spacing', () => {
  assert.deepEqual(
    resumeLayoutLines(
      'projects',
      'Library tracker | Java | 2026\n- Added borrowing flow\n2) Tested expiry handling\n\nDeploy notes',
    ),
    [
      { type: 'entry', text: 'Library tracker', details: 'Java | 2026' },
      { type: 'bullet', marker: '•', text: 'Added borrowing flow' },
      { type: 'bullet', marker: '2)', text: 'Tested expiry handling' },
      { type: 'gap' },
      { type: 'text', text: 'Deploy notes' },
    ],
  )
  assert.deepEqual(resumeLayoutLines('skills', 'Languages | Tools'), [
    { type: 'text', text: 'Languages | Tools' },
  ])
})

test('both PDF templates keep wrapped bullet continuation aligned and separate metadata', () => {
  for (const template of ['Modern', 'Classic']) {
    const bullet = 'Built and tested a student support portal with clear accessibility checkpoints '
      .repeat(3)
      .trim()
    const [lines] = textLines(
      makeResumePDF(
        { name: 'Asha Singh', template, projects: 'Support portal | React | 2026\n• ' + bullet },
        { projects: 'Projects' },
      ),
    )
    const header = lines.find((line) => line.text === 'Support portal')
    const metadata = lines.find((line) => line.text === 'React | 2026')
    const marker = lines.find((line) => line.text.charCodeAt(0) === 149)
    const body = lines.filter(({ x }) => x === 60)
    assert.ok(header && metadata && marker && body.length >= 2)
    assert.equal(header.font % 2, 1)
    assert.ok(metadata.size < header.size)
    assert.equal(marker.x, 48)
    assert.equal(marker.y, body[0].y)
    assert.equal(body.map((line) => line.text).join(' '), bullet)
  }
})

test('section heading stays with the entry and its first bullet at a page break', () => {
  for (const words of [40, 43, 44, 45, 46, 47, 48]) {
    const projects =
      'Project Lighthouse | React | 2026\n• Built a testable intake form with error summaries.'
    const summary = Array.from({ length: words }, (_, i) => 'Summary line ' + (i + 1)).join('\n')
    const pages = textLines(
      makeResumePDF(
        { name: 'Asha Singh', summary, projects },
        { summary: 'Summary', projects: 'Projects' },
      ),
    )
    assert.ok(pages.length <= 2)
    const page = pages.find((p) => p.some((line) => line.text === 'PROJECTS'))
    assert.ok(page?.some((line) => line.text === 'Project Lighthouse'))
    assert.ok(page.some((line) => line.text.startsWith('Built a testable')))
  }
})
