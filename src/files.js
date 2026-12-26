import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist'
import { Unzip, UnzipInflate, strFromU8 } from 'fflate'
GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs'
const limit = 3 * 1024 * 1024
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
        result += content.items.map((v) => v.str + (v.hasEOL ? '\n' : ' ')).join('') + '\n'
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
  } else if (/\.txt$/i.test(file.name) && !data.includes(0)) result = new TextDecoder().decode(data)
  else throw Error('Use a real PDF, DOCX or plain text file.')
  if (result.trim().length < 5)
    throw Error('No selectable text. Paste the text from your resume instead.')
  return result.trim().slice(0, 60000)
}
