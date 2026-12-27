import test from 'node:test'
import assert from 'node:assert/strict'
import { dpExtra } from '../public/interview-dp-extra.js'
import { dynamicPatterns } from '../public/interview-dynamic-patterns.js'
import { dpPractice } from '../public/dsa-practice-dp.js'

function subsequences(a) {
  const sets = [[]]
  for (const x of a) sets.push(...sets.map((s) => [...s, x]))
  return sets
}
const sum = (a) => a.reduce((s, x) => s + x, 0)
const pairs = (a) => a.filter((_, i) => i % 2 === 0).map((x, i) => [x, a[i * 2 + 1]])
const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i])
function permutations(a) {
  if (!a.length) return [[]]
  return a.flatMap((x, i) => a.indexOf(x) === i
    ? permutations(a.filter((_, j) => j !== i)).map((tail) => [x, ...tail])
    : [])
}
const references = [
  (a) => a.length - Math.max(...subsequences(a).filter((s) => same(s, [...s].reverse())).map((x) => x.length)),
  ([l, , ...a]) => {
    const b = subsequences(a.slice(l))
    return Math.max(...subsequences(a.slice(0,l)).filter((s) => b.some((x) => same(s,x))).map((s) => s.length))
  },
  (a) => {
    const board = a.flatMap((v) => [v & 1, v & 2])
    const fill = () => {
      const i = board.indexOf(0)
      if (i < 0) return 1
      let count = 0
      board[i] = 1
      const candidates = [i + 2]
      if (i % 2 === 0) candidates.push(i + 1)
      for (const j of candidates) if (board[j] === 0) {
        board[j] = 1
        count += fill()
        board[j] = 0
      }
      board[i] = 0
      return count
    }
    return fill()
  },
  ([target,...a]) => {
    const choose = (i, left) => {
      if (i === a.length) return +(left === 0)
      let total = 0
      for (let next = left; next >= 0; next -= a[i]) total += choose(i+1,next)
      return total
    }
    return choose(0,target)
  },
  (a) => {
    const boundary = a.slice(1).map((_,i)=>i+1)
    return Math.max(...subsequences(boundary).map((points) => {
      const cuts = [0,...points,a.length]
      return sum(cuts.slice(1).map((at,i)=>a[at-cuts[i]-1]))
    }))
  },
  (a) => {
    function all(k, j) {
      if (j-k<2) return [0]
      const scores = []
      for(let i=k+1;i<j;i++) for (const x of all(k,i)) for(const y of all(i,j)) scores.push(x+y+a[k]*a[i]*a[j])
      return scores
    }
    return Math.min(...all(0,a.length-1))
  },
  ([budget,...a]) => Math.max(...subsequences(pairs(a)).filter((s)=>sum(s.map(([cost])=>cost))<=budget).map((s)=>sum(s.map(([,value])=>value)))),
  (a) => {
    const play = (rest, mine) => {
      if (!rest.length) return 0
      const score = (mine ? 1 : -1)
      const l = rest[0]*score+play(rest.slice(1),!mine)
      const r = rest.at(-1)*score+play(rest.slice(0,-1),!mine)
      return mine?Math.max(l,r):Math.min(l,r)
    }
    return play(a,true)
  },
  ([rows,cols,...a]) => {
    function walk(i,j,score) {
      const next=score+a[i*cols+j]
      if (i===rows-1 && j===cols-1) return next
      return Math.min(i+1<rows?walk(i+1,j,next):Infinity,j+1<cols?walk(i,j+1,next):Infinity)
    }
    return walk(0,0,0)
  },
  ([cap,...a]) => {
    function lifts(s) {
      if (!s.length) return 0
      const [x,...rest]=s
      return 1+Math.min(lifts(rest),...rest.flatMap((y,i)=>x+y<=cap?[lifts(rest.filter((_,j)=>j!==i))]:[]))
    }
    return lifts(a)
  },
  ([len,...a]) => {
    const points = [...new Set(a)]
    const options = subsequences(points).filter((starts)=>points.every((p)=>starts.some((s)=>p>=s && p<=s+len)))
    return Math.min(...options.map((s)=>s.length))
  },
  ([target,start,...a]) => {
    const options=subsequences(pairs(a)).filter((stations)=>{
      let reach=start
      for(const [pos,fuel] of stations) {
        if(pos>reach) return false
        reach+=fuel
      }
      return reach>=target
    })
    return options.length?Math.min(...options.map((s)=>s.length)):-1
  },
  (a) => Math.max(...subsequences(pairs(a)).filter((s)=>s.slice().sort((x,y)=>x[0]-y[0]).every(([date],i)=>date>=i+1)).map((s)=>sum(s.map(([,reward])=>reward)))),
  (a) => Math.max(...subsequences(a).filter((s)=>{
    const differences=s.slice(1).map((x,i)=>x-s[i])
    return differences.every((d,i)=>d!==0 && (!i || d*differences[i-1]<0))
  }).map((s)=>s.length)),
  ([s,...a]) => permutations(Array.from({length:s},(_,i)=>i)).filter((cols)=>cols.every((c,row)=>a[row*s+c] && cols.slice(0,row).every((old,i)=>Math.abs(old-c)!==row-i))).length,
  (a) => {
    const rows=permutations([1,2,3,4])
    let answers=0
    for(const r0 of rows) for(const r1 of rows) for(const r2 of rows) for(const r3 of rows) {
      const all=[...r0,...r1,...r2,...r3]
      if(a.some((x,i)=>x!==0 && x!==all[i])) continue
      if(!r0.every((_,i)=>new Set([r0[i],r1[i],r2[i],r3[i]]).size===4)) continue
      if(![0,2,8,10].every((i)=>new Set([all[i],all[i+1],all[i+4],all[i+5]]).size===4)) continue
      answers++
    }
    return answers
  },
  (a) => permutations(a).filter((s)=>s.slice(1).every((x,i)=>x!==s[i])).length,
  ([target,...a]) => {
    let outputs=[a[0]]
    for(const x of a.slice(1)) outputs=outputs.flatMap((y)=>[y+x,y-x,y*x])
    return outputs.filter((x)=>x===target).length
  },
  (a) => {
    let count=0
    for(const s of subsequences(a.slice(1).map((_,i)=>i+1))) {
      const cuts=[0,...s,a.length]
      const pieces=cuts.slice(1).map((cut,i)=>a.slice(cuts[i],cut).join(''))
      if(pieces.some((piece)=>piece.length>3 || /^0\d/.test(piece))) continue
      if(pieces.slice(1).every((p,i)=>Number(p)>Number(pieces[i]))) count++
    }
    return count
  },
  ([length,k,...a]) => {
    const target=a.slice(0,k), cells=a.slice(k)
    let total=0
    for(let i=0;i<2**length;i++) {
      const bits=i.toString(2).padStart(length,'0')
      if(cells.some((fixed,j)=>fixed>=0 && Number(bits[j])!==fixed)) continue
      if(same((bits.match(/1+/g)||[]).map((run)=>run.length),target)) total++
    }
    return total
  },
]

