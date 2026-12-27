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
export async function clipToWav(blob) {
  const Audio = window.AudioContext || window.webkitAudioContext
  if (!Audio) throw Error('Audio decoding not supported')
  const audio = new Audio()
  try {
    const decoded = await audio.decodeAudioData(await blob.arrayBuffer())
    const pcm = decoded.getChannelData(0),
      rate = 16000,
      ratio = decoded.sampleRate / rate
    const count = Math.min(rate * 20, Math.floor(pcm.length / ratio))
    if (count < 1600) throw Error('Please speak for a little longer')
    const buf = new ArrayBuffer(44 + count * 2),
      view = new DataView(buf)
    const mark = (i, s) => [...s].forEach((c, k) => view.setUint8(i + k, c.charCodeAt(0)))
    mark(0, 'RIFF')
    view.setUint32(4, buf.byteLength - 8, true)
    mark(8, 'WAVEfmt ')
    view.setUint32(16, 16, true)
    view.setUint16(20, 1, true)
    view.setUint16(22, 1, true)
    view.setUint32(24, rate, true)
    view.setUint32(28, rate * 2, true)
    view.setUint16(32, 2, true)
    view.setUint16(34, 16, true)
    mark(36, 'data')
    view.setUint32(40, count * 2, true)
    for (let i = 0; i < count; i++) {
      const start = Math.floor(i * ratio),
        end = Math.min(pcm.length, Math.max(start + 1, Math.floor((i + 1) * ratio)))
      let sum = 0
      for (let j = start; j < end; j++) sum += pcm[j]
      view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, sum / (end - start))) * 32767, true)
    }
    const bytes = new Uint8Array(buf)
    let binary = ''
    for (let offset = 0; offset < bytes.length; offset += 8192)
      binary += String.fromCharCode(...bytes.subarray(offset, offset + 8192))
    return btoa(binary)
  } finally {
    try {
      await audio.close()
    } catch {}
  }
}
