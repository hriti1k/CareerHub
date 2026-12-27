import test from 'node:test'
import assert from 'node:assert/strict'
import { roles } from '../public/bank.js'
import { technicalQuizBank, technicalQuizTopics, technicalQuizModes, technicalQuizPool, selectTechnicalQuiz } from '../public/technical-quiz.js'

test('644 original questions with valid options and answer explanations across 12 subjects',()=>{
 assert.equal(technicalQuizBank.length,644)
 assert.equal(new Set(technicalQuizBank.map(q=>q.id)).size,644)
 const normalized=technicalQuizBank.map(q=>q.question.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim())
 assert.equal(new Set(normalized).size,644)
 assert.equal(technicalQuizTopics.length-2,12)
 const choicePositions=new Set()
 for(const q of technicalQuizBank){
  assert.ok(q.question && q.explanation && q.topic && q.id)
  assert.equal(q.options.length,4)
  assert.equal(new Set(q.options.map(o=>o.trim().toLowerCase())).size,4)
  assert.ok(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<=3)
  choicePositions.add(q.answer)
 }
 assert.equal(choicePositions.size,4)
 assert.equal(technicalQuizModes.quick.size,8)
 assert.equal(technicalQuizModes.full.size,20)
})
test('every role and subject supports a 20-question quiz, prioritizing unseen questions and balancing topics',()=>{
 for(const role of roles){
  const pool=technicalQuizPool(role,'Role mix')
  const set=selectTechnicalQuiz(role,'Role mix',20,[],()=>.42)
  assert.ok(pool.length>=20)
  assert.equal(set.length,20)
  assert.equal(new Set(set.map(q=>q.topic)).size,3)
  assert.ok(set.every(q=>pool.includes(q)))
 }
 for(const topic of technicalQuizTopics.slice(1)){
  assert.equal(selectTechnicalQuiz(roles[0],topic,20).length,20)
 }
 const draw1=selectTechnicalQuiz(roles[0],'DSA',8,[],()=>.42)
 const old=draw1.map(q=>q.id)
 const draw2=selectTechnicalQuiz(roles[0],'DSA',8,old,()=>.42)
 assert.equal(draw2.filter(q=>old.includes(q.id)).length,0)
 const pool=technicalQuizPool(roles[0],'DSA')
 assert.equal(pool.length,56)
 const mostlySeen=pool.slice(0,50).map(q=>q.id)
 const draw3=selectTechnicalQuiz(roles[0],'DSA',20,mostlySeen,()=>.42)
 assert.equal(draw3.slice(0,6).filter(q=>mostlySeen.includes(q.id)).length,0)
 assert.deepEqual(draw3.slice(6).map(q=>q.id),mostlySeen.slice(0,14))
 assert.equal(technicalQuizPool('Python Developer','Role mix').filter(q=>q.topic==='Python').length,30)
})
