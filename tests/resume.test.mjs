import test from 'node:test'
import assert from 'node:assert/strict'
import { makeResumePDF, saveResumePDF } from '../src/resume-pdf.js'
import { analyse } from '../src/core.mjs'

const profile = { name: 'Asha Singh', contact: 'asha@example.com • Bengaluru', skills: 'Java, Spring Boot, SQL', projects: '• Built 15 REST APIs in Java with automated tests for a student registration service.\n• Reduced latency by 20% after adding SQL indexes and testing the most frequent queries.' }
const sections = { skills: 'Skills', projects: 'Projects' }

test('Download produces selectable A4 pages with accurate object offsets', () => {
  const body = Buffer.from(makeResumePDF({...profile, projects: 'Project (test) / sample\n'.repeat(110)},sections)).toString('ascii')
  assert.match(body, /\/Count 3\b/)
  assert.match(body, /\/MediaBox \[0 0 595 842\]/)
  const start = Number(body.split('startxref\n')[1].split('\n')[0])
  assert.equal(body.slice(start,start+4),'xref')
  const offsets = [...body.matchAll(/(\d{10}) 00000 n /g)]
  assert.equal(offsets.length,12)
  offsets.forEach(([_,pos],i)=>assert.ok(body.slice(Number(pos)).startsWith((i+1)+' 0 obj')))
})
test('Non-Latin text prompts for system PDF printing instead of corrupting names', () => {
  assert.throws(()=>makeResumePDF({...profile,name:'आशा'},sections),/Print/)
})
test('Built-in reader round-trips both PDF themes and computes job-specific scores',async(t)=>{
  // Browser API substitutes for this isolated Node test.
  Uint8Array.prototype.toHex ??= function(){return Buffer.from(this).toString('hex')}
  const {createApp}=await import('../server/service.mjs')
  const server=createApp()
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  t.after(()=>server.close())
  globalThis.location={origin:'http://127.0.0.1:'+server.address().port}
  globalThis.pdfjsWorker=await import('../dist/pdf.worker.min.mjs')
  const { readResume } = await import('../dist/doc-reader.js')
  for(const template of ['Classic','Modern']) {
    let file
    saveResumePDF({...profile,template},sections,(name,bytes,type)=>{file=new File([bytes],name,{type})},assert.fail)
    assert.equal(file.name,'Asha_Singh_Resume.pdf')
    assert.equal(file.type,'application/pdf')
    const text=await readResume(file)
    assert.match(text,/Asha Singh/)
    assert.match(text,/20%/)
    const report=analyse(text,'The internship includes maintaining Java and Spring Boot services, writing SQL queries and using Docker in development.')
    assert.equal(report.overlap,75)
    assert.deepEqual(report.missing,['Docker'])
    assert.ok(report.score > 0 && report.score < 95)
    assert.deepEqual(report.evidenced,['Java','SQL'])
    assert.equal(analyse(text,'').score,null)
  }
  assert.equal(await readResume(new File(['Java SQL'],'cv.txt')),'Java SQL')
  const utf16 = Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from('Java SQL', 'utf16le')])
  assert.equal(await readResume(new File([utf16], 'utf16.txt')), 'Java SQL')
  await assert.rejects(readResume(new File([new Uint8Array([0xfe, 0xee])], 'broken.txt')), /encoded/)

  await assert.rejects(readResume(new File(['wrong'],'cv.pdf')))
})
