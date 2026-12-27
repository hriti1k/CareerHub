import assert from 'node:assert/strict';
import test from 'node:test';
import {graphPatterns} from '../public/interview-graph-patterns.js';

const triples = (data, size=2) => Array.from({length:data.length/size}, (_,i)=>data.slice(i*size,(i+1)*size));
const matrix = (v,fill) => Array.from({length:v},()=>Array(v).fill(fill));
function distances(v, edges, directed=false) {
  const d=matrix(v,Infinity);
  for(let i=0;i<v;i++)d[i][i]=0;
  for(const [u,w,c=1] of edges) {
    d[u][w]=Math.min(d[u][w],c);
    if(!directed)d[w][u]=Math.min(d[w][u],c);
  }
  for(let k=0;k<v;k++)for(let i=0;i<v;i++)for(let j=0;j<v;j++)
    d[i][j]=Math.min(d[i][j],d[i][k]+d[k][j]);
  return d;
}
function components(d) {
  return d.filter((row,i)=>!row.slice(0,i).some(Number.isFinite)).length;
}
function critical(v, edges) {
  // Independent oracle: enumerate simple paths and detect a repeated vertex.
  let longest=1,cycle=false;
  function extend(node,path) {
    for(const [from,to] of edges)if(from===node){
      if(path.includes(to)){cycle=true;return}
      const next=path.concat(to);
      longest=Math.max(longest,next.length);
      extend(to,next);
    }
  }
  for(let i=0;i<v&&!cycle;i++)extend(i,[i]);
  return cycle?-1:longest;
}
function solve(id, payload) {
  const [v,m,s,t,...rest]=payload;
  let edgeData,edges;
  if([2101,2102,2103,2105].includes(id)){
    edgeData=payload.slice(2);
    assert.equal(edgeData.length, 2*m);
    edges=triples(edgeData);
  }
  if(id===2100||id===2107){
    const size=id===2100?2:3;
    assert.equal(rest.length,size*m);
    assert.ok(s>=0&&s<v&&t>=0&&t<v);
    edges=triples(rest,size);
  }
  if(edges){
    assert.ok(v>=1&&v<=50&&m>=0);
    const directed=id===2103||id===2107;
    const seen=new Set();
    for(const [u,w,c] of edges){
      assert.ok(u>=0&&u<v&&w>=0&&w<v);
      if(!directed)assert.notEqual(u,w);
      if(id===2107) assert.ok(c>=0&&c<=1000);
      const key=(directed?[u,w]:[u,w].sort((a,b)=>a-b)).join(',');
      assert.ok(!seen.has(key),key);seen.add(key);
    }
  }
  switch(id){
    case 2100:
    case 2107: {
      const result=distances(v,edges,id===2107)[s][t];
      return Number.isFinite(result)?result:-1;
    }
    case 2101:return components(distances(v,edges));
    case 2102:
      // Removing a cycle edge still leaves a path between its endpoints.
      return Number(edges.some(([u,w],i)=>Number.isFinite(distances(v,edges.filter((_,k)=>k!==i))[u][w])));
    case 2103:return critical(v,edges);
    case 2104:{
      const data=payload.slice(2);
      assert.equal(data.length,3*m);
      assert.ok(v>=1&&v<=70&&m>=0);
      const group=Array.from({length:v},(_,i)=>i);
      let sum=0;
      for(const [op,u,w] of triples(data,3)){
        assert.ok(u>=0&&u<v);
        if(op===1){assert.equal(w,-1); sum+=group.filter(label=>label===group[u]).length;}
        else {
          assert.equal(op,0);
          assert.ok(w>=0&&w<v);
          const old=group[w],next=group[u];
          for(let i=0;i<v;i++)if(group[i]===old)group[i]=next;
        }
      }
      return sum;
    }
    case 2105:
      // Exhaustive assignments, independent of the suggested graph coloring.
      for(let mask=0;mask<2**v;mask++)
        if(edges.every(([u,w])=>((mask>>u)&1)!==((mask>>w)&1)))return 1;
      return 0;
    case 2106:{
      const cols=m,cells=payload.slice(2);
      assert.ok(v>=1&&v<=15&&cols>=1&&cols<=15);
      assert.equal(cells.length,v*cols);
      assert.ok(cells.every(cell=>cell===0||cell===1));
      const land=cells.flatMap((cell,i)=>cell?[i]:[]);
      const islandLinks=[];
      for(let i=0;i<land.length;i++)for(let j=0;j<i;j++){
        const p=land[i],q=land[j];
        const gap=Math.abs(Math.floor(p/cols)-Math.floor(q/cols))+Math.abs(p%cols-q%cols);
        if(gap===1)islandLinks.push([i,j]);
      }
      return components(distances(land.length,islandLinks));
    }
    default:throw new Error(`Unexpected pattern ${id}`);
  }
}

test('Graph interview patterns expose eight original exercises with valid, independently checked fixtures',()=>{
  assert.equal(graphPatterns.length,8);
  assert.deepEqual(graphPatterns.map(p=>p.id),[2100,2101,2102,2103,2104,2105,2106,2107]);
  for(const p of graphPatterns){
    assert.equal(p.topic,'Graphs');
    assert.ok(['Easy','Medium','Hard'].includes(p.level));
    assert.ok(p.title&&p.task&&p.hint);
    assert.match(p.format,/Read N, then exactly N integers/);
    assert.equal(p.cases.length,5);
    assert.equal(new Set(p.cases.map(c=>c[0])).size,5);
    for(const [input,output] of p.cases){
      const tokens=input.trim().split(/\s+/);
      assert.ok(tokens.every(token=>/^-?\d+$/.test(token)));
      const [n,...payload]=tokens.map(Number);
      assert.equal(n,payload.length,p.title);
      assert.ok(n>=1&&n<=256);
      assert.match(output.trim(),/^-?\d+$/);
      assert.equal(Number(output.trim()), solve(p.id,payload),`${p.title}: ${input}`);
    }
  }
});
