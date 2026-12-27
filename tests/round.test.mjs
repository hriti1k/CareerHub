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
  evaluateCase:async(source_code,stdin)=>{
   requests++

   const count=stdin.split(/\s/).slice(1).filter(x=>+x>1).length
   return {output:String(source_code==='valid'&&!failExtra?count:99)}
  }})
 ctx.document.documentElement={dataset:{}}
 vm.runInContext(fs.readFileSync('public/theme.js','utf8'),ctx)
 vm.runInContext(fs.readFileSync('public/round.js','utf8').replace(/^import .*$/gm,''),ctx)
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
  el('#response').value=vm.runInContext('session.cards[session.index].join(" ")',ctx)
  await a.send()
 }
 const result=JSON.parse(ctx.localStorage.roundOne).log[0]
 assert.equal(result.score,10)
 assert.equal(result.total,10)
 assert.equal(stopped,1)
 assert.equal(JSON.parse(ctx.localStorage.roundOne).log.length,3)
 a.go(6);a.go(7);a.theme()
})

function interviewHarness({stored, voices, deniedStorage=false}={}){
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
 const localVoices=[
   {name:'Local English',lang:'en-IN',localService:true},
   {name:'Local Hindi',lang:'hi-IN',localService:true},
 ]
 const speechSynthesis={cancel(){},getVoices(){return voices??localVoices},speak(u){utterance=u;u.onstart?.()}}
 const events={},localStorage=stored===undefined?{}:{roundOne:stored}
 let reloads=0
 if(deniedStorage)Object.defineProperty(localStorage,'roundOne',{get(){throw Error('Storage unavailable')}})
 const ctx=vm.createContext({...data,localStorage,window:{addEventListener(name,fn){events[name]=fn},location:{reload(){reloads++}},SpeechRecognition:Recognition,speechSynthesis},
  speechSynthesis,SpeechSynthesisUtterance:class{constructor(text){this.text=text}},
  navigator:{mediaDevices:{getUserMedia:async()=>({getAudioTracks:()=>[],getVideoTracks:()=>[],getTracks:()=>[{stop(){stops++}}]})}},
  scrollTo(){},document:{body:{classList:{toggle(){}}},querySelector:el,addEventListener(){}},
  setInterval:()=>1,clearInterval,AbortSignal,fetch:async(_,opts)=>({ok:true,json:async()=>({
    reply:JSON.parse(opts.body).task==='assess'?JSON.stringify({correct:true,feedback:'Good example.',followup:'What changes under load?'}):'Consider the size of your input.',
    provider:'Test'
  })})})
 ctx.document.documentElement={dataset:{}}
 vm.runInContext(fs.readFileSync('public/theme.js','utf8'),ctx)
 vm.runInContext(fs.readFileSync('public/round.js','utf8').replace(/^import .*$/gm,''),ctx)
 const a=vm.runInContext('actions',ctx)
 return {ctx,a,el,events,get reloads(){return reloads},get session(){return vm.runInContext('session',ctx)},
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
 assert.match(h.utterance.text,/Good example.*What changes under load/)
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
 assert.equal(h.session.score,0)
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

import {workerSource,diagnosticLine} from '../public/engine.js'
import {compile} from '../server/compiler.mjs'
test('18 role tracks each contain 100 levels with 10 distinct problems and five test cases',()=>{
 assert.equal(data.roles.length,18)
 for(let role=0;role<data.roles.length;role++){
  assert.equal(data.concepts[role].length,13)
  assert.equal(new Set(data.concepts[role].map(([topic])=>topic.toLowerCase())).size,13)
  const ids=new Set()
  for(let stage=1;stage<=100;stage++){
   const set=data.codingSet(role,stage)
   assert.equal(set.length,10)
   for(const p of set){
    assert.equal(p.level,stage<=40?'Easy':stage<=80?'Medium':'Hard')
    assert.equal(p.cases.length,5)
    for(const [,value] of p.cases)assert.match(value,/^-?\d+$/)
    ids.add(p.id)
   }
  }
  assert.equal(ids.size,1000)
 }
})
test('Local JS source reads stdin correctly and reports source line offset. Compiler formats parse',()=>{
 const source="const [n,...a]=require('fs').readFileSync(0,'utf8').trim().split(/\\s+/).map(Number)\nconsole.log(a.filter(x=>x>1).length)"
 for(const [input,expected] of data.bank[0].cases){
  let actual
  vm.runInNewContext(workerSource(source,input),{postMessage:x=>actual=x})
  assert.equal(actual,expected)
 }
 assert.throws(()=>vm.runInNewContext(workerSource('const x=0\nmissingVar()','')),e=>e.stack.includes('evalmachine.<anonymous>:3'))
 for(const s of ['Main.java:8: error','File "script.py", line 8','main.cpp:8:9: error','prog.c:8:12'])assert.equal(diagnosticLine(s),8)
 assert.equal(diagnosticLine('Wrong answer'),0)
})
test('Program service validates input and falls back to Wandbox on a Judge0 outage',async()=>{
 const original=global.fetch
 try{
  let calls=0
  global.fetch=async url=>{
   calls++
   if(url.includes('judge0'))return {ok:false}
   return Response.json(url.endsWith('list.json')?[{name:'cpython-3.12.0'}]:{status:'0',program_output:'2'})
  }
  const program={language:1,input:'1\n1',code:'print(2)'}
  await assert.rejects(compile({...program,language:10}))
  assert.equal(calls,0)
  assert.deepEqual(await compile(program),{output:'2',service:'Wandbox'})
  assert.equal(calls,3)
 }finally{global.fetch=original}
})
test('Role-specific interview locks reject unanswered attempts, unlock at 7 and stop at 50',async()=>{
 const h=interviewHarness()
 const stage=h.el('#stage')
 h.a.go(2)
 stage.value='2';h.a.room();assert.equal(h.session,null)
 stage.value='1'
 for(const desired of [0,6,7]){
  h.a.room();h.a.type()
  for(let i=0;i<10;i++){
   h.el('#response').value=i<desired?h.session.cards[i].join(' '):'pata nahi'
   await h.a.send()
  }
  assert.equal(JSON.parse(h.ctx.localStorage.roundOne).log[0].score,desired)
  assert.equal(vm.runInContext('track().cleared',h.ctx),desired===7?1:0)
 }
 vm.runInContext('role=6',h.ctx)
 assert.equal(vm.runInContext('track().cleared',h.ctx),0)
 vm.runInContext('track().cleared=49',h.ctx)
 stage.value='50'
 h.a.room();h.a.type()
 for(let i=0;i<10;i++){h.el('#response').value=h.session.cards[i].join(' ');await h.a.send()}
 assert.equal(vm.runInContext('nextLevel()',h.ctx),50)
 assert.equal(vm.runInContext('track().cleared',h.ctx),50)
})
test('Coding drafts, errors, assistance, resume, ten submissions and independent DSA progress',async()=>{
 const h=interviewHarness(),{a,el}=h
 a.go(3);el('#minutes').value='40';el('#stage').value='1'
 a.start()
 h.ctx.evaluateCase=async()=>({output:'-99'})
 await a.run()
 assert.match(el('#result').textContent,/Case 3/)
 assert.equal(h.session.passed,false)
 h.ctx.evaluateCase=async()=>({error:'ReferenceError',line:2})
 await a.run();assert.equal(h.session.line,2)
 el('#code').value='draft';el('#code').oninput()
 a.jump(3);a.jump(0)
 assert.equal(el('#code').value,'draft')
 h.ctx.evaluateCase=async(_,input)=>({output:h.session.items[h.session.index].cases.find(c=>c[0]===input)[1]})
 a.hint()
 await a.run();await a.submit()
 assert.equal(h.session.score,0)
 h.ctx.confirm=()=>true
 a.retry()
 for(let i=0;i<10;i++){
  await a.run();await a.submit()
  if(i===3){
   a.finish();a.go(3);a.start()
   assert.equal(h.session.score,4)
   assert.equal(h.session.index,4)
  }
 }
 assert.equal(vm.runInContext('nextLevel()',h.ctx),2)
 a.go(5)
 assert.equal(vm.runInContext('nextLevel()',h.ctx),1)
})

test('Java starter and pasted public Main support both runner filenames without shifting line numbers',async()=>{
 const h=interviewHarness()
 const starter=vm.runInContext('starters[2]',h.ctx)
 assert.match(starter,/\nclass Main \{/)
 const original=global.fetch
 try{
  let sent
  global.fetch=async(_,opts)=>{
   sent=JSON.parse(opts.body).source_code
   return Response.json({status:{id:3},stdout:'0'})
  }
  await compile({language:2,input:'1\n1',code:starter.replace('class Main','public class Main')})
  assert.equal(sent,starter)
 }finally{global.fetch=original}
})

test('All Round One DSA levels open without affecting timed coding locks or existing progress',async()=>{
 const h=interviewHarness(),{a,el,ctx}=h
 h.ctx.confirm=()=>true
 a.go(5)
 const levelOptions=el('article').innerHTML.split('<select id="stage"')[1].split('</select>')[0]
 assert.equal((levelOptions.match(/<option value="\d+"/g)||[]).length,200)
 assert.doesNotMatch(el('article').innerHTML,/Locked/)
 const stage=el('#stage')
 for(const bad of ['201','10.5','-1','invalid']){
  stage.value=bad;a.start();assert.equal(h.session,null)
 }
 vm.runInContext('Object.assign(track(),{cleared:2,solved:[0,1]})',ctx)
 stage.value='3';a.start()
 assert.equal(h.session.score,2);assert.equal(h.session.index,2)
 a.finish()
 a.go(5)
 assert.match(el('article').innerHTML,/Level 2 · Completed/);assert.match(el('article').innerHTML,/Level 3 · Recommended · 2\/10/)
 stage.value='100';a.start()
 assert.equal(h.session.stage,100);assert.equal(h.session.score,0);assert.equal(h.session.end,0)
 ctx.evaluateCase=async(_,input)=>({output:h.session.items[h.session.index].cases.find(c=>c[0]===input)[1]})
 await a.run();await a.submit()
 a.finish();a.go(5)
 assert.match(el('article').innerHTML,/Level 100 · 1\/10/)
 a.start();assert.equal(h.session.score,1);assert.equal(h.session.index,1)
 for(let i=1;i<10;i++){await a.run();await a.submit()}
 assert.match(el('article').innerHTML,/Level 100 · Completed/)
 const saved=JSON.parse(ctx.localStorage.roundOne)
 assert.deepEqual(saved.paths['5-0'].practiceLevels[100],Array.from({length:10},(_,i)=>i))
 a.go(5);a.start();assert.equal(h.session.score,0);assert.equal(h.session.index,0)
 a.go(5)
 vm.runInContext('role=1',ctx)
 assert.equal(vm.runInContext('dsaSolved(track(),100).length',ctx),0)
 a.go(3);stage.value='100';a.start();assert.equal(h.session,null)
})

test('Interview Patterns are a filtered DSA catalogue with separate progress',async()=>{
 const {a,el,ctx,session:before}=interviewHarness()
 assert.equal(before,null)
 const round=fs.readFileSync('public/round.js','utf8')
 assert.match(round,/Input and constraints/)
 assert.equal(data.interviewPatterns.length,187)
 const ids=new Set()
 const required=['Trees','Graphs','Linked Lists','Dynamic Programming']
 for(const x of data.interviewPatterns){
  assert.ok(!ids.has(x.id)&&x.id>=2000)
  ids.add(x.id)
  assert.ok(x.title&&x.task&&x.hint&&x.format)
  assert.ok(['Easy','Medium','Hard'].includes(x.level))
  assert.equal(x.cases.length,5)
  for(const [input,output] of x.cases){
   const [n,...nums]=input.trim().split(/\s+/).map(Number)
   assert.equal(nums.length,n)
   assert.ok(n>=0&&n<=256&&nums.every(Number.isSafeInteger))
   assert.match(output,/^-?\d+$/)
  }
 }
 for(const topic of required)assert.ok(data.interviewPatterns.some(x=>x.topic===topic),topic)
 a.go(5)
 assert.match(el('article').innerHTML,/Start DSA level/)
 a.dsaMode(1)
 assert.match(el('article').innerHTML,/Interview Patterns/)
 assert.doesNotMatch(el('article').innerHTML,/Start DSA level/)
 el('#query').value=data.interviewPatterns[0].title
 a.find()
 assert.match(el('article').innerHTML,/1 matches/)
 const item=data.interviewPatterns[0],id=item.id
 a.open(id)
 assert.match(el('article').innerHTML,/Input and constraints/)
 assert.match(el('article').innerHTML,/Example 2/)
 assert.equal(vm.runInContext('patternStarters[3].includes("a[256]")',ctx),true)
 ctx.evaluateCase=async(_,input)=>({output:item.cases.find(c=>c[0]===input)[1]})
 await a.run();await a.submit()
 assert.match(el('article').innerHTML,/1 \/ 1 points/)
 const saved=JSON.parse(ctx.localStorage.roundOne)
 assert.equal(saved.patternResults[id],'Solved')
 assert.deepEqual(saved.paths['5-0'],{cleared:0,solved:[]})
 a.go(5)
 assert.match(el('article').innerHTML,/1 \/ \d+ solved independently/)
 a.dsaMode(0)
 assert.match(el('article').innerHTML,/Start DSA level/)
})

test('technical quiz uses 8/20 new questions, explanations and mistakes-only retry',()=>{
 const h=interviewHarness(),{a,el,ctx}=h
 a.go(4)
 assert.match(el('article').innerHTML,/Quick Quiz/)
 assert.match(el('article').innerHTML,/Full Quiz/)
 el('#quizTopic').value='DSA'
 a.quizQuick()
 assert.equal(h.session.items.length,8)
 assert.ok(h.session.items.every(q=>q.topic==='DSA'))
 assert.ok(h.session.end>Date.now())
 const ids=h.session.items.map(q=>q.id)
 assert.equal(new Set(ids).size,8)
 const correctIndex=vm.runInContext('session.optionOrders[0].indexOf(session.items[0].answer)',ctx)
 a.next();assert.equal(h.session.index,0)
 a.answer((correctIndex+1)%4)
 assert.match(el('#result').innerHTML,/Incorrect/)
 a.answer(correctIndex);assert.equal(h.session.score,0)
 a.next();assert.equal(h.session.index,1)
 const right=vm.runInContext('session.optionOrders[1].indexOf(session.items[1].answer)',ctx)
 a.answer(right)
 assert.match(el('#result').innerHTML,/Correct/)
 a.finish()
 assert.match(el('article').innerHTML,/1 \/ 8 correct/)
 assert.match(el('article').innerHTML,/2 answered · 6 unanswered/)
 assert.match(el('article').innerHTML,/Retry mistakes \(1\)/)
 a.quizRetry()
 assert.equal(h.session.items.length,1)
 assert.equal(h.session.items[0].id,ids[0])
 assert.equal(h.session.end,0)
 a.answer(vm.runInContext('session.optionOrders[0].indexOf(session.items[0].answer)',ctx))
 a.next()
 assert.match(el('article').innerHTML,/1 \/ 1 correct/)
 assert.doesNotMatch(el('article').innerHTML,/Retry mistakes/)
 a.go(4)
 el('#quizTopic').value='DSA'
 a.quizFull()
 assert.equal(h.session.items.length,20)
 assert.ok(h.session.items.every(q=>q.topic==='DSA'))
 assert.equal(new Set(h.session.items.map(q=>q.id)).size,20)
 assert.equal(h.session.items.filter(q=>ids.slice(0,2).includes(q.id)).length,0)
})

test('Next 8 Questions continues the same scope without requiring a perfect score',()=>{
 const h=interviewHarness(),{a,el,ctx}=h
 a.go(4)
 el('#quizTopic').value='DSA'
 a.quizQuick()
 const first=h.session.items.map(q=>q.id)
 assert.equal(JSON.parse(ctx.localStorage.roundOne).technicalQuizSeen.length,1)
 for(let i=0;i<8;i++){
  const wrong=vm.runInContext('(session.optionOrders[session.index].indexOf(session.items[session.index].answer)+1)%4',ctx)
  a.answer(wrong)
  a.next()
 }
 assert.match(el('article').innerHTML,/0 \/ 8 correct/)
 assert.match(el('article').innerHTML,/Next 8 Questions/)
 assert.equal(JSON.parse(ctx.localStorage.roundOne).technicalQuizSeen.length,8)
 el('#quizTopic').value=''
 a.quizQuick()
 assert.equal(h.session.items.length,8)
 assert.ok(h.session.items.every(q=>q.topic==='DSA'&&!first.includes(q.id)))
})

test('DSA Level 200 is available while scored rounds retain their original maximum and locks',()=>{
 const {a,el,ctx}=interviewHarness()
 a.go(5)
 el('#stage').value='200'
 a.start()
 assert.equal(vm.runInContext('session.stage',ctx),200)
 assert.ok(vm.runInContext('session.items.every(q=>q.id>=3000&&q.id<4000)',ctx))
 assert.match(el('article').innerHTML,/Input and constraints/)
 ctx.confirm=()=>true
 a.go(3)
 el('#stage').value='101'
 a.start()
 assert.equal(vm.runInContext('session',ctx),null)
})

test('Round One preserves valid legacy progress and ignores malformed stored fields',()=>{
 const quiz=data.technicalQuizBank[0].id,pattern=data.interviewPatterns[0].id
 const history={type:2,graded:true,stage:3,date:Date.now(),score:8,total:10,role:0,details:'Earlier interview'}
 const stored=JSON.stringify({
  name:'Asha & Dev',role:0,goal:9,log:[history,{type:2,total:'Invalid'}],
  paths:{
   '2-0':{cleared:4,solved:[]},
   '5-0':{cleared:3,solved:[1],practiceLevels:{15:[2,2,'3'],999:[4]}},
   '3-1':{cleared:'Invalid',solved:[6,6,11]}
  },
  technicalQuizSeen:[quiz,quiz,'obsolete-id'],
  patternResults:{[pattern]:'Solved','unknown':'Solved'}
 })
 const h=interviewHarness({stored})
 const normalized=JSON.parse(vm.runInContext('JSON.stringify(state)',h.ctx))
 assert.equal(normalized.name,'Asha & Dev')
 assert.equal(normalized.goal,9)
 assert.deepEqual(normalized.log,[history])
 assert.deepEqual(normalized.paths['2-0'],{cleared:4,solved:[]})
 assert.deepEqual(normalized.paths['3-1'],{cleared:0,solved:[6]})
 assert.deepEqual(normalized.paths['5-0'],{cleared:3,solved:[1],practiceLevels:{15:[2]}})
 assert.deepEqual(normalized.technicalQuizSeen,[quiz])
 assert.deepEqual(normalized.patternResults,{[pattern]:'Solved'})
 assert.match(h.el('article').innerHTML,/Asha &amp; Dev/)
 for(const options of [{stored:'Incomplete JSON'},{stored:'null'},{deniedStorage:true}]){
  const fallback=interviewHarness(options)
  assert.equal(vm.runInContext('state.goal',fallback.ctx),4)
  assert.equal(vm.runInContext('state.log.length',fallback.ctx),0)
 }
})

test('Round One uses only matching on-device voices, including when reading final feedback',async()=>{
 const remote={name:'Premium female',lang:'en-IN',localService:false}
 const local={name:'Local English',lang:'en-IN',localService:true}
 const h=interviewHarness({voices:[remote,local]})
 h.a.go(2);h.el('#voice').checked=true;h.a.room();h.a.type()
 assert.equal(h.utterance.voice,local)
 for(let i=0;i<10;i++){
  h.el('#response').value=vm.runInContext('session.cards[session.index].join(" ")',h.ctx)
  await h.a.send()
 }
 assert.equal(h.utterance.voice,local)
 const fallback=interviewHarness({voices:[remote]})
 fallback.a.go(2);fallback.a.room();fallback.a.type()
 assert.equal(fallback.utterance,undefined)
 assert.match(fallback.el('#turn').textContent,/No on-device voice/)
})

test('Clearing Round One storage in another tab shuts down the current session without saving',async()=>{
 const h=interviewHarness()
 h.a.go(2);h.a.room();await h.a.devices()
 const active=h.session
 h.events.storage({key:'roundOne',newValue:'{}'})
 assert.equal(h.session,active)
 h.events.storage({key:'roundOne',newValue:null})
 assert.equal(h.session,null)
 assert.equal(h.stops,1)
 assert.equal(h.reloads,1)
 assert.equal(h.ctx.localStorage.roundOne,undefined)
})

test('Round One Back restores internal sections and preserves a cancelled active draft',()=>{
 const h=interviewHarness(),states=[],jumps=[]
 const history={replaceState(s){states[states.length-1]=s},pushState(s){states.push(s)},go(n){jumps.push(n)},back(){jumps.push(-1)}}
 h.ctx.window.history=history
 vm.runInContext("writeRoundRoute(0)",h.ctx)
 h.a.go(2)
 h.a.room()
 h.a.type()
 const session=h.session
 h.el('#response').value='Saved only in this draft'
 h.ctx.confirm=()=>false
 h.events.popstate({state:states[1]})
 assert.deepEqual(jumps,[1])
 assert.equal(h.session,session)
 assert.equal(h.el('#response').value,'Saved only in this draft')
 h.events.popstate({state:states[2]})
 h.ctx.confirm=()=>true
 h.events.popstate({state:states[1]})
 assert.equal(h.session,null)
 assert.equal(vm.runInContext('view',h.ctx),2)
 h.events.popstate({state:states[0]})
 assert.equal(vm.runInContext('view',h.ctx),0)
 assert.equal(states.length,3)
})
