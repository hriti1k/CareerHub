import assert from 'node:assert/strict'
import test from 'node:test'
import { briefAnswers } from '../src/core.mjs'
import { directRoundLinks } from '../src/careerGuide.mjs'

const cases = [
  ['Resume bana do', 'builder'],
  ['How do I make a CV?', 'builder'],
  ['Improve my resume', 'review'],
  ['Check a resume against a job description', 'ats'],
  ['ATS score kaise check kare?', 'ats'],
  ['English bolna practice karna hai', 'speaking'],
  ['word builder kaha hai', 'speaking'],
  ['Mock interview with camera', 'roundMock'],
  ['Round 1 technical quiz kaha hai?', 'roundQuiz'],
  ['DSA practice kaha hai?', 'roundDsa'],
  ['Coding round start karo', 'roundCoding'],
  ['Round One kaha hai?', 'roundOne'],
  ['interview practice without camera', 'interview'],
  ['How to prepare for a job interview?', 'interview'],
  ['Placement prep aptitude karna hai', 'quiz'],
  ['placement planning roadmap chahiye', 'roadmap'],
  ['Mere internship applications track kaise karu?', 'applications'],
  ['Compare certificates', 'certificates'],
  ['Free courses batao', 'courses'],
  ['Scholarship kaise milegi?', 'scholarships'],
  ['Hackathon dhundo', 'hackathons'],
  ['Internship batao', 'internships'],
  ['Job openings chahiye', 'jobs'],
  ['Suggest a project for Java', 'projects'],
  ['Saved items kaise dekhu?', 'saved'],
  ['Recently viewed jobs dekhao', 'recent'],
  ['Theme change karna hai', 'settings'],
  ['Search all resources', 'explore'],
  ['All career tools', 'tools'],
]
for (const [question, expected] of cases) {
  test(`local guide finds ${expected}: ${question}`, () => {
    const result = briefAnswers(question, 'Hinglish')
    assert.equal(result.matched, true)
    assert.equal(result.links[0], expected)
    assert.equal(result.link, expected)
    assert.ok(result.text.length > 20)
  })
}
test('multi-intent question keeps each relevant direct route and gives distinct answers', () => {
  const r = briefAnswers('Resume builder, ATS checker, free courses and certificates?', 'English')
  assert.deepEqual(r.links, ['builder', 'ats', 'courses', 'certificates'])
  assert.match(r.text, /download the PDF/)
  assert.match(r.text, /full job description/)
  assert.match(r.text, /issuer’s page/)
})
test('plain resume feedback differs from ATS-only advice and provides a related shortcut', () => {
  const review = briefAnswers('Resume feedback', 'English')
  const ats = briefAnswers('ATS checker', 'English')
  assert.deepEqual(review.links, ['review', 'ats'])
  assert.deepEqual(ats.links, ['ats'])
  assert.match(review.text, /without a job description/)
  assert.match(ats.text, /not an employer ATS score/)
})
test('unknown and context-dependent inputs are not presented as answered', () => {
  for (const input of ['What was the cricket score?', 'Tell me more', '']) {
    const result = briefAnswers(input, 'English')
    assert.equal(result.matched, false)
    assert.deepEqual(result.links, ['tools'])
    assert.match(result.text, /don’t have a specific local answer/)
  }
})
test('answer language changes, but the direct route does not', () => {
  const question = 'Java roadmap'
  assert.match(briefAnswers(question, 'English').text, /classes and collections/)
  assert.match(briefAnswers(question, 'Hindi').text, /अभ्यास/)
  assert.match(briefAnswers(question, 'Hinglish').text, /chuno/)
  assert.deepEqual(briefAnswers(question, 'Hindi').links, ['roadmap'])
  assert.deepEqual(briefAnswers('इंटर्नशिप कहाँ देखें?', 'Hindi').links, ['internships'])
})

test('explicit Round One subtools link straight to their dedicated sections', () => {
  const result = briefAnswers('Round One DSA practice, technical quiz, and coding round', 'English')
  assert.deepEqual(
    result.links.map((id) => directRoundLinks[id][1]),
    ['/round-one.html#dsa-practice', '/round-one.html#technical-quiz', '/round-one.html#coding-round'],
  )
  assert.equal(
    directRoundLinks[briefAnswers('video interview').link][1],
    '/round-one.html#mock-interview',
  )
  assert.deepEqual(briefAnswers('Round One mock interview without camera').links, [
    'roundOne',
    'interview',
  ])
})
