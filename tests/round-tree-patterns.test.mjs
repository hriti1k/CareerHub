import assert from 'node:assert/strict'
import test from 'node:test'
import {treePatterns} from '../public/interview-tree-patterns.js'

const NIL = -1000000000
function decode(tokens) {
  assert.ok(tokens.every(x => x === NIL || x >= -1000 && x <= 1000))
  if (!tokens.length || tokens[0] === NIL) {
    assert.ok(tokens.length <= 1, 'empty trees must not have child tokens')
    return []
  }
  const nodes = [{value:tokens[0],left:-1,right:-1,parent:-1,depth:0}]
  let i = 1
  for (let p = 0; p < nodes.length && i < tokens.length; p++) {
    for (const side of ['left','right']) {
      if (i === tokens.length) break
      const v = tokens[i++]
      if (v !== NIL) {
        nodes[p][side] = nodes.length
        nodes.push({value:v,left:-1,right:-1,parent:p,depth:nodes[p].depth+1})
      }
    }
  }
  assert.equal(i,tokens.length,'tokens must be reachable in compact BFS order')
  return nodes
}

const descendantLinks = node => [node.left,node.right].filter(i=>i>=0)
function strictBst(nodes) {
  const order = []
  function inOrder(i) {
    if (i < 0 || !nodes[i]) return
    inOrder(nodes[i].left)
    order.push(nodes[i].value)
    inOrder(nodes[i].right)
  }
  inOrder(0)
  return order.every((v,i)=>i===0 || v > order[i-1])
}
function allTrails(nodes) {
  const trails = []
  function visit(i, from, sum, edges) {
    const curr = nodes[i]
    sum += curr.value
    trails.push({sum,edges})
    for (const j of [...descendantLinks(curr),curr.parent])
      if (j >= 0 && j !== from) visit(j,i,sum,edges+1)
  }
  nodes.forEach((_,i)=>visit(i,-1,0,0))
  return trails
}
const answers = {
  2000: nodes => Math.max(-1,...nodes.map(n=>n.depth)),
  2001: nodes => nodes.filter((n,i)=>n.parent>=0 && nodes[n.parent].left===i && n.left<0 && n.right<0).reduce((s,n)=>s+n.value,0),
  2002: nodes => {
    if (!nodes.length) return -1
    const floors = []
    for (const n of nodes) floors[n.depth] = (floors[n.depth] ?? 0) + n.value
    return floors.indexOf(Math.max(...floors))
  },
  2003: nodes => Math.max(0,...allTrails(nodes).map(p=>p.edges)),
  2004: nodes => nodes.length ? Math.max(...allTrails(nodes).map(p=>p.sum)) : 0,
  2005: (nodes,target) => {
    let count = 0
    function from(i, sum) {
      sum += nodes[i].value
      if (sum === target) count++
      for (const j of descendantLinks(nodes[i])) from(j,sum)
    }
    nodes.forEach((_,i)=>from(i,0))
    return count
  },
  2006: nodes => Number(strictBst(nodes)),
  2007: (nodes,k) => {
    assert.ok(strictBst(nodes),'rank fixtures must be valid strict BSTs')
    return nodes.map(n=>n.value).sort((a,b)=>a-b)[k-1] ?? -1000000001
  }
}

test('tree and BST practice fixtures meet the five-language integer contract',()=>{
  assert.deepEqual(treePatterns.map(p=>p.id),[2000,2001,2002,2003,2004,2005,2006,2007])
  assert.equal(new Set(treePatterns.map(p=>p.title)).size,8)
  const counts = {Easy:0,Medium:0,Hard:0}
  for (const p of treePatterns) {
    counts[p.level]++
    assert.match(p.topic,/^(Trees|BST)$/)
    assert.ok(p.task.length>40 && p.format.length>100 && p.hint.length>15)
    assert.equal(p.cases.length,5)
    assert.equal(new Set(p.cases.map(([input])=>input)).size,5)
    for (const [input,output] of p.cases) {
      assert.match(input,/^\d+(?:\s+-?\d+)*$/)
      assert.match(output,/^-?\d+$/)
      const [count,...tokens] = input.split(/\s+/).map(Number)
      assert.equal(tokens.length,count)
      assert.ok(count>=0 && count<=256 && tokens.every(Number.isSafeInteger))
      if (p.id === 2005) assert.ok(count>=1 && Math.abs(tokens[0])<=1_000_000)
      if (p.id === 2007) assert.ok(count>=1 && tokens[0]>=1 && tokens[0]<=256)
    }
  }
  assert.deepEqual(counts,{Easy:2,Medium:4,Hard:2})
})

test('independent reference methods verify every visible tree answer',()=>{
  for (const p of treePatterns) for (const [input,output] of p.cases) {
    const [, ...tokens] = input.split(/\s+/).map(Number)
    const arg = p.id === 2005 || p.id === 2007 ? tokens.shift() : null
    assert.equal(String(answers[p.id](decode(tokens),arg)), output, p.title+': '+input)
  }
})
