export const resumeSections = {
  summary: 'Summary',
  education: 'Education',
  skills: 'Skills',
  experience: 'Experience',
  projects: 'Projects',
  certificates: 'Certifications',
  languages: 'Languages',
}

export const blankResume = {
  name: '',
  email: '',
  phone: '',
  location: '',
  contact: '',
  links: '',
  summary: '',
  education: '',
  skills: '',
  projects: '',
  experience: '',
  certificates: '',
  languages: '',
  template: 'Modern',
}

export function formatResume(profile) {
  const clean = (value) => (value ?? '').trim()
  const fields = [profile.email, profile.phone, profile.location].map(clean).filter(Boolean)
  return {
    ...profile,
    name: clean(profile.name),
    contact: fields.length ? fields.join(' | ') : clean(profile.contact),
    links: clean(profile.links),
    ...Object.fromEntries(Object.keys(resumeSections).map((key) => [key, clean(profile[key])])),
  }
}

export function resumeAsText(formatted) {
  return [
    formatted.name,
    formatted.contact,
    formatted.links,
    ...Object.entries(resumeSections).map(
      ([key, title]) => formatted[key] && title + '\n' + formatted[key],
    ),
  ]
    .filter(Boolean)
    .join('\n\n')
}

const corrections = {
  acheived: 'achieved',
  achived: 'achieved',
  asociated: 'associated',
  collabrated: 'collaborated',
  consistant: 'consistent',
  coordianted: 'coordinated',
  delevoped: 'developed',
  developped: 'developed',
  efficency: 'efficiency',
  enviroment: 'environment',
  implmented: 'implemented',
  improvment: 'improvement',
  intergrated: 'integrated',
  maintaned: 'maintained',
  managment: 'management',
  optimzied: 'optimized',
  perfomance: 'performance',
  succesfully: 'successfully',
  troublshooting: 'troubleshooting',
  writting: 'writing',
}

export function lineSuggestions(profile) {
  const suggestions = []
  // Keep institutions, project titles, technical keywords, dates and links out of the rewriting path.
  for (const section of ['summary', 'experience', 'projects']) {
    const lines = (profile[section] ?? '').split(/\r\n?|\n/)
    lines.forEach((before, index) => {
      const bullet = before.match(/^(\s*(?:[-*•▪]|\d+\.)\s+)(.+)$/u)
      if (!bullet && section !== 'summary') return
      const body = bullet?.[2] ?? before
      if (!body.trim() || /https?:\/\/|@|[|]/i.test(body)) return
      const after = body
        .replace(/\b[a-zA-Z]+\b/g, (word, offset) => {
          const lower = word.toLowerCase()
          if (!Object.hasOwn(corrections, lower)) return word
          if (word === lower) return corrections[lower]
          // At the start of a bullet, only fix known misspelled action verbs.
          if (
            bullet &&
            offset === 0 &&
            /^(?:delevoped|developped|implmented|intergrated|maintaned|optimzied|collabrated|coordianted|acheived|achived)$/.test(
              lower,
            ) &&
            /^[A-Z][a-z]+$/.test(word)
          ) {
            return corrections[lower][0].toUpperCase() + corrections[lower].slice(1)
          }
          return word
        })
        .replace(/ {2,}/g, ' ')
        .replace(/[ \t]+([,.;])/g, '$1')
        .trimEnd()
      const next = (bullet?.[1] ?? '') + after
      if (next !== before) {
        suggestions.push({ section, index, before, after: next, note: 'Fix a common typo or spacing.' })
      }
      if (bullet && /^responsible for\b|^helped (?:with|to)\b|^worked on\b/i.test(body)) {
        suggestions.push({
          section,
          index,
          before,
          note: 'Name your specific action, such as Built, Tested, or Documented, only if that is what you did.',
        })
      }
      if (bullet && body.trim().split(/\s+/u).length > 32) {
        suggestions.push({
          section,
          index,
          before,
          note: 'Consider splitting this long bullet into one action and one result.',
        })
      }
    })
  }
  return suggestions.slice(0, 24)
}

export function applyLineSuggestion(profile, item, undo = false) {
  if (!item.after || !Object.hasOwn(resumeSections, item.section)) return profile
  const value = profile[item.section] ?? ''
  const lines = value.split(/(\r\n?|\n)/)
  const index = item.index * 2
  if (lines[index] !== (undo ? item.after : item.before)) return profile
  lines[index] = undo ? item.before : item.after
  return { ...profile, [item.section]: lines.join('') }
}
