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
  navigator:{mediaDevices:{getUserMedia:async()=>({getTracks:()=>[{stop(){stopped++}}]})}},
  scrollTo(){},document:{body:{classList:{toggle(){}}},querySelector:el,addEventListener(){}},setInterval:()=>1,clearInterval,AbortSignal,
  fetch:async(_,options)=>{
   requests++
   const {stdin,source_code}=JSON.parse(options.body)
   const count=stdin.split(/\s/).slice(1).filter(x=>+x>1).length
   return {ok:true,json:async()=>({status:{id:3},stdout:String(source_code==='valid'&&!failExtra?count:99)})}
  }})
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
 for(let i=0;i<5;i++){el('#response').value='Example';await a.send()}
 assert.equal(stopped,1)
 assert.equal(JSON.parse(ctx.localStorage.roundOne).log.length,3)
 a.go(6);a.go(7);a.theme()
})
