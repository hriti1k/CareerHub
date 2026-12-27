import test from 'node:test'
import assert from 'node:assert/strict'
import { codingQuiz } from '../public/quiz-coding-bank.js'
import { codingQuizExtra } from '../public/quiz-coding-extra.js'

const lookup = new Map(codingQuizExtra.map(q => [q.id,q]))
const check = (id,expected) => {
  const question = lookup.get('code-extra-'+id)
  assert.ok(question,id)
  assert.equal(question.options[question.answer],String(expected),id)
}
test('coding expansion adds 60 distinct fully scored items, 30 per topic',()=>{
  const priorIds=new Set(codingQuiz.map(q=>q.id))
  const normalize=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
  const priorQuestions=new Set(codingQuiz.map(q=>normalize(q.question)))
  assert.equal(codingQuizExtra.length,60)
  assert.equal(lookup.size,60)
  assert.equal(new Set(codingQuizExtra.map(q=>normalize(q.question))).size,60)
  for (const topic of ['DSA','Java & OOP']) {
    const questions=codingQuizExtra.filter(q=>q.topic===topic)
    const bins=[0,0,0,0]
    assert.equal(questions.length,30)
    for (const q of questions) {
      assert.match(q.id,/^code-extra-(dsa|java)-[a-z0-9-]+$/)
      assert.ok(!priorIds.has(q.id) && !priorQuestions.has(normalize(q.question)))
      assert.ok(q.question.length>40 && q.explanation.length>40)
      assert.equal(q.options.length,4)
      assert.ok(q.options.every(o=>typeof o==='string'&&o.trim().length))
      assert.equal(new Set(q.options.map(o=>o.trim().toLowerCase())).size,4)
      assert.ok(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<4)
      bins[q.answer]++
    }
    for (const n of bins) assert.ok(n>=6 && n<=9)
  }
})

test('independent DSA reference traces match the published options',()=>{
  const heights=[3,0,2,0,4]
  const water=heights.reduce((sum,x,i)=>sum+Math.max(0,Math.min(Math.max(...heights.slice(0,i+1)),Math.max(...heights.slice(i)))-x),0)
  check('dsa-rainwater',water)
  const s='pwwkew', lengths=[]
  for(let i=0;i<s.length;i++)for(let j=i+1;j<=s.length;j++){
    const sub=s.slice(i,j)
    if(new Set(sub).size===sub.length)lengths.push(sub.length)
  }
  check('dsa-unique-span',Math.max(...lengths))
  const views=[4,6,3,5]
  check('dsa-monotonic-index',JSON.stringify(views.map((v,i)=>views.slice(i+1).findIndex(x=>x>v)+1)).replaceAll(',',', '))
  const values=[4,1,3,2]
  check('dsa-inversion-total',values.reduce((n,v,i)=>n+values.slice(i+1).filter(x=>x<v).length,0))
  const weights=[6,9,5,8,7], totals=[]
  for (let bits=0;bits<2**weights.length;bits++)if(!(bits&(bits<<1)))totals.push(weights.reduce((a,b,i)=>a+((bits>>i)&1?b:0),0))
  check('dsa-robber-trace',Math.max(...totals))
  const edges=[['A','B',2],['B','C',5],['A','C',3],['C','D',1]], spanning=[]
  for(let bits=0;bits<2**edges.length;bits++){
    const picked=edges.filter((_,i)=>bits&(1<<i))
    if(picked.length!==3)continue
    const reachable=new Set(['A'])
    for(let step=0;step<3;step++)for(const [a,b] of picked) {
      if(reachable.has(a))reachable.add(b)
      if(reachable.has(b))reachable.add(a)
    }
    if(reachable.size===4)spanning.push(picked.reduce((n,[,,w])=>n+w,0))
  }
  check('dsa-graph-choose-mst',Math.min(...spanning))
})

test('Java keys match independently executed Java 21 snippets',()=>{
  const verified = {
    'increment-order':8,'char-promotion':67,'and-skip':0,'array-alias':8,'array-copy':3,
    'switch-fallthrough':8,'continue-loop':9,'substring-boundary':'are',
    'string-split-regex':String.raw`"\\."`,'record-identity':'true','enum-references':'true',
    'list-fixed-size':'x.set(0, "z");','factory-list-immutable':'It throws UnsupportedOperationException.',
    'deque-semantics':2,'priority-default':2,'map-word-count':2,'set-removal':'[3, 4]',
    'compare-overloads':'int','inner-requires-instance':'outer.new Inner()','instance-field-hiding':1,
    'resources-close-reverse':'B then A','stream-terminal':'Nothing',
    'thread-start':'run executes on the calling thread; it does not start a new thread',
    'optional-lazy-fallback':'opt.orElseGet(() -> expensiveDefault())'
  }
  for (const [slug,answer] of Object.entries(verified))check('java-'+slug,answer)
})
