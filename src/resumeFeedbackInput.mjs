export const BULLET_LIMIT = 1100
export const REQUIREMENT_LIMIT = 420

// Guard common contact patterns. This cannot identify every name or private detail.
export function containsContact(text) {
  return (
    /[\w.+-]+@[\w.-]+\.[a-z]{2,}|\b(?:https?:\/\/|www\.)|\b(?:linkedin\.com|github\.com)\//i.test(
      text,
    ) || /(?:\+\d{1,3}[ .-]*)?(?:\(\d{2,4}\)[ .-]*)?\d(?:[ .-]*\d){9,14}(?!\d)/.test(text)
  )
}

const keys = new Set(['excerpt', 'requirement', 'consent'])
export function resumeFeedbackInput(value) {
  if (
    !value ||
    typeof value !== 'object' ||
    Array.isArray(value) ||
    Object.keys(value).some((key) => !keys.has(key)) ||
    value.consent !== true ||
    typeof value.excerpt !== 'string' ||
    value.excerpt.length > BULLET_LIMIT ||
    typeof value.requirement !== 'string' ||
    value.requirement.length > REQUIREMENT_LIMIT
  )
    return null
  const excerpt = value.excerpt.trim(),
    requirement = value.requirement.trim()
  if (excerpt.length < 20 || !/\p{L}/u.test(excerpt) || [excerpt, requirement].some(containsContact))
    return null
  return { excerpt, requirement }
}
