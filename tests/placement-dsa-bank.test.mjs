import test from 'node:test'
import assert from 'node:assert/strict'
import { dsaLevel } from '../src/placementDsaBank.mjs'

const levels = Array.from({length:50},(_,i)=>dsaLevel(i+1))
const all = levels.flat()
const selected = q => q.options[q.answer]
const parseArray = q => JSON.parse(q.question.match(/\[[-0-9, ]+\]/)[0])

test('DSA has 50 stable sets, each with 30 unique explained four-option questions',()=>{
  assert.deepEqual(dsaLevel(0),[])
  assert.deepEqual(dsaLevel(51),[])
  assert.deepEqual(dsaLevel('2'),[])
  assert.equal(all.length,1500)
  assert.equal(new Set(all.map(q=>q.id)).size,1500)
  assert.equal(new Set(all.map(q=>q.question)).size,1500)
  levels.forEach((set,i)=>{
    assert.equal(set.length,30)
    assert.ok(new Set(set.map(q=>q.topic)).size>=28)
    assert.deepEqual(dsaLevel(i+1),set)
    set.forEach(q=>{
      assert.match(q.id,new RegExp(`^dsa-l${String(i+1).padStart(2,'0')}-q\\d{2}$`))
      assert.equal(q.subject,'DSA')
      assert.ok(q.explanation.length>20)
      assert.equal(q.options.length,4)
      assert.equal(new Set(q.options).size,4)
      assert.ok(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<4)
    })
    assert.ok(new Set(set.map(q=>q.answer)).size>=3)
  })
  assert.ok(levels[0].some(q=>q.topic==='Array indexing'))
  assert.ok(!levels[0].some(q=>q.topic==='0/1 knapsack'))
  assert.ok(levels[49].some(q=>q.topic==='Weighted shortest paths'))
  assert.ok(levels[49].some(q=>q.topic==='0/1 knapsack'))
})

test('independently recompute numerical variants where off-by-one errors are likely',()=>{
  for (const q of all) {
    const a = /\[[-0-9, ]+\]/.test(q.question) ? parseArray(q) : null
    if (q.topic==='Linear scan') {
      const t=Number(/find (-?\d+)/.exec(q.question)[1])
      assert.equal(Number(selected(q)),a.indexOf(t)+1,q.id)
    }
    if (q.topic==='Frequency counting') {
      const t=Number(/key (-?\d+)/.exec(q.question)[1])
      assert.equal(Number(selected(q)),a.filter(x=>x===t).length,q.id)
    }
    if (q.topic==='Counting sort') {
      const t=Number(/value (-?\d+)/.exec(q.question)[1])
      assert.equal(Number(selected(q)),a.filter(x=>x===t).length,q.id)
    }
    if (q.topic==='Sliding windows') {
      const k=Number(/exactly (\d+)/.exec(q.question)[1])
      const totals=[]
      for(let i=0;i<=a.length-k;i++)totals.push(a.slice(i,i+k).reduce((s,x)=>s+x,0))
      assert.equal(Number(selected(q)),Math.max(...totals),q.id)
    }
    if (q.topic==='Subarray sums') {
      const sums=[]
      for(let i=0;i<a.length;i++)for(let j=i+1;j<=a.length;j++)sums.push(a.slice(i,j).reduce((s,x)=>s+x,0))
      assert.equal(Number(selected(q)),Math.max(...sums),q.id)
    }
    if (q.topic==='Non-adjacent selection') {
      const values=[]
      for(let bits=0;bits<2**a.length;bits++)if((bits&(bits<<1))===0)
        values.push(a.reduce((s,x,i)=>s+(((bits>>i)&1)?x:0),0))
      assert.equal(Number(selected(q)),Math.max(...values),q.id)
    }
    if (q.topic==='Longest increasing subsequence') {
      const lengths=[]
      for(let bits=0;bits<2**a.length;bits++){
        const xs=a.filter((_,i)=>(bits>>i)&1)
        if(xs.every((x,i)=>i===0||xs[i-1]<x))lengths.push(xs.length)
      }
      assert.equal(Number(selected(q)),Math.max(...lengths),q.id)
    }
    if (q.topic==='Longest common subsequence') {
      const b=JSON.parse(q.question.match(/\[[-0-9, ]+\]/g)[1])
      const lengths=[]
      for(let bits=0;bits<2**a.length;bits++){
        const xs=a.filter((_,i)=>(bits>>i)&1)
        let i=0;for(const x of b)if(x===xs[i])i++;
        if(i===xs.length)lengths.push(i)
      }
      assert.equal(Number(selected(q)),Math.max(...lengths),q.id)
      const options=q.options.map(Number)
      assert.equal(options.filter(x=>x===Math.max(...lengths)).length,1,q.id)
    }
  }
})
