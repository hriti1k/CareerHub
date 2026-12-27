import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
import * as data from '../public/bank.js'
test('1008 distinct drills with five well formed tests each',()=>{
 assert.equal(new Set(data.bank.map(x=>x.title)).size,1008)
 for(const x of data.bank){
  assert.equal(x.cases.length,5)
  for(const [input,output] of x.cases){
   const [n,...values]=input.split(/\s/).map(Number)
   assert.equal(values.length,n)
   assert.match(output,/^-?\d+$/)
  }
 }
})
test('Run, edit, switch, submit, timed quiz, typed interview and device cleanup',async()=>{
 const nodes={},el=k=>nodes[k]??={dataset:{},value:'',selectedIndex:0}
 const submit=el('[data-do="submit"]')
 submit.dataset.do='submit'
 el('article').querySelectorAll=()=>[submit]
 let stopped=0,requests=0,failExtra=false
 const ctx=vm.createContext({...data,localStorage:{},window:{addEventListener(){}},
  navigator:{mediaDevices:{getUserMedia:async()=>({getAudioTracks:()=>[],getVideoTracks:()=>[],getTracks:()=>[{stop(){stopped++}}]})}},
  scrollTo(){},document:{body:{classList:{toggle(){}}},querySelector:el,addEventListener(){}},setInterval:()=>1,clearInterval,AbortSignal,
  fetch:async(_,options)=>{
   requests++
   const {stdin,source_code}=JSON.parse(options.body)
   const count=stdin.split(/\s/).slice(1).filter(x=>+x>1).length
   return {ok:true,json:async()=>({status:{id:3},stdout:String(source_code==='valid'&&!failExtra?count:99)})}
  }})
 ctx.document.documentElement={dataset:{}}
 vm.runInContext(fs.readFileSync('public/theme.js','utf8'),ctx)
 vm.runInContext(fs.readFileSync('public/round.js','utf8').replace(/^import .*\n/,''),ctx)
 const a=vm.runInContext('actions',ctx)
 a.go(5);a.open(0)
 assert.ok(submit.disabled)
 await a.submit();assert.equal(requests,0)
 await a.run();assert.ok(submit.disabled)
 const code=el('#code')
 code.value='valid';code.oninput()
 await a.run();assert.equal(submit.disabled,false)
 code.oninput();assert.ok(submit.disabled)
 await a.run()
 el('#language').onchange({target:{selectedIndex:2}})
 assert.ok(submit.disabled)
 el('#language').onchange({target:{selectedIndex:0}})
 await a.run()
 failExtra=true;await a.submit();assert.ok(submit.disabled)
 failExtra=false;await a.run();await a.submit()
 assert.match(el('article').innerHTML,/1 \/ 1 points/)
 a.go(4);a.start()
 for(let i=0;i<8;i++){a.answer(0);a.next()}
 a.go(2);a.room();await a.devices()
 for(let i=0;i<10;i++){
  assert.equal(el('#counter').textContent,'Question '+String(i+1).padStart(2,'0')+' / 10')
  el('#response').value='Example'
  await a.send()
 }
 const result=JSON.parse(ctx.localStorage.roundOne).log[0]
 assert.equal(result.score,10)
 assert.equal(result.total,10)
 assert.equal(stopped,1)
 assert.equal(JSON.parse(ctx.localStorage.roundOne).log.length,3)
 a.go(6);a.go(7);a.theme()
})

function interviewHarness(){
 const nodes={},el=k=>nodes[k]??={dataset:{},value:'',selectedIndex:1}
 el('article').querySelectorAll=()=>[]
 el('#level').value='Intermediate'
 el('#lang').value='English'
 let current,utterance,stops=0
 class Recognition{
   start(){current=this}
   stop(){current=null;this.onend?.()}
   abort(){current=null}
 }
 const speechSynthesis={cancel(){},getVoices(){return []},speak(u){utterance=u;u.onstart()}}
 const ctx=vm.createContext({...data,localStorage:{},window:{addEventListener(){},SpeechRecognition:Recognition,speechSynthesis},
  speechSynthesis,SpeechSynthesisUtterance:class{constructor(text){this.text=text}},
  navigator:{mediaDevices:{getUserMedia:async()=>({getAudioTracks:()=>[],getVideoTracks:()=>[],getTracks:()=>[{stop(){stops++}}]})}},
  scrollTo(){},document:{body:{classList:{toggle(){}}},querySelector:el,addEventListener(){}},
  clearInterval,AbortSignal,fetch:async(_,opts)=>({ok:true,json:async()=>({
    reply:JSON.parse(opts.body).task==='interview'?'Good example. What changes under load?':'Consider the size of your input.',
    provider:'Test'
  })})})
 ctx.document.documentElement={dataset:{}}
 vm.runInContext(fs.readFileSync('public/theme.js','utf8'),ctx)
 vm.runInContext(fs.readFileSync('public/round.js','utf8').replace(/^import .*\n/,''),ctx)
 const a=vm.runInContext('actions',ctx)
 return {ctx,a,el,get session(){return vm.runInContext('session',ctx)},
  get utterance(){return utterance},get current(){return current},get stops(){return stops}}
}

