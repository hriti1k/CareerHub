import assert from 'node:assert/strict';
import test from 'node:test';
import {matrixExtra} from '../public/interview-matrix-extra.js';

const range=n=>Array.from({length:n},(_,i)=>i);
const chunks=(a,size)=>range(a.length/size).map(i=>a.slice(i*size,(i+1)*size));
const sum=a=>a.reduce((s,x)=>s+x,0);
const pop=n=>n.toString(2).replaceAll('0','').length;
function matrix(r,c,data,max) {
  assert.ok(r>=1&&r<=15&&c>=1&&c<=15);
  assert.equal(data.length,r*c);
  if(max!==undefined)assert.ok(data.every(x=>x>=0&&x<=max));
  return chunks(data,c);
}
function validRects(g,flat) {
  assert.equal(flat.length%4,0);
  return chunks(flat,4).map(([r,c,u,v])=>{
    assert.ok(r>=0&&c>=0&&r<=u&&c<=v&&u<g.length&&v<g[0].length);
    return [r,c,u,v];
  });
}
function allRects(r,c){
  return range(r).flatMap(y=>range(c).flatMap(x=>
    range(r-y).flatMap(h=>range(c-x).map(w=>[y,x,y+h,x+w]))));
}
const area=([r,c,u,v])=>(u-r+1)*(v-c+1);
const region=(g,[r,c,u,v])=>g.slice(r,u+1).flatMap(row=>row.slice(c,v+1));
function walk(g) {
  const R=g.length,C=g[0].length, seen=new Set(), order=[];
  let r=0,c=0,d=0;
  const dirs=[[0,1],[1,0],[0,-1],[-1,0]];
  for(let i=0;i<R*C;i++){
    order.push(g[r][c]);seen.add(r*C+c);
    let [dr,dc]=dirs[d], rr=r+dr,cc=c+dc;
    if(rr<0||rr>=R||cc<0||cc>=C||seen.has(rr*C+cc)){
      d=(d+1)%4;[dr,dc]=dirs[d];rr=r+dr;cc=c+dc;
    }
    r=rr;c=cc;
  }
  return order;
}
function solve(id,a) {
  const [r,c,k,...rest]=a;
  let g;
  switch(id){
    case 4400:{
      g=matrix(r,c,rest.slice(0,r*c));
      const rects=validRects(g,rest.slice(r*c));
      assert.equal(rects.length,k);
      return sum(rects.map(q=>sum(region(g,q))));
    }
    case 4401:{
      const [threshold,...coords]=rest;
      g=matrix(r,c,Array(r*c).fill(0),0);
      const rects=validRects(g,coords);
      assert.equal(rects.length,k);
      for(const [y,x,u,v] of rects)
        for(let i=y;i<=u;i++)for(let j=x;j<=v;j++)g[i][j]++;
      return g.flat().filter(x=>x>=threshold).length;
    }
    case 4402:{
      g=matrix(r,c,rest);
      return Math.max(...allRects(r,c).filter(([x,y,u,v])=>u-x+1===k&&v-y+1===k).map(q=>sum(region(g,q))));
    }
    case 4403:{
      g=matrix(r,c,rest);
      return allRects(r,c).filter(q=>sum(region(g,q))===k).length;
    }
    case 4404:{
      g=matrix(r,c,a.slice(2));
      assert.ok(g.every(row=>row.every((x,i)=>!i||x>=row[i-1])));
      return g.flat().sort((a,b)=>a-b)[Math.floor((r*c-1)/2)];
    }
    case 4405:
      return sum(walk(matrix(r,c,a.slice(2))).map((x,i)=>x*(i+1)));
    case 4406:{
      const [y,x,...data]=rest;
      g=matrix(r,c,data);
      for(let i=0;i<k%4;i++)g=g[0].map((_,col)=>g.map(row=>row[col]).reverse());
      return g[y]?.[x];
    }
    case 4407:{
      g=matrix(r,c,a.slice(2));
      return sum(g.map((row,i)=>row.filter((value,j)=>
        row.every(x=>value<=x)&&g.every(other=>value>=other[j])).length));
    }
    case 4408:
    case 4409:{
      g=matrix(r,c,a.slice(2),1);
      const solid=allRects(r,c).filter(q=>region(g,q).every(Boolean));
      return id===4408?Math.max(0,...solid.map(area)):
        solid.filter(([x,y,u,v])=>u-x===v-y).length;
    }
    case 4410:{
      g=matrix(r,c,a.slice(2),1);
      const marks=g.flatMap((row,i)=>row.flatMap((x,j)=>x?[[i,j]]:[]));
      return Math.max(0,...marks.flatMap(([x,y])=>marks.map(([u,v])=>Math.abs(x-u)+Math.abs(y-v))));
    }
    case 4411:{
      assert.ok(r>=3&&c>=3);
      g=matrix(r,c,a.slice(2),1);
      return sum(g.flatMap((row,i)=>row.map((cell,j)=>{
        let n=-cell;
        for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)n+=g[(r+i+dx)%r][(c+j+dy)%c];
        return Number(n===3||(cell===1&&n===2));
      })));
    }
    case 4412:{
      g=matrix(r,c,a.slice(2));
      return sum(g.map(row=>row.includes(0)?0:row.filter((_,i)=>g.every(line=>line[i]!==0)).length));
    }
    case 4413:{
      g=matrix(r,c,a.slice(2),2);
      const rooks=g.flatMap((row,i)=>row.flatMap((x,j)=>x===1?[[i,j]]:[]));
      return sum(rooks.map(([x,y],i)=>rooks.slice(i+1).filter(([u,v])=>
        (x===u&&g[x].slice(y+1,v).every(z=>z===0)) ||
        (y===v&&g.slice(x+1,u).every(row=>row[y]===0))).length));
    }
    case 4414:{
      assert.equal(a.length,1+4*r);
      const covered=new Set();
      for(const [x,y,u,v] of chunks(a.slice(1),4)){
        assert.ok(x>=-20&&y>=-20&&u<=20&&v<=20&&x<u&&y<v);
        for(let i=x;i<u;i++)for(let j=y;j<v;j++)covered.add(i+','+j);
      }
      return covered.size;
    }
    case 4415:{
      assert.equal(a.length,1+2*r);
      const intervals=chunks(a.slice(1),2);
      let dp=new Map([[0,0]]);
      for(let pos=-10;pos<=10;pos++){
        let mask=0;
        for(let i=0;i<r;i++)if(pos>=intervals[i][0]&&pos<=intervals[i][1])mask|=1<<i;
        const next=new Map(dp);
        for(const [key,cost] of dp)next.set(key|mask,Math.min(next.get(key|mask)??Infinity,cost+1));
        dp=next;
      }
      return dp.get((1<<r)-1);
    }
    case 4416:{
      assert.equal(a.length,2+2*c);
      const intervals=chunks(a.slice(2),2);
      let best=Infinity;
      for(let mask=0;mask<(1<<c);mask++){
        const selected=intervals.filter((_,j)=>mask&(1<<j));
        if(range(r).every(i=>selected.some(([x,y])=>x<=i&&y>=i+1)))best=Math.min(best,pop(mask));
      }
      return Number.isFinite(best)?best:-1;
    }
    case 4417:{
      assert.equal(a.length,1+2*r);
      const stations=chunks(a.slice(1),2);
      for(let i=0;i<r;i++){
        let fuel=0;
        const possible=stations.every((_,j)=>{
          const [gain,cost]=stations[(i+j)%r];
          fuel+=gain-cost;
          return fuel>=0;
        });
        if(possible)return i;
      }
      return -1;
    }
    case 4418:{
      assert.equal(a.length,3+3*c+3*k);
      const edges=chunks(rest.slice(0,3*c),3),queries=chunks(rest.slice(3*c),3);
      return queries.filter(([s,t,limit])=>{
        const queue=[s],seen=new Set(queue);
        for(const u of queue)for(const [x,y,w] of edges)if(w<=limit&&(x===u||y===u)){
          const v=x===u?y:x;
          if(!seen.has(v)){seen.add(v);queue.push(v);}
        }
        return seen.has(t);
      }).length;
    }
    case 4419:{
      assert.equal(a.length,1+2*r);
      const stones=chunks(a.slice(1),2);
      assert.equal(new Set(stones.map(String)).size,r);
      const memo=new Map();
      const go=(mask)=>{
        if(memo.has(mask))return memo.get(mask);
        let best=0;
        stones.forEach(([x,y],i)=>{
          if((mask&(1<<i))&&stones.some(([u,v],j)=>j!==i&&(mask&(1<<j))&&(x===u||y===v)))
            best=Math.max(best,1+go(mask^(1<<i)));
        });
        memo.set(mask,best);return best;
      };
      return go((1<<r)-1);
    }
  }
}

test('20 original matrix, sweep, greedy and graph challenges contain independently verified integer fixtures',()=>{
  assert.deepEqual(matrixExtra.map(q=>q.id),range(20).map(i=>4400+i));
  assert.equal(new Set(matrixExtra.map(q=>q.title)).size,20);
  const errors=[];
  for(const q of matrixExtra){
    assert.ok(['Easy','Medium','Hard'].includes(q.level));
    assert.equal(q.cases.length,5);
    assert.equal(new Set(q.cases.map(([input])=>input)).size,5);
    for(const [input,expected] of q.cases){
      assert.match(expected,/^-?\d+$/);
      const tokens=input.split(/\s+/);
      assert.ok(tokens.every(x=>/^-?\d+$/.test(x)));
      const [n,...payload]=tokens.map(Number);
      assert.equal(n,payload.length);
      assert.ok(n>=1&&n<=256);
      const actual=solve(q.id,payload);
      if(actual!==Number(expected))errors.push({id:q.id,payload,actual,expected});
    }
  }
  assert.deepEqual(errors,[]);
});