test('20 new original algorithm drills have 100 independently checked cases', () => {
  const old = new Set([...dynamicPatterns, ...dpPractice].map(({ title }) => title))
  assert.deepEqual(dpExtra.map((item)=>item.id),Array.from({length:20},(_,i)=>4600+i))
  assert.equal(new Set(dpExtra.map(({title})=>title)).size,20)
  assert.deepEqual(new Set(dpExtra.map(({topic})=>topic)),new Set(['Dynamic Programming','Greedy','Backtracking']))
  const mismatches=[]
  for(const {id,title,level,task,format,hint,cases} of dpExtra) {
    assert.ok(!old.has(title) && task && format && hint,title)
    assert.ok(['Easy','Medium','Hard'].includes(level),title)
    assert.equal(cases.length,5,title)
    assert.equal(new Set(cases.map(([input])=>input)).size,5,title)
    for(const [input,output] of cases) {
      const tokens=input.trim().split(/\s+/)
      assert.ok(tokens.every((token)=>/^-?\d+$/.test(token)),title)
      const [n,...values]=tokens.map(Number)
      assert.ok(n>=1 && n<=256 && values.length===n,title)
      assert.match(output,/^-?(0|[1-9]\d*)$/,title)
      const expected=String(references[id-4600](values))
      if(output!==expected) mismatches.push({id,input,output,expected})
    }
  }
  assert.deepEqual(mismatches,[])
})
