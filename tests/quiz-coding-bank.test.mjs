import test from 'node:test'
import assert from 'node:assert/strict'
import { codingQuiz } from '../public/quiz-coding-bank.js'

const byId = new Map(codingQuiz.map(q=>[q.id,q]))
const key = id => {
  const item = byId.get('code-'+id)
  return item.options[item.answer]
}
test('coding quiz has 26 original questions per topic, unique IDs and balanced keys', () => {
  assert.equal(codingQuiz.length, 52)
  assert.equal(byId.size, 52)
  assert.equal(new Set(codingQuiz.map(q=>q.question)).size, 52)
  for (const group of ['DSA','Java & OOP']) {
    const questions = codingQuiz.filter(q=>q.topic===group)
    assert.equal(questions.length, 26)
    const positions = [0,0,0,0]
    for (const q of questions) {
      assert.match(q.id,/^code-[a-z0-9-]+$/)
      assert.ok(q.question.length > 35 && q.explanation.length > 35)
      assert.equal(q.options.length, 4)
      assert.equal(new Set(q.options.map(s=>s.trim().toLowerCase())).size, 4)
      assert.ok(q.options.every(s=>typeof s==='string' && s.trim().length>0))
      assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4)
      positions[q.answer]++
    }
    assert.deepEqual(positions,[7,7,6,6])
  }
})

test('recompute representative DSA traces with simple independent reference methods', () => {
  const xs = [4,-2,6,1,3]
  assert.equal(key('dsa-window-overlap'),String(Math.max(...[0,1,2].map(i=>xs.slice(i,i+3).reduce((a,b)=>a+b)))))
  const prices = [1,3,3,6,8]
  assert.equal(key('dsa-lower-bound-gap'),String(prices.findIndex(v=>v>=5)))
  const values = [4,2,7,4]
  const pairs = values.flatMap((v,i)=>values.flatMap((w,j)=>i<j&&v+w===8?[`(${i}, ${j})`]:[]))
  assert.deepEqual(pairs,[key('dsa-map-two-sum')])
  const weights = [[0,1,7],[0,2,2],[2,1,3],[1,3,1],[2,3,8]]
  const paths = []
  const visit = (u,sum) => {
    if (u===3) paths.push(sum)
    else for (const [s,t,w] of weights) if (s===u) visit(t,sum+w)
  }
  visit(0,0)
  assert.equal(key('dsa-dijkstra-choice'),String(Math.min(...paths)))
  const intervals = [[1,4],[2,3],[3,5],[5,7],[6,8]]
  let most = 0
  for (let mask=0;mask<2**intervals.length;mask++) {
    const picked=intervals.filter((_,i)=>mask & (1<<i))
    if (picked.every(([start],i)=>i===0||start>=picked[i-1][1])) most=Math.max(most,picked.length)
  }
  assert.equal(key('dsa-interval-touching'),String(most))
  const sequence=[8,2,5,3,6,4,7]
  let best=0
  for(let bits=0;bits<2**sequence.length;bits++){
    const chosen=sequence.filter((_,i)=>bits&(1<<i))
    if(chosen.every((n,i)=>i===0||n>chosen[i-1])) best=Math.max(best,chosen.length)
  }
  assert.equal(key('dsa-subsequence-not-window'),String(best))
})

test('option keys match Java 21 snippet outputs and OOP behavior', () => {
  const audited = {
    'division-before-widen':'3.0', 'negative-remainder':'-1',
    'overflow-widen':'Use long product = (long) n * n;',
    'string-equals-reference':'false true', 'string-no-mutation':'go',
    'builder-delete-exclusive':'ade', 'array-initial-defaults':'0',
    'array-for-each-copy':'2', 'overload-compile-type':'Object',
    'override-runtime-type':'Dog.speak because the runtime object is a Dog',
    'constructor-sequence':'AD', 'private-is-not-override':'P',
    'static-hiding':'P', 'finally-prints':'TF', 'pass-by-value-array':'7',
    'list-remove-overload':'[1, 3]', 'map-duplicate-key':'2 and 9',
    'comparator-overflow':'Integer.compare(a, b)',
    'unbox-null':'Unboxing throws NullPointerException.'
  }
  for (const [id,expected] of Object.entries(audited)) assert.equal(key('java-'+id),expected,id)
})
