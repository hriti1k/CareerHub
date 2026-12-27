import { resumeLayoutLines } from './resume-layout.mjs'

// A4 text PDF. Coordinates and standard font widths are in points and thousandths of an em.
const fonts = ['Helvetica','Helvetica-Bold','Times-Roman','Times-Bold']
const extra = '€\0‚ƒ„…†‡ˆ‰Š‹Œ\0Ž\0\0‘’“”•–—˜™š›œ\0žŸ'
function encode(text) {
  return Array.from(text.normalize('NFC').replace(/\t/g,'    '), ch => {
    const n = ch.codePointAt(0)
    if ((n>=32 && n<=126) || (n>=160 && n<=255)) return n
    if (n && extra.includes(ch)) return extra.indexOf(ch)+128
    throw Error('For this alphabet or symbol, use Print / PDF → Save as PDF.')
  })
}
export function makeResumePDF(r, sections) {
  const classic = r.template === 'Classic', base = classic ? 2 : 0
  const pages = [[]]
  let y = 793
  function room(height) {
    if (y-height < 42) {
      if (pages.length >= 10) throw Error('Please shorten your resume to 10 pages or use Print / PDF.')
      pages.push([])
      y = 793
    }
  }
  const regular = '0.10 0.13 0.17'
  const secondary = '0.22 0.26 0.31'
  function wrapped(value, size, bold = false, maxWidth = 499) {
    const font = base + Number(bold)
    const width = (byte) => (widths[font][byte - 32] ?? 550) * size / 1000
    const lines = []
    for (const raw of String(value ?? '').trim().split(/\r\n?|\n/)) {
      const bytes = encode(raw.trim())
      if (!bytes.length) continue
      let start = 0
      while (start < bytes.length) {
        let end = start, space = -1, length = 0
        while (end < bytes.length && length + width(bytes[end]) <= maxWidth) {
          if (bytes[end] === 32) space = end
          length += width(bytes[end++])
        }
        if (end < bytes.length && space > start && bytes[end] !== 32) end = space
        const line = bytes.slice(start, end)
        lines.push({ font, size, length: line.reduce((sum, byte) => sum + width(byte), 0), hex: line.map(byte => byte.toString(16).padStart(2, '0')).join('') })
        start = end
        while (bytes[start] === 32) start++
      }
    }
    return lines
  }
  function draw(line, x, at, color) {
    pages.at(-1).push('BT /F'+line.font+' '+line.size+' Tf '+color+' rg '+x.toFixed(2)+' '+at.toFixed(2)+' Td <'+line.hex+'> Tj ET')
  }
  function paragraph(lines, { indent = 0, center = false, color = regular, marker } = {}) {
    if (!lines.length) return
    const fullHeight = lines.length * (lines[0].size + 4)
    // Avoid splitting short wrapped lines. Very long entries may span pages.
    room(fullHeight <= 50 ? fullHeight : Math.min(2, lines.length) * (lines[0].size + 4))
    lines.forEach((line, i) => {
      room(line.size + 4)
      y -= line.size
      if (i === 0 && marker) draw(marker, 48, y, color)
      draw(line, center ? (595 - line.length) / 2 : 48 + indent, y, color)
      y -= 4
    })
  }

  paragraph(wrapped(r.name, 23, true), { center: classic })
  for (const value of [r.contact, r.links]) {
    if (value?.trim()) paragraph(wrapped(value, 10), { center: classic, color: secondary })
  }

  function entryMetrics(block, next) {
    const heading = wrapped(block.text, 11, true)
    const details = wrapped(block.details, 10)
    const indent = /^\d/.test(next?.marker ?? '') ? 23 : 12
    const bullet = next?.type === 'bullet' ? wrapped(next.text, 11, false, 499 - indent) : []
    const need = Math.min(110, heading.length * 15 + details.length * 14) + Math.min(45, bullet.length * 15)
    return { heading, details, need }
  }
  function sectionOpeningRoom(first, next) {
    if (first.type === 'entry') return entryMetrics(first, next).need
    const indent = first.type !== 'bullet' ? 0 : /^\d/.test(first.marker) ? 23 : 12
    const full = wrapped(first.text, 11, false, 499 - indent).length * 15
    return full <= 50 ? full : 30
  }

  for (const [key, title] of Object.entries(sections)) {
    const blocks = resumeLayoutLines(key, r[key])
    if (!blocks.length) continue
    room(30 + sectionOpeningRoom(blocks[0], blocks[1]))
    y -= 10
    paragraph(wrapped(title.toUpperCase(), 11, true), { color: classic ? '0 0 0' : '0.09 0.25 0.39' })
    pages.at(-1).push('0.61 0.67 0.73 RG 0.6 w 48 '+y.toFixed(2)+' m 547 '+y.toFixed(2)+' l S')
    y -= 5
    blocks.forEach((block, i) => {
      if (block.type === 'gap') y -= 5
      else if (block.type === 'entry') {
        const { heading, details, need } = entryMetrics(block, blocks[i + 1])
        room(need + (i ? 4 : 0))
        if (i) y -= 4
        paragraph(heading)
        paragraph(details, { color: secondary })
      } else if (block.type === 'bullet') {
        const numbered = /^\d/.test(block.marker)
        const indent = numbered ? 23 : 12
        paragraph(wrapped(block.text, 11, false, 499 - indent), {
          indent, marker: wrapped(block.marker, 11)[0],
        })
      } else paragraph(wrapped(block.text, 11))
    })
  }
  // All object contents are ASCII, so string offsets equal file byte offsets.
  const refs=fonts.map((_,i)=>'/F'+i+' '+(3+i)+' 0 R').join(' ')
  const objects=['<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map((_,i)=>(7+i*2)+' 0 R').join(' ')+'] >>',
    ...fonts.map(name=>'<< /Type /Font /Subtype /Type1 /BaseFont /'+name+' /Encoding /WinAnsiEncoding >>')]
  for(const page of pages) {
    const content=page.join('\n')+'\n'
    objects.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << '+refs+' >> >> /Contents '+(objects.length+2)+' 0 R >>',
      '<< /Length '+content.length+' >>\nstream\n'+content+'endstream')
  }
  let pdf='%PDF-1.4\n', table='xref\n0 '+(objects.length+1)+'\n0000000000 65535 f \n'
  objects.forEach((obj,i)=>{
    table+=String(pdf.length).padStart(10,'0')+' 00000 n \n'
    pdf+=(i+1)+' 0 obj\n'+obj+'\nendobj\n'
  })
  return new TextEncoder().encode(pdf+table+'trailer\n<< /Size '+(objects.length+1)+' /Root 1 0 R >>\nstartxref\n'+pdf.length+'\n%%EOF\n')
}
export function saveResumePDF(profile, sections, download, toast) {
  try {
    const name=profile.name.trim().replace(/[^a-z0-9-]+/gi,'_')
    download(name+'_Resume.pdf',makeResumePDF(profile, sections),'application/pdf')
  } catch (error) { toast(error.message) }
}
const widths = [[278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584,1000,556,1000,222,556,333,1000,556,556,333,1000,667,333,1000,1000,611,1000,1000,222,222,333,333,350,556,1000,333,1000,500,333,944,1000,500,500,278,333,556,556,556,556,260,556,333,737,370,556,584,333,737,333,400,584,333,333,333,556,537,278,333,333,365,556,834,834,834,611,667,667,667,667,667,667,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,500,556,556,556,556,278,278,278,278,556,556,556,556,556,556,556,584,611,556,556,556,556,500,556,500],[278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584,1000,556,1000,278,556,500,1000,556,556,333,1000,667,333,1000,1000,611,1000,1000,278,278,500,500,350,556,1000,333,1000,556,333,944,1000,500,556,278,333,556,556,556,556,280,556,333,737,370,556,584,333,737,333,400,584,333,333,333,611,556,278,333,333,365,556,834,834,834,611,722,722,722,722,722,722,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,556,556,556,556,556,278,278,278,278,611,611,611,611,611,611,611,584,611,611,611,611,611,556,611,556],[250,333,408,500,500,833,778,180,333,333,500,564,250,333,250,278,500,500,500,500,500,500,500,500,500,500,278,278,564,564,564,444,921,722,667,667,722,611,556,722,722,333,389,722,611,889,722,722,556,722,667,556,611,722,722,944,722,722,611,333,278,333,469,500,333,444,500,444,500,444,333,500,500,278,278,500,278,778,500,500,500,500,333,389,278,500,500,722,500,500,444,480,200,480,541,1000,500,1000,333,500,444,1000,500,500,333,1000,556,333,889,1000,611,1000,1000,333,333,444,444,350,500,1000,333,980,389,333,722,1000,444,500,250,333,500,500,500,500,200,500,333,760,276,500,564,333,760,333,400,564,300,300,333,500,453,250,333,300,310,500,750,750,750,444,722,722,722,722,722,722,889,667,611,611,611,611,333,333,333,333,722,722,722,722,722,722,722,564,722,722,722,722,722,722,556,500,444,444,444,444,444,444,667,444,444,444,444,444,278,278,278,278,500,500,500,500,500,500,500,564,500,500,500,500,500,500,500,500],[250,333,555,500,500,1000,833,278,333,333,500,570,250,333,250,278,500,500,500,500,500,500,500,500,500,500,333,333,570,570,570,500,930,722,667,722,722,667,611,778,778,389,500,778,667,944,722,778,611,778,722,556,667,722,722,1000,722,722,667,333,278,333,581,500,333,500,556,444,556,444,333,500,556,278,333,556,278,833,556,500,556,556,444,389,333,556,500,722,500,500,444,394,220,394,520,1000,500,1000,333,500,500,1000,500,500,333,1000,556,333,1000,1000,667,1000,1000,333,333,500,500,350,500,1000,333,1000,389,333,722,1000,444,500,250,333,500,500,500,500,220,500,333,747,300,500,570,333,747,333,400,570,300,300,333,556,540,250,333,300,330,500,750,750,750,500,722,722,722,722,722,722,1000,722,667,667,667,667,389,389,389,389,722,722,778,778,778,778,778,570,778,722,722,722,722,722,611,556,500,500,500,500,500,500,722,444,444,444,444,444,278,278,278,278,500,556,500,500,500,500,500,570,500,556,556,556,556,500,556,500]]
