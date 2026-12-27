export function stopTracks(stream) {
  stream?.getTracks().forEach((t) => t.stop())
}

const quality = /\b(natural|enhanced|premium|studio|high quality)\b/i
const preferredName = /female|zira|samantha|veena|heera|ava|serena|jenny|aria|susan|tessa/i
const languageTag = (value) =>
  String(value || '')
    .toLowerCase()
    .replaceAll('_', '-')

export function preferredVoice(voices, lang, choice = '') {
  const requested = languageTag(lang)
  const base = requested.split('-')[0]
  const local = voices.filter(
    (v) => v.localService === true && languageTag(v.lang).split('-')[0] === base,
  )
  if (choice) {
    const explicit = local.find((v) => v.voiceURI === choice)
    if (explicit) return explicit
  }
  const exact = local.filter((v) => languageTag(v.lang) === requested)
  const enhanced = (list) => list.find((v) => quality.test(v.name))
  const familiar = (list) => list.find((v) => preferredName.test(v.name))
  return enhanced(exact) || enhanced(local) || familiar(exact) || exact[0] || familiar(local) || local[0]
}

export function speechPlan(input, voices, { lang = 'en-IN', choice = '', speed = 'clear' } = {}) {
  const parts = Array.isArray(input) ? input : [{ text: input, lang }]
  const plan = []
  for (const part of parts) {
    const text = typeof part?.text === 'string' ? part.text.trim().replace(/\s+/g, ' ') : ''
    if (!text) continue
    const locale = part.lang || lang
    const english = languageTag(locale).split('-')[0] === 'en'
    const voice =
      preferredVoice(voices, locale, english ? choice : '') || preferredVoice(voices, 'en-IN', choice)
    if (!voice) return []
    const rate = speed === 'slow' ? 0.74 : speed === 'normal' ? 0.94 : 0.85
    const pause = part.model ? 310 : 230
    plan.push({ text, voice, rate: part.model ? rate - 0.05 : rate, pause })
  }
  return plan
}

// The browser owns speech recognition. Only final results may be submitted.
export function speechTranscript(results) {
  const chunks = Array.from(results || [], (row) => ({
    text: typeof row?.[0]?.transcript === 'string' ? row[0].transcript.trim() : '',
    final: row?.isFinal === true,
  })).filter((row) => row.text)
  const join = (rows) =>
    rows
      .map((row) => row.text)
      .join(' ')
      .slice(0, 2000)
      .trim()
  return {
    draft: join(chunks),
    final: join(chunks.filter((row) => row.final)),
    pending: chunks.some((row) => !row.final),
  }
}
