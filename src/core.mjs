import { normalizeInterviewProgress } from './interviewLevels.mjs'
import { normalizePlacementAnswers, normalizePlacementUnlocks } from './placementLevels.mjs'

export const day = 86400000
export const statuses = ['Saved', 'Applied', 'Interview', 'Offer', 'Rejected', 'Withdrawn']
export const kinds = ['internships', 'jobs', 'certificates', 'courses', 'scholarships', 'hackathons']
export const locales = ['English', 'Hindi', 'Hinglish']
export const niceDate = (d, clock = false) =>
  d
    ? new Date(d).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        ...(clock ? { hour: '2-digit', minute: '2-digit' } : {}),
      })
    : 'Not checked'
export const isoLocal = (d) => new Date(+d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
export const unique = (a) => [...new Set(a.filter(Boolean))]
export const safeURL = (s) => {
  try {
    const u = new URL(s)
    return u.protocol === 'https:' && !u.username && !u.password && u.hostname.includes('.')
      ? u.href
      : null
  } catch {
    return null
  }
}
export const openFor = (r, now = Date.now()) =>
  (!r.deadline || r.deadline > now) &&
  (!r.source || !['jobs', 'internships', 'hackathons'].includes(r.kind) || now - r.at < 7 * day)
export const price = (r, now = Date.now()) =>
  r.rule && r.rule !== 'tutorial' && (!r.at || now - r.at > 48 * 3600000)
    ? 'Check fee'
    : r.fee || 'Check fee'
export const costKind = (r) => ['courses', 'certificates'].includes(r.kind)
export function searchable(r) {
  return [r.title, r.org, r.place, r.mode, r.kind, r.level, price(r), r.exam, ...r.tags]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
    .replaceAll('javascript', 'js javascript')
}
export function matches(text, q) {
  const words = text.toLowerCase().split(/[^\p{L}0-9+#.]+/u)
  return q
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .every(
      (w) =>
        !w ||
        (w === 'java' || w === 'c' || w === 'sql' || w === 'ai' || w === 'js'
          ? words.includes(w)
          : text.toLowerCase().includes(w)),
    )
}
export const emptyData = () => ({
  theme: 'dark',
  saved: [],
  recent: [],
  apps: [],
  done: [],
  answers: {},
  placementAnswers: {},
  placementUnlocks: {},
  interviewProgress: normalizeInterviewProgress(),
  track: 'Java developer',
  locale: 'English',
  draft: null,
})
export function validData(x) {
  const list = (a) =>
    Array.isArray(a) && a.length <= 3000 && a.every((i) => typeof i === 'string' && i.length < 220)
  if (
    !x ||
    !list(x.saved) ||
    !list(x.done) ||
    !list(x.recent) ||
    !locales.includes(x.locale) ||
    typeof x.track !== 'string' ||
    !['light', 'dark'].includes(x.theme)
  )
    return false
  if (
    !Array.isArray(x.apps) ||
    x.apps.length > 1000 ||
    x.apps.some(
      (a) =>
        !a ||
        !statuses.includes(a.status) ||
        ['id', 'role', 'org', 'date', 'notes', 'url'].some((k) => typeof a[k] !== 'string') ||
        (a.url && !safeURL(a.url)) ||
        (a.date && !/^\d{4}-\d\d-\d\d$/.test(a.date)),
    )
  )
    return false
  if (
    !x.answers ||
    Array.isArray(x.answers) ||
    typeof x.answers !== 'object' ||
    Object.values(x.answers).some((v) => !Number.isInteger(v) || v < 0 || v > 3)
  )
    return false
  return (
    !x.draft ||
    (typeof x.draft === 'object' &&
      !Array.isArray(x.draft) &&
      Object.values(x.draft).every((v) => typeof v === 'string'))
  )
}
export function backupData(x) {
  if (!validData(x)) throw Error('Invalid backup')
  const selected = Object.fromEntries(Object.keys(emptyData()).map((k) => [k, x[k]]))
  return {
    ...selected,
    placementAnswers: normalizePlacementAnswers(x.placementAnswers, x.answers),
    placementUnlocks: normalizePlacementUnlocks(x.placementUnlocks),
    interviewProgress: normalizeInterviewProgress(x.interviewProgress),
  }
}
export function calendar(a, now = new Date()) {
  const stamp = now
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '')
  const escape = (s) =>
    s
      .replaceAll('\\', '\\\\')
      .replace(/\r?\n/g, '\\n')
      .replace(/[;,]/g, (c) => '\\' + c)
      .replaceAll('\r', '')
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//CareerHub//Reminders//EN',
    'BEGIN:VEVENT',
    'UID:' + escape(a.id) + '@careerhub.local',
    'DTSTAMP:' + stamp,
    'DTSTART;VALUE=DATE:' + a.date.replaceAll('-', ''),
    'SUMMARY:' + escape(a.role + ' • ' + a.org),
    'DESCRIPTION:' + escape(a.notes + '\n' + a.url),
    'BEGIN:VALARM',
    'TRIGGER:-P1D',
    'ACTION:DISPLAY',
    'DESCRIPTION:CareerHub reminder',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n')
}
export function download(name, body, type = 'text/plain') {
  const u = URL.createObjectURL(new Blob([body], { type }))
  const link = document.createElement('a')
  link.href = u
  link.download = name
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(u), 2000)
}
export const skills =
  'Java|Spring Boot|SQL|MySQL|PostgreSQL|JavaScript|TypeScript|React|Node.js|Angular|Python|Pandas|NumPy|TensorFlow|C|C#|C++|HTML|CSS|REST|API|Docker|Git|GitHub|AWS|Azure|Kubernetes|Figma|GitLab|Linux|Agile|Redis|MongoDB|Communication|Excel|Power BI|DSA|Data structures|Algorithms|Problem solving|Machine learning|Leadership|Testing|CI/CD|Django|Tableau|Spark|Vue|GCP|Go|PHP|Jira|OOP|Unit testing|Swift|Kotlin|Sales|Marketing|React Native|Express.js|FastAPI|GraphQL|HTML5|Tailwind CSS|Next.js|Svelte|Jest|Playwright|Selenium|JUnit|GitHub Actions|Terraform|Ansible|Data analysis|Data visualization|ETL|Apache Kafka|Airflow|scikit-learn|PyTorch|Statistics|Regression|Accounting|Bookkeeping|Tally|Financial modeling|Financial reporting|Budgeting|Auditing|Payroll|Accounts payable|Accounts receivable|Customer service|Customer support|Technical support|CRM|Salesforce|Lead generation|Market research|SEO|Content writing|Digital marketing|Google Analytics|Recruitment|Talent acquisition|Human resources|Procurement|Inventory management|Supply chain|Project management|Stakeholder management|Business analysis|Data entry|Microsoft Office|Copywriting|Graphic design|Adobe Photoshop|Adobe Illustrator'.split(
    '|',
  )
const normal = (text) =>
  ' ' +
  text
    .toLowerCase()
    .replace(/node\.?js/g, 'nodejs')
    .replace(/react\.?js/g, 'react')
    .replace(/next\.?js/g, 'nextjs')
    .replace(/express\.?js/g, 'expressjs')
    .replace(/\bgolang\b/g, 'go')
    .replace(/\bapis\b/g, 'api')
    .replace(/\brestful\b/g, 'rest')
    .replace(/[^a-z0-9+#]+/g, ' ')
    .trim() +
  ' '
const has = (text, w) => normal(text).includes(normal(w))
const findSkills = (t) => {
  const value = normal(t)
  return skills.filter((w) => {
    const key = normal(w)
    if (!value.includes(key)) return false
    if (
      w === 'Go' &&
      !/\bgolang\b|\bgo (?:development|programming|language|engineer|developer)\b|(?:^|[,:;])\s*go\s*(?:[,:;]|$)|\b(?:in|with|using) Go\b/m.test(
        t,
      )
    )
      return false
    const moreSpecific = skills.filter((other) => other !== w && normal(other).includes(key))
    if (!moreSpecific.length) return true
    const withoutPhrases = moreSpecific.reduce(
      (text, other) => text.replaceAll(normal(other), ' '),
      value,
    )
    return withoutPhrases.includes(key)
  })
}
const action =
  /\b(built|designed|created|improved|reduced|developed|implemented|managed|delivered|led|launched|shipped|increased|automated|tested|integrated|wrote|debugged|analysed|analyzed|deployed|documented|maintained|refactored|validated|configured|optimized|optimised|measured)\b/i
const bullet = /^\s*(?:[-•*▪◦‣]|\d+[.)])\s+/
const metric =
  /\b\d+(?:[.,]\d+)?\s*(?:%|ms\b|seconds?\b|minutes?\b|hours?\b|users?\b|students?\b|requests?\b|records?\b|tests?\b|teams?\b|customers?\b|endpoints?\b|downloads?\b|pages?\b)/i
const headings = {
  education: /^(education|academic (?:background|qualifications)|qualifications)\s*(?::|$)/i,
  skills: /^(?:(?:technical|core|relevant) )?(skills|technologies|tech stack|toolkit)\s*(?::|$)/i,
  work: /^(?:(?:professional|relevant|work|selected|academic|personal) )?(experience|projects?|internships?|employment|work history)\s*(?::|$)/i,
}
const countWords = (text) => (text.match(/[\p{L}\p{N}][\p{L}\p{N}+#'-]*/gu) || []).length

export function inspectResume(text) {
  const value = String(text ?? '').trim()
  const words = countWords(value)
  const lines = value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
  const unreadable = (value.match(/[\uFFFD\u0000-\u0008\u000B\u000C\u000E-\u001F]/gu) || []).length
  const letters = (value.match(/\p{L}/gu) || []).length
  const singleLetters = (value.match(/(?:^|\s)\p{L}(?=\s|$)/gu) || []).length
  let error = ''
  if (!value) error = 'Upload a resume or paste its text before scanning.'
  else if (unreadable > 3 || (words >= 20 && singleLetters / words > 0.55))
    error = 'The extracted text looks garbled. Re-export with selectable text or paste a clean copy.'
  else if (words < 30 || letters < 100)
    error =
      'There is too little readable text to score. Paste the complete resume or upload a text-based copy.'
  return { words, lines, error }
}

export function analyse(input, jd = '') {
  const t = String(input ?? '').trim()
  const description = String(jd ?? '').trim()
  const { words, lines, error } = inspectResume(t)
  const found = findSkills(t)
  const target = findSkills(description)
  const matched = target.filter((w) => found.includes(w))
  const missing = target.filter((w) => !found.includes(w))
  const evidenceLines = lines.filter((line) => {
    const body = line.replace(bullet, '')
    return (
      countWords(body) >= 6 && action.test(body) && !/\b(?:no|not|never|learning|beginner)\b/i.test(body)
    )
  })
  const evidenced = matched.filter((skill) => evidenceLines.some((line) => has(line, skill)))
  const mentioned = matched.filter((skill) => !evidenced.includes(skill))
  const paragraphs = lines.filter((line) => countWords(line) > 55)
  const counts = new Map()
  for (const line of lines) {
    if (countWords(line) >= 4) {
      const key = normal(line)
      counts.set(key, (counts.get(key) || 0) + 1)
    }
  }
  const repeatedLines = [...counts.values()].reduce((sum, count) => sum + count - 1, 0)
  const workHeading = lines.some((line) => headings.work.test(line))
  const eduHeading = lines.some((line) => headings.education.test(line))
  const skillsHeading = lines.some((line) => headings.skills.test(line))
  const checklist = [
    [
      'Contact details',
      /[^\s@]+@[^\s@]+\.[a-z]{2,}/i.test(t) && /\d(?:[ \d()+.-]{7,})\d/.test(t),
      'Keep an email and phone number in selectable text near your name.',
    ],
    [
      'Education heading',
      eduHeading,
      'Label an Education section with your degree, institution and graduation date.',
    ],
    [
      'Skills heading',
      skillsHeading,
      'Use a standard Skills heading. Group tools you can discuss in an interview.',
    ],
    [
      'Experience or project evidence',
      workHeading && evidenceLines.length >= 2,
      'Under Projects or Experience, add two distinct bullets showing what you built, did or delivered.',
    ],
    [
      'Quantified outcome',
      evidenceLines.some((line) => metric.test(line)),
      'If you have a real measurement, add it to the relevant action bullet with context. Do not invent numbers.',
    ],
    [
      'Readable bullets',
      lines.filter((line) => bullet.test(line) && countWords(line) >= 5).length >= 2 &&
        paragraphs.length === 0,
      'Use at least two concise bullets rather than one long paragraph.',
    ],
    [
      'Useful length',
      words >= 100 && words <= 850,
      'Check that the text is complete and concise. Length is a guideline, not an employer rule.',
    ],
    [
      'Clean extraction',
      !error && lines.length >= 5 && repeatedLines < 2,
      'Check the extracted line order, remove repeated text and use a single-column export if needed.',
    ],
  ]
  const coverage = Math.round((checklist.filter(([, pass]) => pass).length / checklist.length) * 100)
  const overlap = target.length ? Math.round((100 * matched.length) / target.length) : null
  const evidence = target.length ? Math.round((100 * evidenced.length) / target.length) : null
  const jdIssue = !description
    ? 'Paste the job description to calculate a role match.'
    : countWords(description) < 12
      ? 'Paste the full job description with responsibilities and requirements, not just a skill list.'
      : !target.length
        ? 'No skills in the current vocabulary were found. Compare the job requirements manually.'
        : ''
  // Reserve five points for unknown employer screening criteria; a local text check never certifies a perfect resume.
  const components =
    overlap === null
      ? null
      : {
          keywords: Math.round(overlap * 0.5),
          evidence: Math.round(evidence * 0.3),
          structure: Math.round(coverage * 0.15),
        }
  return {
    words,
    found,
    matched,
    missing,
    target,
    checklist,
    coverage,
    overlap,
    evidence,
    evidenced,
    mentioned,
    components,
    error,
    jdIssue,
    repeatedLines,
    score:
      error || jdIssue || !components
        ? null
        : components.keywords + components.evidence + components.structure,
  }
}
export function feedback(answer, keys) {
  const words = answer.trim().split(/\s+/).filter(Boolean).length
  const seen = keys.filter((k) => answer.toLowerCase().includes(k.toLowerCase()))
  const checks = [
    ['Give enough detail to explain your reasoning.', words >= 25],
    [
      'Give a concrete example, metric or project.',
      /\b(example|project|built|used|implemented|because|when|result|situation|impact)\b|\d/i.test(
        answer,
      ),
    ],
    ['Mention a relevant idea in your own words.', seen.length > 0],
    ['Keep the response focused.', words <= 180 && words >= 8],
  ]
  return { checks, seen, score: checks.filter((c) => c[1]).length * 25 }
}
export function briefAnswers(question, locale) {
  const q = question.toLowerCase()
  const choices = [
    [
      /resume|cv\b|ats/,
      [
        'Pick one role, highlight a relevant project and compare your skills with the job description. Keep only skills you can explain.',
        'एक भूमिका चुनें, उससे जुड़ा प्रोजेक्ट लिखें और नौकरी की ज़रूरतों से अपने कौशल मिलाएँ।',
        'Ek role chuno, relevant project likho aur JD se skills match karo. Sirf wahi skills rakho jo explain kar sako.',
      ],
      'ats',
    ],
    [
      /scholar|fees|scholarship|छात्रवृत्ति/,
      [
        'Start with the National Scholarship Portal. Check domicile, family income, year of study and deadlines before uploading documents.',
        'पहले राष्ट्रीय छात्रवृत्ति पोर्टल पर राज्य, आय, पढ़ाई का वर्ष और अंतिम तारीख देखें।',
        'Pehle NSP par domicile, family income, study year aur deadline check karo.',
      ],
      'scholarships',
    ],
    [
      /intern|job|apply|नौकरी/,
      [
        'Shortlist three roles that fit your location and graduation date. Tailor your project bullets to each role and record the follow-up date.',
        'अपने स्थान और डिग्री वर्ष के अनुसार तीन भूमिकाएँ चुनें। प्रोजेक्ट का विवरण बदलें और अगली तारीख दर्ज करें।',
        'Location aur graduation year se teen roles shortlist karo. Resume tailor karke follow-up date save karo.',
      ],
      q.includes('intern') ? 'internships' : 'jobs',
    ],
    [
      /certif|course|प्रमाण/,
      [
        'Choose one project-based course. Verify the credential fee separately and finish one portfolio example before starting another course.',
        'एक प्रोजेक्ट वाला कोर्स चुनें। प्रमाणपत्र की फीस अलग से जाँचें और पहले एक प्रोजेक्ट पूरा करें।',
        'Ek project-based course chuno. Certificate ki fee alag se check karo aur ek project complete karo.',
      ],
      'certificates',
    ],
    [
      /interview|placement|dsa|इंटरव्यू/,
      [
        'Alternate timed coding practice with one spoken project explanation. Review each answer and note the edge case you missed.',
        'समय तय करके कोडिंग करें और एक प्रोजेक्ट बोलकर समझाएँ। छूटे हुए मामलों की सूची बनाएं।',
        'Ek timed DSA question karo, phir apna project bol kar samjhao. Miss hue edge cases note karo.',
      ],
      'interview',
    ],
    [
      /java\b|spring/,
      [
        'Practise classes and collections, then SQL joins. Build a Spring Boot API with input validation and tests. Document how to run it.',
        'Java में क्लास और कलेक्शन के बाद SQL joins सीखें। Spring Boot API बनाएँ और टेस्ट लिखें।',
        'Classes aur collections ke baad SQL joins karo. Spring Boot API banao, inputs validate karo aur tests likho.',
      ],
      'roadmap',
    ],
    [
      /project|idea/,
      [
        'Pick one user problem, define three core actions and build the smallest complete flow. Show screenshots and tests in your README.',
        'एक समस्या चुनें और तीन ज़रूरी काम तय करें। प्रोजेक्ट के स्क्रीनशॉट और टेस्ट जोड़ें।',
        'Ek problem aur teen main actions chuno. Working flow banao aur README mein screenshots aur tests dalo.',
      ],
      'projects',
    ],
  ]
  const [, answers, link] = choices.find(([rx]) => rx.test(q)) || [
    null,
    [
      'Choose a target role and compare its requirements with your current skills. Finish the next milestone and build a small project this week.',
      'एक लक्ष्य चुनें, अपनी स्किल्स मिलाएँ और इस हफ्ते एक छोटा प्रोजेक्ट पूरा करें।',
      'Ek target role chuno, skills compare karo aur is week ek chhota project complete karo.',
    ],
    'roadmap',
  ]
  return { text: answers[locales.indexOf(locale)] || answers[0], link }
}
