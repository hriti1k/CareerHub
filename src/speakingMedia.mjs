export function stopTracks(stream) {
  stream?.getTracks().forEach((t) => t.stop())
}
export function preferredVoice(voices, lang) {
  const local = voices.filter(
    (v) => v.localService && v.lang?.toLowerCase().startsWith(lang.slice(0, 2).toLowerCase()),
  )
  return (
    local.find((v) =>
      /female|zira|samantha|veena|heera|ava|serena|jenny|aria|susan|tessa/i.test(v.name),
    ) ||
    local.find((v) => v.lang === lang) ||
    local[0]
  )
}
