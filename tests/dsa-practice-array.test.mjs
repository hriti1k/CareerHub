import assert from 'node:assert/strict'
import test from 'node:test'
import {arrayPractice} from '../public/dsa-practice-array.js'

function oracle(topic, values) {
  if(topic==='Arrays') {
    let best=0
    for(let i=1;i<values.length;i++) best=Math.max(best,values[i-1]-values[i])
    return best
  }
  if(topic==='Hash Maps') {
    const [k,...ids]=values
    assert.ok(k>=1 && k<=255)
    return ids.findIndex((v,i)=>ids.slice(0,i+1).filter(x=>x===v).length===k)+1
  }
  if(topic==='Sorting') {
    assert.equal(new Set(values).size,values.length)
    const target=[...values].sort((a,b)=>a-b)
    const state=[...values]
    let n=0
    // Resolve the first incorrect position with a direct swap. With
    // distinct values this spends exactly one swap to break a cycle step.
    for(let i=0;i<state.length;i++) if(state[i]!==target[i]) {
      const j=state.indexOf(target[i],i+1)
      assert.ok(j>i)
      ;[state[i],state[j]]=[state[j],state[i]]
      n++
    }
    assert.deepEqual(state,target)
    return n
  }
  if(topic==='Prefix Sums') {
    const [m,t,...rest]=values
    assert.ok(m>=1 && m<=rest.length)
    const current=rest.slice(0,m), ops=rest.slice(m)
    assert.equal(ops.length%3,0)
    for(let i=0;i<ops.length;i+=3){
      const [l,r,d]=ops.slice(i,i+3)
      assert.ok(l>=1&&r>=l&&r<=m)
      for(let j=l;j<=r;j++)current[j-1]+=d
    }
    return current.filter(x=>x>=t).length
  }
  assert.equal(topic,'Binary Search')
  const [r,c,...data]=values
  assert.ok(r>=1 && c>=1)
  assert.equal(r*c,data.length)
  const rows=Array.from({length:r},(_,i)=>data.slice(i*c,(i+1)*c))
  assert.ok(rows.every(xs=>xs.every((n,i)=>!i||n>=xs[i-1])))
  let lo=Math.min(...data), hi=Math.max(...data)
  const rank=Math.floor((data.length+1)/2)
  while(lo<hi) {
    const mid=Math.floor((lo+hi)/2)
    const count=rows.reduce((a,row)=>a+row.filter(x=>x<=mid).length,0)
    if(count>=rank)hi=mid
    else lo=mid+1
  }
  return lo
}

test('array variants offer five templates, 50 distinct sets each and exact contracts',()=>{
  assert.equal(arrayPractice.length,250)
  assert.equal(new Set(arrayPractice.map(x=>x.title)).size,250)
  assert.deepEqual(arrayPractice.map(x=>x.id),Array.from({length:250},(_,i)=>3000+i))
  const expected = {Arrays:'Easy','Hash Maps':'Easy',Sorting:'Medium','Prefix Sums':'Medium','Binary Search':'Hard'}
  const counts = {}
  const seen = new Map()
  for(const [i,q] of arrayPractice.entries()){
    assert.equal(expected[q.topic],q.level)
    counts[q.topic]=(counts[q.topic]??0)+1
    assert.ok(q.task.length>90 && q.format.length>100 && q.hint.length>45)
    assert.equal(q.cases.length,5)
    const fixtures=seen.get(q.topic)??new Set()
    seen.set(q.topic,fixtures)
    for(const [input,output] of q.cases){
      assert.match(input,/^\d+\n-?\d+(?: -?\d+)*$/)
      assert.match(output,/^-?\d+$/)
      const [n,...values]=input.split(/\s+/).map(Number)
      assert.equal(values.length,n)
      assert.ok(n>=1&&n<=256&&values.every(Number.isSafeInteger))
      assert.ok(values.every(x=>Math.abs(x)<=100000))
      assert.ok(!fixtures.has(input),[q.id,i,input].join(':'))
      fixtures.add(input)
    }
  }
  assert.deepEqual(counts,{Arrays:50,'Hash Maps':50,Sorting:50,'Prefix Sums':50,'Binary Search':50})
})

test('independent reference methods verify all 1,250 array practice keys',()=>{
  const fullSize=new Map()
  for(const q of arrayPractice) for(const [input,answer] of q.cases) {
    const [n,...vals]=input.split(/\s+/).map(Number)
    if(n===256)fullSize.set(q.topic,(fullSize.get(q.topic)??0)+1)
    assert.equal(String(oracle(q.topic,vals)),answer,q.title+': '+input)
  }
  assert.deepEqual([...fullSize.values()],[5,5,5,5,5])
})
