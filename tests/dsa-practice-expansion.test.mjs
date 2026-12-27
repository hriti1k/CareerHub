import {test} from 'node:test'
import assert from 'node:assert/strict'
import {roles,codingSet,interviewPatterns,additionalPractice,additionalPracticeSet,DSA_PRACTICE_LEVELS} from '../public/bank.js'
test('200 DSA levels keep original scored mappings and add 1000 separate drill variants',()=>{
 assert.equal(DSA_PRACTICE_LEVELS,200)
 assert.equal(additionalPractice.length,1000)
 assert.equal(new Set(additionalPractice.map(q=>q.title)).size,1000)
 assert.equal(new Set(additionalPractice.map(q=>q.id)).size,1000)
 assert.equal(new Set(additionalPractice.map(q=>q.task)).size>=20,true)
 for(const role of roles.keys()){
  const picked=[]
  for(let stage=101;stage<=200;stage++){
   const items=additionalPracticeSet(role,stage)
   assert.equal(items.length,10)
   picked.push(...items.map(q=>q.id))
  }
  assert.equal(new Set(picked).size,1000)
 }
 assert.ok(codingSet(0,100).every(q=>q.id<1000))
 assert.deepEqual(additionalPracticeSet(0,100),[])
 assert.deepEqual(additionalPracticeSet(0,201),[])
 for(const q of additionalPractice){
  assert.ok(q.id>=3000&&q.id<4000&&q.format&&q.cases.length===5)
  for(const [input,output] of q.cases){
   const [n,...a]=input.trim().split(/\s+/).map(Number)
   assert.equal(n,a.length)
   assert.ok(n>=0&&n<=256)
   assert.ok(a.every(Number.isSafeInteger))
   assert.match(output,/^-?\d+$/)
  }
 }
})
test('Interview Patterns contain authored problems rather than the new level variants',()=>{
 assert.equal(interviewPatterns.length,187)
 assert.equal(new Set(interviewPatterns.map(q=>q.id)).size,187)
 assert.equal(new Set(interviewPatterns.map(q=>q.title.toLowerCase().trim())).size,187)
 assert.equal(new Set(interviewPatterns.map(q=>q.task.toLowerCase().trim())).size,187)
 assert.ok(interviewPatterns.every(q=>q.id<3000||q.id>=4100))
})
