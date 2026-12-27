import {test} from 'node:test'
import assert from 'node:assert/strict'
import {systemsExtra} from '../public/interview-systems-extra.js'
const sum=a=>a.reduce((s,x)=>s+x,0)
const pairs=a=>a.flatMap((x,i)=>a.slice(i+1).map(y=>[x,y]))
const points=a=>Array.from({length:a.length/2},(_,i)=>a.slice(i*2,i*2+2))
const bits=x=>x.toString(2).padStart(10,'0')
const solvers=[
 ([x])=>Math.max(...bits(x).split('0').map(s=>s.length)),
 ([r,...a])=>a.filter(x=>[...bits(r)].every((v,i)=>v!=='1'||bits(x)[i]==='1')).length,
 ([r,...a])=>{const got=new Set();for(let i=0;i<a.length;i++){[...bits(a[i])].forEach((b,j)=>{if(b==='1')got.add(j)});if([...bits(r)].every((b,j)=>b==='0'||got.has(j)))return i+1}return -1},
 a=>sum(pairs(a).map(([x,y])=>[...bits(x)].filter((v,i)=>v!==bits(y)[i]).length)),
 ([x,y,r,t,a,b,c,d])=>Math.max(0,Math.min(r,c)-Math.max(x,a))*Math.max(0,Math.min(t,d)-Math.max(y,b)),
 a=>Math.max(0,...pairs(points(a)).map(([[x,y],[u,v]])=>Math.abs(x-u)+Math.abs(y-v))),
 a=>{const [[x,y],[u,v],...rest]=points(a);return rest.filter(([i,j])=>(u-x)*(j-y)===(v-y)*(i-x)).length},
 a=>pairs(points(a)).filter(([[x,y],[u,v]])=>Math.abs(x-u)===1&&Math.abs(y-v)===1).length,
 a=>{let demand=0,min=0;for(const e of a){demand+=e;min=Math.min(min,demand)}return -min||0},
 ([k,...a])=>Array.from({length:a.length/3},(_,i)=>a.slice(3*i,3*i+3).filter(v=>v>k).length).filter(n=>n===2).length,
 a=>a.length-2*(1+a.slice(1).filter((v,i)=>v!==a[i]).length),
 a=>{const sums=[0,0];for(const v of a)sums[sums[0]<=sums[1]?0:1]+=v;return Math.abs(sums[0]-sums[1])},
 a=>Math.ceil(sum(a)/a.length-.5),
 ([t,a,b])=>Array.from({length:t},(_,i)=>i+1).filter(i=>!(i%a)&&!(i%b)).length,
 a=>pairs(a).filter(([x,y])=>(x+y)%2).length,
 ([k,...a])=>Math.ceil(sum(a)/k)*k-sum(a)
]
test('all sixteen authored systems exercises have correct five-case integer fixtures',()=>{
 assert.equal(systemsExtra.length,16)
 for(const [i,p] of systemsExtra.entries()){
  assert.equal(p.cases.length,5)
  for(const [input,want] of p.cases){
   const [n,...a]=input.trim().split(/\s+/).map(Number)
   assert.equal(n,a.length)
   assert.equal(String(solvers[i](a)),want,p.title+' '+input)
  }
 }
})
