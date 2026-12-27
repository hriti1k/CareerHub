import { readProviderJson } from './http-guards.mjs'
// Forward only to fixed external execution services. Never run submissions on the app server.
const languages=[null,71,62,50,54]
export function validProgram(b){
  return Number.isInteger(b?.language)&&!!languages[b.language]&&typeof b.code==='string'&&b.code.length>0&&
    b.code.length<=16000&&typeof b.input==='string'&&/^[0-9 \n]{1,500}$/.test(b.input)
}
const short=x=>String(x||'').slice(0,4096)
async function json(url,body,timeout=6000){
  const r=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(timeout),
    ...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})})
  if(!r.ok)throw Error('Service unavailable')
  return readProviderJson(r, 2 * 1024 * 1024)
}
async function judge({language,code,input}){
  const url='https://ce.judge0.com/submissions'
  let r=await json(url+'?wait=true',{source_code:code,stdin:input,language_id:languages[language]})
  if(!r.status?.id||r.status.id<3||r.status.id===13)throw Error('Unavailable')
  if(r.status.id===3)return {output:short(r.stdout)}
  return {error:short(r.compile_output||r.stderr||r.message||r.status.description)}
}
let compilers
async function wandbox({language,code,input}){
  const base='https://wandbox.org/api/'
  const list=compilers||await json(base+'list.json')
  const patterns=[null,/^cpython-3\./,/^openjdk-/,/^gcc-.*-c$/,/^gcc-\d+\.\d+\.\d+$/]
  const compiler=list.find(c=>patterns[language].test(c.name))
  if(!compiler)throw Error('Unsupported language')
  compilers=list
  const r=await json(base+'compile.json',{compiler:compiler.name,code,stdin:input,save:false},10000)
  if(r.status==null&&!r.signal&&!r.compiler_error)throw Error('Unavailable')
  if(String(r.status)==='0')return {output:short(r.program_output)}
  return {error:short(r.compiler_error||r.program_error||r.signal||'Program exited with an error')}
}
export async function compile(program){
  if(!validProgram(program))throw Error('Invalid request')
  // Runners use different Java filenames. A package-private Main works on both.
  if(program.language===2)program={...program,code:program.code.replace(/^(\s*)public[ \t]+class[ \t]+Main\b/m,'$1class Main')}
  try{return {...await judge(program),service:'Judge0'}}
  catch{return {...await wandbox(program),service:'Wandbox'}}
}
