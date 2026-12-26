import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist'
import { Unzip, UnzipInflate, strFromU8 } from 'fflate'
GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs'
const limit = 3 * 1024 * 1024
function pageText(items) {
  let text = ''
  let lastY
  for (const item of items) {
    if (!('str' in item)) continue
    const y = item.transform?.[5]
    const rotated = Math.abs(item.transform?.[1] || 0) > 0.1
    // Keep PDF content order; use the baseline only for missing line breaks on horizontal text.
    if (
      !rotated &&
      Number.isFinite(y) &&
      Number.isFinite(lastY) &&
      Math.abs(y - lastY) > Math.max(2, Math.abs(item.height || 0) * 0.5) &&
      !text.endsWith('\n')
    ) {
      text = text.trimEnd() + '\n'
    }
    text += item.str + (item.hasEOL ? '\n' : ' ')
    if (!rotated && Number.isFinite(y) && item.str.trim()) lastY = y
  }
  return text
}
export async function readResume(file) {
  if (!file || file.size > limit || file.size === 0) throw Error('Select a non-empty file up to 3 MB.')
  const data = new Uint8Array(await file.arrayBuffer())
  const sig = String.fromCharCode(...data.subarray(0, 5))
  let result = ''
  if (/\.pdf$/i.test(file.name) && sig === '%PDF-') {
    const docTask = getDocument({
      data,
      isEvalSupported: false,
      useWasm: false,
      disableFontFace: true,
      stopAtErrors: true,
      maxImageSize: 1000000,
      standardFontDataUrl: location.origin + '/standard_fonts/',
    })
    try {
      const doc = await docTask.promise
      if (doc.numPages > 10) throw Error('Please choose a resume with 10 pages or fewer.')
      for (let i = 1; i <= doc.numPages; i++) {
        const page = await doc.getPage(i),
          content = await page.getTextContent()
        result += pageText(content.items) + '\n'
        if (result.length > 60000) break
      }
    } finally {
      await docTask.destroy()
    }
  } else if (/\.docx$/i.test(file.name) && sig.startsWith('PK\u0003\u0004')) {
    // Only inflate the main Word XML, never render document HTML, embedded objects or external relationships.
    const chunks = []
    let bytes = 0,
      seen = 0,
      found = false
    const unzip = new Unzip((entry) => {
      if (++seen > 400) throw Error('Too many parts in this document.')
      if (entry.name !== 'word/document.xml') return
      if (found || entry.originalSize > 4 * 1024 * 1024)
        throw Error('Please use a simpler Word document.')
      found = true
      entry.ondata = (err, chunk) => {
        if (err) throw err
        bytes += chunk.length
        if (bytes > 4 * 1024 * 1024) throw Error('Document text is too large.')
        chunks.push(chunk.slice())
      }
      entry.start()
    })
    unzip.register(UnzipInflate)
    for (let offset = 0; offset < data.length; offset += 2048)
      unzip.push(data.subarray(offset, offset + 2048), offset + 2048 >= data.length)
    const buf = new Uint8Array(bytes)
    let at = 0
    for (const part of chunks) {
      buf.set(part, at)
      at += part.length
    }
    const xml = strFromU8(buf)
    if (!found || /<!DOCTYPE|<!ENTITY/i.test(xml)) throw Error('Unsupported document structure.')
    const dom = new DOMParser().parseFromString(xml, 'application/xml')
    if (dom.querySelector('parsererror')) throw Error('Could not read this Word document.')
    result = Array.from(dom.getElementsByTagNameNS('*', 'p'), (p) =>
      Array.from(p.getElementsByTagNameNS('*', 't'), (t) => t.textContent).join(''),
    ).join('\n')
  } else if (/\.txt$/i.test(file.name)) {
    const isLe = data[0] === 0xff && data[1] === 0xfe
    const isBe = data[0] === 0xfe && data[1] === 0xff
    if (!isLe && !isBe && data.includes(0)) throw Error('Use a real PDF, DOCX or plain text file.')
    try {
      result = new TextDecoder(isLe ? 'utf-16le' : isBe ? 'utf-16be' : 'utf-8', { fatal: true }).decode(
        data,
      )
    } catch {
      throw Error('Use a real PDF, DOCX or plain text file encoded as UTF-8 or UTF-16.')
    }
  } else throw Error('Use a real PDF, DOCX or plain text file.')
  if (result.trim().length < 5)
    throw Error('No selectable text. Paste the text from your resume instead.')
  return result.trim().slice(0, 60000)
}
