const entries = new Set(['education', 'experience', 'projects', 'certificates'])
const bulletMarker = /^([-*•▪◦‣–—]|\d+[.)])\s+(.+)$/u

// Shared preview/export structure; only typography changes, not the saved draft.
export function resumeLayoutLines(key, value) {
  const raw = String(value ?? '')
    .trim()
    .split(/\r\n?|\n/)
    .map((line) => line.trim())
  const out = []
  for (let i = 0; i < raw.length; i++) {
    const text = raw[i]
    if (!text) {
      if (out.length && out.at(-1).type !== 'gap') out.push({ type: 'gap' })
      continue
    }
    const bullet = text.match(bulletMarker)
    if (bullet) {
      const marker = /^\d/.test(bullet[1]) ? bullet[1] : '•'
      out.push({ type: 'bullet', marker, text: bullet[2] })
      continue
    }
    if (entries.has(key)) {
      const fields = text.split(/\s+\|\s+/u)
      if (fields.length > 1 || bulletMarker.test(raw[i + 1] ?? '')) {
        out.push({ type: 'entry', text: fields[0], details: fields.slice(1).join(' | ') })
        continue
      }
    }
    out.push({ type: 'text', text })
  }
  while (out.at(-1)?.type === 'gap') out.pop()
  return out
}
