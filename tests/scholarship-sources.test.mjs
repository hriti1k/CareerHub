import assert from 'node:assert/strict'
import test from 'node:test'
import { loadScholarships, scholarshipSource } from '../scripts/scholarship-sources.mjs'

const now = Date.parse('2026-12-27T12:00:00+05:30')
const specimen = {
  smSchemeId: '1821',
  smSchemeClosed: 'N',
  smSchemePublishedFlag: 'Y',
  smSchemeAccess: null,
  smSchemeStartDate: '03/12/2026',
  smSchemeEndDate: '04/01/2027',
  smScholarshipName: 'Sample CSR Scholarship [UG] (2026–27)',
  smEntityName: 'Example  Foundation',
  smFinancialYear: '2026-2027',
  smTermsAndConditions: 'Education funds under their CSR initiative.',
  smCourseDetails: JSON.stringify({ LevelDetails: { LevelId: 4, LevelName: 'Under Graduate' } }),
  smStudentFirstName: 'never copied to the public record',
}
const html = (...rows) =>
  '<script>var a = ' +
  JSON.stringify(rows) +
  "; var lg={}; getOpenSchemes(a,lg,'openSchemeData');</script>"
const source = async (...rows) =>
  loadScholarships((url, key) => {
    assert.equal(url, 'https://www.vidyasaarathi.co.in/Vidyasaarathi/scholarship')
    assert.equal(key, scholarshipSource)
    return html(...rows)
  }, now)

test('map public date, official portal route and verified level while stripping all auxiliary fields', async () => {
  const [row] = await source(specimen, specimen)
  assert.equal(row.id, 'vidyasaarathi-1821-2026-2027')
  assert.equal(row.source, 'vidyasaarathi-open')
  assert.equal(row.kind, 'scholarships')
  assert.equal(row.title, specimen.smScholarshipName)
  assert.equal(
    row.url,
    'https://www.vidyasaarathi.co.in/Vidyasaarathi/registration/1821/Example--Foundation',
  )
  assert.equal(row.org, 'Example Foundation')
  assert.equal(row.deadline, Date.parse('2027-01-04T23:59:59.999+05:30'))
  assert.deepEqual(row.tags, ['Private', 'Undergraduate', 'Check eligibility'])
  assert.doesNotMatch(JSON.stringify(row), /never copied/)
  assert.doesNotMatch(row.about, /direct application|no fees/i)
  assert.equal((await source(specimen, specimen)).length, 1)
})

test('skip expired, future, renewal-only, private access, malformed dates and unsafe paths', async () => {
  const invalid = [
    { smSchemeEndDate: '26/12/2026' },
    { smSchemeEndDate: '31/02/2027' },
    { smSchemeEndDate: '2027-01-04' },
    { smSchemeStartDate: '01/01/2027' },
    { smScholarshipName: 'Foundation Renewal Scheme' },
    { smParentSchemeReferenceId: '111' },
    { smSchemeAccess: 'restricted' },
    { smSchemeClosed: 'Y' },
    { smSchemePublishedFlag: 'N' },
    { smSchemeId: '00/../../login' },
    { smEntityName: 'domain.com/path' },
    { smScholarshipName: '<script>no</script>' },
  ]
  assert.deepEqual(await source(...invalid.map((patch) => ({ ...specimen, ...patch }))), [])
  assert.equal((await source({ ...specimen, smSchemeEndDate: '27/12/2026' })).length, 1)
  await assert.rejects(
    loadScholarships(() => '<script>var a=[{"smSchemeId":"1"}]</script>', now),
    /unavailable/,
  )
})

test('valid empty listings are accepted, and partial metadata never becomes an eligibility conclusion', async () => {
  assert.deepEqual(await source(), [])
  const [row] = await source({
    ...specimen,
    smCourseDetails: 'not JSON',
    smTermsAndConditions: 'General terms only.',
  })
  assert.equal(row.level, undefined)
  assert.deepEqual(row.tags, ['Check eligibility'])
})
