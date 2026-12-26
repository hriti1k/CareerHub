import test from 'node:test'
import assert from 'node:assert/strict'
import {
  formatResume,
  resumeAsText,
  lineSuggestions,
  applyLineSuggestion,
} from '../src/resume-draft.mjs'
import { makeResumePDF } from '../src/resume-pdf.js'
import { resumeSections } from '../src/resume-draft.mjs'

test('structured contact and export work without losing legacy drafts', () => {
  const legacy = {
    name: 'Student Example',
    contact: 'old@example.test | India',
    summary: 'Building reliable tools.',
  }
  assert.equal(formatResume(legacy).contact, legacy.contact)
  const profile = formatResume({
    ...legacy,
    email: 'new@example.test',
    phone: '+91 98765 43210',
    location: 'Noida',
    experience: 'Built a tool.',
    projects: 'Campus test',
  })
  assert.equal(profile.contact, 'new@example.test | +91 98765 43210 | Noida')
  const plain = resumeAsText(profile)
  assert.match(plain, /Experience\nBuilt a tool\.\n\nProjects\nCampus test/)
  assert.ok(!plain.includes('old@example.test'))
  assert.equal(new TextDecoder().decode(makeResumePDF(profile, resumeSections)).slice(0, 8), '%PDF-1.4')
})

test('writing edits are line-specific, opt-in and undoable; names and dates stay unchanged', () => {
  const profile = {
    name: 'A Nonstandard Name',
    education: 'College Of Managment, 2027',
    projects: 'Perfomance project | Java\r\n• delevoped  tests ; measured 12ms',
    experience: '• worked on production docs',
    summary: 'I collabrated with Java teams.',
  }
  const suggestions = lineSuggestions(profile)
  const edit = suggestions.find((item) => item.section === 'projects')
  assert.equal(edit.index, 1)
  assert.equal(edit.after, '• developed tests; measured 12ms')
  assert.equal(suggestions.find((item) => item.section === 'experience').after, undefined)
  const updated = applyLineSuggestion(profile, edit)
  assert.equal(updated.projects, 'Perfomance project | Java\r\n• developed tests; measured 12ms')
  assert.equal(updated.education, profile.education)
  assert.equal(updated.name, profile.name)
  assert.deepEqual(applyLineSuggestion(updated, edit, true), profile)
  assert.equal(applyLineSuggestion(updated, edit), updated)
})

test('optional spoken languages use separate lines in the text and both PDF layouts', () => {
  const legacy = { name: 'Sample Applicant', education: 'Example College' }
  const pdfLines = (profile) =>
    [
      ...new TextDecoder().decode(makeResumePDF(profile, resumeSections)).matchAll(/<([a-f0-9]+)> Tj/gi),
    ].map(([, hex]) => Buffer.from(hex, 'hex').toString('latin1'))
  for (const template of ['Modern', 'Classic']) {
    const form = formatResume({
      ...legacy,
      template,
      languages: 'Hindi: Native\nEnglish: Conversational',
    })
    assert.match(resumeAsText(form), /Languages\nHindi: Native\nEnglish: Conversational$/)
    assert.deepEqual(pdfLines(form).slice(-3), ['LANGUAGES', 'Hindi: Native', 'English: Conversational'])
    const without = formatResume({ ...legacy, template })
    assert.doesNotMatch(resumeAsText(without), /Languages/)
    assert.ok(!pdfLines(without).includes('LANGUAGES'))
  }
})

test('a common capitalized action-verb typo at the beginning of a bullet can be corrected', () => {
  const [item] = lineSuggestions({ projects: 'Demo\n• Delevoped a Java tool.' })
  assert.equal(item.after, '• Developed a Java tool.')
  assert.equal(lineSuggestions({ projects: 'Delevoped Labs\n• Tested a Java tool.' }).length, 0)
})