test('All roles and levels have ten distinct questions in both languages',()=>{
 const h=interviewHarness()
 for(const [role] of data.roles.entries()){
  for(const lang of ['English','Hindi']){
   for(const level of [0,1,2]){
    h.a.go(2)
    vm.runInContext('role='+role,h.ctx)
    h.el('#level').selectedIndex=level
    h.el('#lang').value=lang
    h.a.room()
    h.a.type()
    assert.equal(new Set(h.session.items).size,10)
    assert.equal(h.session.items.length,10)
    assert.equal(h.utterance.lang,lang==='English'?'en-IN':'hi-IN')
    h.a.finish()
   }
  }
 }
})
test('Suggestions, clarifications and repeats preserve position, skips receive no credit',async()=>{
 const h=interviewHarness(),{a,el}=h
 a.go(2);el('#ai').checked=true;a.room();a.type()
 const first=h.utterance.text
 a.speak()
 assert.equal(h.utterance.text,first)
 el('#response').value='Should I include edge cases?'
 await a.clarify()
 assert.match(el('#guidance').textContent,/size of your input/)
 await a.suggest()
 assert.equal(h.session.index,0)
 assert.equal(h.session.score,0)
 el('#response').value='My answer'
 await a.send()
 assert.equal(h.session.index,1)
 assert.equal(h.utterance.text,'What changes under load?')
 assert.equal(h.session.items.length,10)
 for(let i=0;i<9;i++)a.skip()
 const result=JSON.parse(h.ctx.localStorage.roundOne).log[0]
 assert.equal(result.total,10)
 assert.equal(result.score,1)
 assert.equal(result.details.match(/Skipped/g).length,9)
 assert.match(result.details,/Should I include edge cases/)
})
test('Permission denial, camera restart, hands-free speech and late callbacks',async()=>{
 const h=interviewHarness(),{a,el}=h
 const media=h.ctx.navigator.mediaDevices
 const ok=media.getUserMedia
 media.getUserMedia=async()=>{throw Error('denied')}
 a.go(2);el('#hands').checked=true;a.room()
 await a.devices()
 assert.match(el('#permission').textContent,/Access unavailable/)
 media.getUserMedia=ok
 await a.devices()
 assert.equal(el('#asha').src,'asha-speaking.webp')
 h.utterance.onend()
 assert.equal(el('#asha').src,'asha.webp')
 const result=Object.assign([{transcript:'My spoken answer'}],{isFinal:true})
 h.current.onresult({resultIndex:0,results:[result]})
 h.current.onend()
 assert.equal(h.session.score,1)
 assert.equal(h.session.index,1)
 await a.camera()
 assert.equal(h.stops,1)
 await a.camera()
 h.utterance.onend()
 a.auto()
 assert.equal(h.current,null)
 a.listen()
 h.current.onresult({resultIndex:0,results:[result]})
 a.endSpeech()
 assert.equal(h.session.index,1)
 assert.equal(el('#response').value,'My spoken answer')
 a.speak()
 const late=h.utterance.onend
 a.finish()
 late()
 assert.equal(h.stops,2)
 assert.equal(h.session,null)
 assert.equal(h.current,null)
})

test('Round One uses only free OpenRouter models and never falls back to Gemini',async()=>{
 const {ask}=await import('../server/service.mjs')
 const original={...process.env}
 try{
  process.env.GEMINI_API_KEY='dummy'
  process.env.OPENROUTER_API_KEY='dummy'
  const seen=[]
  const body={task:'suggest',language:'English',text:'Give a hint',freeOnly:true}
  await assert.rejects(ask(body,async(url,opts)=>{
    seen.push([url,JSON.parse(opts.body).model])
    return {ok:false}
  }))
  assert.deepEqual(seen,[['https://openrouter.ai/api/v1/chat/completions','openrouter/free']])
 }finally{
  for(const key of ['OPENROUTER_API_KEY','GEMINI_API_KEY']){
   if(original[key]===undefined)delete process.env[key]
   else process.env[key]=original[key]
  }
 }
})

test('Both pages share the stored theme across reload, back navigation and tab changes',()=>{
 const key='careerhub:theme:1', workspace='careerhub:workspace:1'
 const memory=new Map()
 const open=()=>{
  const events={}
  const context=vm.createContext({
   localStorage:{getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)},
   document:{documentElement:{dataset:{}}},
   window:{addEventListener:(name,fn)=>events[name]=fn}
  })
  vm.runInContext(fs.readFileSync('public/theme.js','utf8'),context)
  return {events,theme:context.window.careerTheme,root:context.document.documentElement.dataset}
 }
 assert.equal(open().theme.get(),'dark')
 const saved=JSON.stringify({theme:'light',saved:['example']})
 memory.set(workspace,saved)
 const hub=open(),round=open()
 assert.equal(round.root.theme,'light')
 let updates=0
 const unsubscribe=round.theme.subscribe(()=>updates++)
 hub.theme.set('dark')
 round.events.storage({key})
 assert.equal(round.root.theme,'dark')
 assert.equal(updates,1)
 unsubscribe()
 round.theme.set('light')
 hub.events.pageshow({persisted:true})
 assert.equal(hub.root.theme,'light')
 assert.equal(open().theme.get(),'light')
 assert.equal(memory.get(workspace),saved)
 assert.equal(updates,1)
})
test('Theme changes leave an active interview and its answer intact',()=>{
 const h=interviewHarness()
 h.a.go(2);h.a.room();h.a.type()
 const current=h.session
 h.el('#response').value='Draft response'
 h.a.theme()
 assert.equal(h.ctx.document.documentElement.dataset.theme,'light')
 assert.equal(h.session,current)
 assert.equal(h.el('#response').value,'Draft response')
 assert.equal(h.session.index,0)
})
