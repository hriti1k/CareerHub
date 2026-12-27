import assert from 'node:assert/strict'
import test from 'node:test'
import {arrayPatterns} from '../public/interview-array-patterns.js'
import {arrayPractice} from '../public/dsa-practice-array.js'
import {searchExtra} from '../public/interview-search-extra.js'

const sum = a => a.reduce((acc,v)=>acc+v,0)
const pairs = a => a.flatMap((v,i)=>a.slice(i+1).map((w,j)=>[v,w,i,i+1+j]))
const chunks = (a,n) => Array.from({length:a.length/n},(_,i)=>a.slice(i*n,(i+1)*n))
const ranges = function*(a,min=1) {
  for(let i=0;i<a.length;i++)for(let j=i+min;j<=a.length;j++)yield a.slice(i,j)
}
const checks = {
  4300: ([m])=>Math.floor(Math.sqrt(m)),
  4301: ([k,...a])=>{
    const used=new Set(a)
    let count=0, n=0
    while(count<k)if(!used.has(++n))count++
    return n
  },
  4302: ([h,...a])=>{
    let max=Math.max(...a)
    if(!max)return 0
    for(let r=1;r<=max;r++)if(sum(a.map(x=>Math.ceil(x/r)))<=h)return r
    return -1
  },
  4303: ([k,...a])=>pairs(a).map(([v,w])=>Math.abs(v-w)).sort((l,r)=>l-r)[k-1]??-1,
  4304: ([m,q,...a])=>{
    const rows=chunks(a.slice(m),2)
    assert.equal(rows.length,q)
    assert.ok(rows.every(([l,r])=>l>=1&&l<=r&&r<=m))
    return sum(rows.map(([l,r])=>sum(a.slice(l-1,r))))
  },
  4305: ([k,...a])=>[...ranges(a)].filter(r=>sum(r)%k===0).length,
  4306: a=>Math.max(0,...[...ranges(a)].filter(r=>sum(r)*2===r.length).map(r=>r.length)),
  4307: ([r,c,h,w,...a])=>{
    assert.equal(a.length,r*c)
    assert.ok(h>=1&&h<=r&&w>=1&&w<=c)
    const scores=[]
    for(let i=0;i+h<=r;i++)for(let j=0;j+w<=c;j++) {
      let total=0
      for(let x=i;x<i+h;x++)for(let y=j;y<j+w;y++)total+=a[x*c+y]
      scores.push(total)
    }
    return Math.max(...scores)
  },
  4308: ([w,...a])=>Math.max(...Array.from({length:a.length-w+1},(_,i)=>new Set(a.slice(i,i+w)).size)),
  4309: ([m,...a])=>{
    const b=a.slice(m)
    let ops=0
    for(const v of a.slice(0,m)) {
      const i=b.indexOf(v)
      if(i===-1) ops++
      else b.splice(i,1)
    }
    return ops+b.length
  },
  4310: a=>{
    let longest=0,len=0,prior
    for(const v of [...new Set(a)].sort((l,r)=>l-r)) {
      len=v===prior+1?len+1:1
      longest=Math.max(len,longest)
      prior=v
    }
    return longest
  },
  4311: ([m,t,...a])=>{
    assert.equal(a.length,m*4)
    if(!m)return 0
    const [q,w,e,r]=chunks(a,m)
    let count=0
    for(const x of q)for(const y of w)for(const v of e)for(const z of r)if(x+y+v+z===t)count++
    return count
  },
  4312: a=>{
    const covered=new Set()
    for(const [l,r] of chunks(a,2))for(let tick=l;tick<r;tick++)covered.add(tick)
    return covered.size
  },
  4313: a=>{
    const events=chunks(a,2)
    return Math.max(...events.map(([start])=>events.filter(([l,r])=>l<=start&&start<r).length))
  },
  4314: ([m,...a])=>{
    const diffs=a.slice(0,m).flatMap(x=>a.slice(m).map(y=>Math.abs(x-y)))
    return diffs.length?Math.min(...diffs):-1
  },
  4315: a=>{
    const state=[...a]
    let exchanges=0
    for(let i=1;i<state.length;i++)for(let j=i;j>0&&state[j]<state[j-1];j--) {
      ;[state[j],state[j-1]]=[state[j-1],state[j]]
      exchanges++
    }
    return exchanges
  },
  4316: a=>Math.max(0,...pairs(a).map(([v,w,i,j])=>Math.min(v,w)*(j-i))),
  4317: ([t,...a])=>{
    const totals=[]
    for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++)for(let k=j+1;k<a.length;k++)totals.push(a[i]+a[j]+a[k])
    return totals.sort((x,y)=>Math.abs(x-t)-Math.abs(y-t)||x-y)[0]
  },
  4318: a=>new Set(a.map(x=>x*x)).size,
  4319: a=>{
    let shortest=a.length
    for(let l=0;l<=a.length;l++)for(let r=l;r<=a.length;r++) {
      const remain=[...a.slice(0,l),...a.slice(r)]
      if(remain.every((v,i)=>!i||v>=remain[i-1]))shortest=Math.min(shortest,r-l)
    }
    return shortest
  }
}

test('twenty interview tasks are distinct and retain the numeric runner schema',()=>{
  assert.equal(searchExtra.length,20)
  assert.deepEqual(searchExtra.map(x=>x.id),Array.from({length:20},(_,i)=>4300+i))
  const prior=[...arrayPatterns,...arrayPractice]
  const titles=new Set(prior.map(x=>x.title))
  const tasks=new Set(prior.map(x=>x.task))
  const counts={}
  for(const q of searchExtra){
    assert.ok(!titles.has(q.title)&&!tasks.has(q.task))
    titles.add(q.title);tasks.add(q.task)
    counts[q.topic]=(counts[q.topic]??0)+1
    assert.match(q.level,/^(Easy|Medium|Hard)$/)
    assert.ok(q.hint.length>40&&q.task.length>80&&q.format.length>80)
    assert.equal(q.cases.length,5)
    assert.equal(new Set(q.cases.map(([s])=>s)).size,5)
    for(const [input,output] of q.cases){
      assert.match(input,/^\d+\n-?\d+(?: -?\d+)*$/)
      assert.match(output,/^-?\d+$/)
      const [n,...a]=input.split(/\s+/).map(Number)
      assert.equal(n,a.length)
      assert.ok(n>=1&&n<=256)
      assert.ok(a.every(x=>Number.isSafeInteger(x)&&Math.abs(x)<2147483648))
    }
  }
  assert.deepEqual(counts,{'Binary Search':4,'Prefix Sums':4,'Hash Maps':4,Sorting:4,'Two Pointers':4})
})

test('independent direct oracles rederive all 100 authored answers',()=>{
  for(const q of searchExtra)for(const [input,output] of q.cases){
    const [, ...data]=input.split(/\s+/).map(Number)
    assert.equal(String(checks[q.id](data)),output,q.title+' '+input)
  }
})
