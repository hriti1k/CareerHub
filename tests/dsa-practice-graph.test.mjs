import assert from 'node:assert/strict';
import test from 'node:test';
import {graphPractice} from '../public/dsa-practice-graph.js';

function parse(input) {
  const tokens=input.trim().split(/\s+/);
  assert.ok(tokens.every(x=>/^-?\d+$/.test(x)));
  const [n,...payload]=tokens.map(Number);
  assert.equal(n,payload.length);
  assert.ok(n>=1&&n<=256);
  return payload;
}
function decodeEdges([v,m,...data],directed) {
  assert.ok(v>=1&&v<=30&&m>=0);
  assert.equal(data.length,m*2);
  const edges=[], seen=new Set();
  for(let i=0;i<data.length;i+=2){
    const a=data[i],b=data[i+1];
    assert.ok(a>=0&&a<v&&b>=0&&b<v);
    assert.notEqual(a,b);
    const key=(directed?[a,b]:[a,b].sort((x,y)=>x-y)).join('/');
    assert.ok(!seen.has(key),key);
    seen.add(key);
    edges.push([a,b]);
  }
  return {v,edges};
}
function reach(v,edges,directed) {
  const matrix=Array.from({length:v},(_,i)=>Array.from({length:v},(_,j)=>i===j));
  for(const [i,j] of edges){
    matrix[i][j]=true;
    if(!directed)matrix[j][i]=true;
  }
  for(let k=0;k<v;k++)for(let i=0;i<v;i++)for(let j=0;j<v;j++)
    matrix[i][j] ||= matrix[i][k]&&matrix[k][j];
  return matrix;
}
function decodeGrid([h,w,...cells],max) {
  assert.ok(h>=1&&w>=1&&h<=15&&w<=15);
  assert.equal(cells.length,h*w);
  assert.ok(cells.every(x=>x>=0&&x<=max));
  return {h,w,cells};
}
function neighbors(index,h,w) {
  const r=Math.floor(index/w),c=index%w;
  return [r>0?index-w:-1,r<h-1?index+w:-1,c>0?index-1:-1,c<w-1?index+1:-1];
}
function solve(family,payload) {
  if(family===0){
    const {v,edges}=decodeEdges(payload,false);
    const degree=Array.from({length:v},()=>new Set());
    for(const [a,b] of edges){degree[a].add(b);degree[b].add(a);}
    // Each triangle contributes one common neighbor to each of its three edges.
    return edges.reduce((s,[a,b])=>s+[...degree[a]].filter(n=>degree[b].has(n)).length,0)/3;
  }
  if(family===1){
    const {h,w,cells}=decodeGrid(payload,1);
    let perimeter=0;
    // An occupied cell contributes four; an adjacent occupied pair removes two.
    cells.forEach((value,i)=>{
      if(!value)return;
      perimeter+=4;
      if(i%w<w-1&&cells[i+1])perimeter-=2;
      if(i<vsize(h,w)-w&&cells[i+w])perimeter-=2;
    });
    return perimeter;
  }
  if(family===2){
    const {h,w,cells}=decodeGrid(payload,2);
    let remaining=cells.filter(x=>x===1).length,time=0;
    let state=[...cells];
    while(remaining){
      const targets=state.flatMap((x,i)=>x===1&&neighbors(i,h,w).some(j=>state[j]===2)?[i]:[]);
      if(!targets.length)return -1;
      for(const i of targets)state[i]=2;
      remaining-=targets.length;
      time++;
    }
    return time;
  }
  if(family===3){
    const {v,edges}=decodeEdges(payload,false);
    return edges.filter(([a,b],i)=>!reach(v,edges.filter((_,j)=>j!==i),false)[a][b]).length;
  }
  const {v,edges}=decodeEdges(payload,true),can=reach(v,edges,true);
  const representative=can.map((row,i)=>row.findIndex((connected,j)=>connected&&can[j][i]));
  const initial=new Set(representative);
  for(const [a,b] of edges)if(representative[a]!==representative[b])initial.delete(representative[b]);
  return initial.size;
}
const vsize=(h,w)=>h*w;

test('all 250 graph/grid practice drills have five valid, independently solved cases',()=>{
  assert.equal(graphPractice.length,250);
  assert.equal(new Set(graphPractice.map(x=>x.title)).size,250);
  const topology=Array.from({length:5},()=>new Set());
  const signatures=new Set();
  graphPractice.forEach((item,i)=>{
    const family=Math.floor(i/50);
    assert.equal(item.id,3250+i);
    assert.equal(item.level,['Easy','Easy','Medium','Medium','Hard'][family]);
    assert.equal(item.topic,['Graphs','Grids','Grids','Graphs','Graphs'][family]);
    assert.equal(item.cases.length,5);
    assert.equal(new Set(item.cases.map(c=>c[0])).size,5,item.title);
    const casesSignature=JSON.stringify(item.cases);
    assert.ok(!signatures.has(casesSignature),item.title);
    signatures.add(casesSignature);
    const scenarioShape=item.cases.map(([input,output])=>{
      const data=parse(input);
      assert.match(output,/^-?\d+$/);
      assert.equal(Number(output),solve(family,data),item.title+' '+input);
      // Shapes and correct outputs cannot be explained away by vertex relabels.
      return [data[0],data[1],output].join('/');
    }).join(';');
    topology[family].add(scenarioShape);
  });
  for(const fingerprints of topology)assert.ok(fingerprints.size>=48);
});
