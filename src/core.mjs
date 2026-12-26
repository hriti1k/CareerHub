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
  return Object.fromEntries(Object.keys(emptyData()).map((k) => [k, x[k]]))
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
  'Java|Spring Boot|SQL|MySQL|PostgreSQL|JavaScript|TypeScript|React|Node.js|Angular|Python|Pandas|NumPy|TensorFlow|C|C#|C++|HTML|CSS|REST|API|Docker|Git|GitHub|AWS|Azure|Kubernetes|Figma|GitLab|Linux|Agile|Redis|MongoDB|Communication|Excel|Power BI|DSA|Data structures|Algorithms|Problem solving|Machine learning|Leadership|Testing|CI/CD|Django|Tableau|Spark|Vue|GCP|Go|PHP|Jira|OOP|Unit testing|Next.js|Swift|Kotlin|Sales|Marketing'.split(
    '|',
  )
const normal = (text) =>
  ' ' +
  text
    .toLowerCase()
    .replace(/node\.?js/g, 'nodejs')
    .replace(/react\.?js/g, 'react')
    .replace(/next\.?js/g, 'nextjs')
    .replace(/\bapis\b/g, 'api')
    .replace(/\brestful\b/g, 'rest')
    .replace(/[^a-z0-9+#]+/g, ' ')
    .trim() +
  ' '
const has = (text, w) => normal(text).includes(normal(w))
const findSkills = (t) => skills.filter((w) => has(t, w))
const verbs =
  /\b(built|designed|created|improved|reduced|developed|implemented|managed|delivered|led|launched|shipped|increased|automated|tested|integrated|wrote|debugged)\b/gi
export function analyse(input, jd = '') {
  const t = input.trim(),
    found = findSkills(t),
    target = findSkills(jd),
    matched = target.filter((w) => found.includes(w)),
    missing = target.filter((w) => !found.includes(w)),
    words = t ? t.split(/\s+/).length : 0
  const checklist = [
    [
      'Contact details',
      /\S+@\S+\.\S+/.test(t) && /\d(?:[ \d+().-]{7,})\d/.test(t),
      'Include an email address and a phone number in the main text.',
    ],
    [
      'Education',
      /\b(education|academic[s]?|university|college|degree)\b/i.test(t),
      'Add your degree, institution and expected graduation year under Education.',
    ],
    [
      'Skills section',
      /\b(skills|technologies|technical stack|toolkit)\b/i.test(t),
      'Use a clear Skills heading and group tools by type.',
    ],
    [
      'Project or work history',
      /\b(projects?|experience|internships?|employment)\b/i.test(t),
      'Add a project or internship and explain what you delivered.',
    ],
    [
      'Action verbs',
      (t.match(verbs) || []).length >= 2,
      'Begin bullets with a specific action like “Built” or “Reduced”.',
    ],
    [
      'Measurable evidence',
      /\b\d+(\.\d+)?\s*(%|ms\b|seconds?|minutes?|hours?|users?|students?|requests?|records?|tests?|teams?|customers?|projects?|endpoints?|downloads?|pages?)/i.test(
        t,
      ),
      'Add a real measurement, such as time saved or tests run. Never invent a figure.',
    ],
    [
      'Readable bullet points',
      /^\s*(?:[-•*▪]|\d+\.)\s*\S+/m.test(t),
      'Break long paragraphs into short, selectable bullet points.',
    ],
    [
      'Length check',
      words >= 150 && words <= 750,
      'Review the length. A concise student resume typically needs 150–750 words.',
    ],
  ]
  const coverage = Math.round((checklist.filter(([, v]) => v).length / checklist.length) * 100)
  const overlap = target.length ? Math.round((100 * matched.length) / target.length) : null
  return {
    words,
    found,
    matched,
    missing,
    target,
    checklist,
    coverage,
    overlap,
    score: overlap === null ? null : Math.round(0.7 * overlap + 0.3 * coverage),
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
