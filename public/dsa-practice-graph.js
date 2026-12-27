// Original drill families. Each family has 50 deterministic fixture variants.
// Expected values come from how fixtures are built, not from public reference solvers.
function rng(seed) {
  let state = seed >>> 0;
  return (limit) => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return Math.floor((state / 4294967296) * limit);
  };
}
function shuffle(values, pick) {
  for (let i = values.length - 1; i > 0; i--) {
    const j = pick(i + 1);
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values;
}
const list = n => Array.from({length:n}, (_,i)=>i);
const grid = (rows, cols, initial=0) => list(rows).map(()=>Array(cols).fill(initial));
const casespec = (payload, answer) => [`${payload.length}\n${payload.join(' ')}`, String(answer)];
const generic = specs => `Read N followed by exactly N integers across whitespace (1 ≤ N ≤ 256). ${specs} Print one integer.`;
const edgesFormat = directed => generic(
  `Payload: V M followed by M pairs u v; N = 2 + 2M. `+
  `There are 1 ≤ V ≤ 30 vertices, numbered 0 to V−1, and M ≥ 0 ${directed?'directed edges':'undirected edges'}. `+
  `No self-loops or repeated ${directed?'ordered':'unordered'} pairs.`
);
const gridFormat = legend => generic(
  `Payload: R C followed by R×C cells in row-major order (each row left to right); N = 2 + R×C. 1 ≤ R,C ≤ 15. ${legend}`
);

function encodeEdges(v, edges, expected, pick, directed=false) {
  const labels=shuffle(list(v),pick);
  const encoded=edges.map(([a,b])=>{
    const u=labels[a],w=labels[b];
    return !directed&&pick(2) ? [w,u] : [u,w];
  });
  return casespec([v,encoded.length,...shuffle(encoded,pick).flat()],expected);
}
function encodeGrid(cells, expected, pick) {
  // Reflections/transposition preserve the intended neighborhood.
  let view=cells.map(row=>row.slice());
  if(pick(2))view.reverse();
  if(pick(2))view.forEach(row=>row.reverse());
  if(pick(2))view=view[0].map((_,j)=>view.map(row=>row[j]));
  return casespec([view.length,view[0].length,...view.flat()],expected);
}
function cliqueEdges(start, size) {
  return list(size).flatMap(i=>list(i).map(j=>[start+i,start+j]));
}
function ringEdges(start, size) {
  return size<3?[]:list(size).map(i=>[start+i,start+((i+1)%size)]);
}

function triangleCases(pick) {
  const a=3+pick(5),b=3+pick(5),tail=1+pick(7);
  const group=[...cliqueEdges(0,a),...cliqueEdges(a,b),[0,a],
    ...list(tail).map(i=>[i===0?a:a+b+i-1,a+b+i])];
  const choose3=n=>n*(n-1)*(n-2)/6;
  const rim=4+pick(10), wheel=[...ringEdges(1,rim),...list(rim).map(i=>[0,i+1])];
  const left=2+pick(7),right=2+pick(7);
  const bipartite=list(left).flatMap(i=>list(right).map(j=>[i,left+j]));
  const cycle=4+pick(7),isolated=1+pick(5);
  const core=4+pick(4);
  return [
    encodeEdges(a+b+tail,group,choose3(a)+choose3(b),pick),
    encodeEdges(rim+1,wheel,rim,pick),
    encodeEdges(left+right,bipartite,0,pick),
    encodeEdges(cycle+isolated,ringEdges(0,cycle),0,pick),
    encodeEdges(core,[...cliqueEdges(0,core)],choose3(core),pick),
  ];
}
function paint(cells, row, col, height, width, val=1) {
  for(let i=row;i<row+height;i++)for(let j=col;j<col+width;j++)cells[i][j]=val;
}
function perimeterCases(pick) {
  const h=2+pick(4),w=2+pick(4),h2=1+pick(4),w2=1+pick(4);
  const twins=grid(Math.max(h,h2)+2,w+w2+3);
  paint(twins,1,1,h,w);paint(twins,1,w+2,h2,w2);
  const rh=4+pick(6),rw=4+pick(6),holeH=1+pick(rh-2),holeW=1+pick(rw-2);
  const ring=grid(rh,rw,1);
  paint(ring,1+pick(rh-holeH-1),1+pick(rw-holeW-1),holeH,holeW,0);
  const lh=2+pick(10),lw=2+pick(10);
  const elbow=grid(lh+1,lw+1);
  paint(elbow,0,0,lh,1);paint(elbow,0,0,1,lw);
  const ocean=grid(1+pick(15),1+pick(15));
  const denseH=1+pick(10),denseW=1+pick(10),dense=grid(denseH,denseW,1);
  return [
    encodeGrid(twins,2*(h+w+h2+w2),pick),
    encodeGrid(ring,2*(rh+rw+holeH+holeW),pick),
    encodeGrid(elbow,2*(lh+lw),pick),
    encodeGrid(ocean,0,pick),
    encodeGrid(dense,2*(denseH+denseW),pick),
  ];
}

function spreadCases(pick) {
  const h=3+pick(7),w=3+pick(7),sr=pick(h),sc=pick(w);
  const open=grid(h,w,1), sources=[[0,0],[h-1,w-1],[sr,sc]];
  sources.forEach(([r,c])=>open[r][c]=2);
  const openTime=Math.max(...open.flatMap((row,r)=>row.map((_,c)=>
    Math.min(...sources.map(([ar,ac])=>Math.abs(ar-r)+Math.abs(ac-c)))
  )));
  const rows=2+pick(6),cols=3+pick(9),snake=grid(2*rows-1,cols),path=[];
  for(let row=0;row<rows;row++){
    const order=list(cols);
    if(row%2)order.reverse();
    order.forEach(col=>path.push([2*row,col]));
    if(row<rows-1)path.push([2*row+1,order.at(-1)]);
  }
  path.forEach(([r,c])=>snake[r][c]=1);
  const gap=1+pick(path.length-2),s2=path[gap];
  snake[0][0]=2;snake[s2[0]][s2[1]]=2;
  const snakeTime=Math.max(Math.floor(gap/2),path.length-1-gap);
  const bh=2+pick(8),bw=3+pick(8),wall=1+pick(bw-2),blocked=grid(bh,bw,1);
  paint(blocked,0,wall,bh,1,0);blocked[pick(bh)][pick(wall)]=2;
  const noTarget=grid(1+pick(7),1+pick(7));
  for(const row of noTarget)for(let i=0;i<row.length;i++)row[i]=pick(3)===0?2:0;
  const top=3+pick(7),bottom=3+pick(7),lane=grid(3,Math.max(top,bottom));
  lane[0].fill(1,0,top);lane[2].fill(1,0,bottom);
  const x=pick(top),y=pick(bottom);
  lane[0][x]=2;lane[2][y]=2;
  return [
    encodeGrid(open,openTime,pick),
    encodeGrid(snake,snakeTime,pick),
    encodeGrid(blocked,-1,pick),
    encodeGrid(noTarget,0,pick),
    encodeGrid(lane,Math.max(x,top-1-x,y,bottom-1-y),pick),
  ];
}

function bridgeCases(pick) {
  const a=3+pick(6),b=3+pick(6),tail=2+pick(8);
  const rings=[...ringEdges(0,a),...ringEdges(a,b),[0,a],
    ...list(tail).map(i=>[i===0?a:a+b+i-1,a+b+i])];
  const c=3+pick(7),d=3+pick(7);
  const twin=[...ringEdges(0,c),...ringEdges(c,d),[0,c],[1,c+1]];
  const treeSize=5+pick(18),tree=list(treeSize-1).map(i=>[i+1,pick(i+1)]);
  const isolated=3+pick(13);
  const ring=3+pick(14),small=3+pick(9);
  const mix=[...ringEdges(0,ring),...list(small-1).map(i=>[ring+i,ring+i+1])];
  return [
    encodeEdges(a+b+tail,rings,tail+1,pick),
    encodeEdges(c+d,twin,0,pick),
    encodeEdges(treeSize,tree,treeSize-1,pick),
    encodeEdges(isolated,[],0,pick),
    encodeEdges(ring+small+1,mix,small-1,pick),
  ];
}
function encodeComponents(sizes, arcs, pick) {
  const starts=[];
  let v=0;
  for(const size of sizes){starts.push(v);v+=size;}
  const edges=sizes.flatMap((size,i)=>size===2?
    [[starts[i],starts[i]+1],[starts[i]+1,starts[i]]]:ringEdges(starts[i],size));
  const incoming=new Set();
  for(const [i,j] of arcs){
    // Inter-group arcs always go forwards; additional arcs cannot merge groups.
    edges.push([starts[i]+pick(sizes[i]),starts[j]+pick(sizes[j])]);
    incoming.add(j);
  }
  return encodeEdges(v,edges,sizes.length-incoming.size,pick,true);
}
function broadcastCases(pick) {
  const count=4+pick(4),sizes=list(count).map(()=>1+pick(4)),dag=[];
  for(let i=0;i<count;i++)for(let j=i+1;j<count;j++)if(pick(5)<2)dag.push([i,j]);
  if(!dag.length)dag.push([0,count-1]);
  const chainN=4+pick(6),chain=list(chainN-1).map(i=>[i,i+1]);
  const noArcs=list(2+pick(5)).map(()=>1+pick(4));
  const convergence=[2+pick(4),2+pick(4),1+pick(4),1+pick(4),1+pick(3)];
  return [
    encodeComponents(sizes,dag,pick),
    encodeComponents([3+pick(18)],[],pick),
    encodeComponents(list(chainN).map(()=>1),chain,pick),
    encodeComponents(noArcs,[],pick),
    encodeComponents(convergence,[[0,2],[1,2],[2,3]],pick),
  ];
}

const families = [
  {
    title:'Count Undirected Triangles',topic:'Graphs',level:'Easy',
    task:'Print the number of unordered triples of distinct vertices with all three edges present. Count a triangle once regardless of the starting vertex or orientation.',
    format:edgesFormat(false),
    hint:'Create an adjacency lookup and enumerate a < b < c. Count the triple only if all three pairwise edges exist.',
    fixture:triangleCases,
  },
  {
    title:'Measure Total Land Perimeter',topic:'Grids',level:'Easy',
    task:'Print the total length of exposed land edges. Each land cell contributes one unit for each side next to water or outside the grid. Include edges around interior water holes and include every land component.',
    format:gridFormat('Values: 0 = water, 1 = land.'),
    hint:'Check the four neighbors of each land cell and count edges that touch a water cell or leave the grid.',
    fixture:perimeterCases,
  },
  {
    title:'Time a Simultaneous Grid Spread',topic:'Grids',level:'Medium',
    task:'Active cells begin spreading simultaneously at minute 0. Each minute they activate every waiting cell sharing an edge; those cells spread from the next minute onward. Walls never activate. Print the number of minutes to activate all waiting cells, 0 when there are none, or −1 if any waiting cell can never activate.',
    format:gridFormat('Values: 0 = wall, 1 = waiting, 2 = initially active.'),
    hint:'Start one queue with all initially active cells. Expansion by one breadth-first layer corresponds to one minute.',
    fixture:spreadCases,
  },
  {
    title:'Count Critical Undirected Edges',topic:'Graphs',level:'Medium',
    task:'Print how many edges are bridges. An edge is a bridge if deleting just that edge increases the number of connected components. The graph may initially be disconnected.',
    format:edgesFormat(false),
    hint:'For these small inputs, remove each edge in turn and test whether its endpoints remain reachable. A linear-time alternative tracks low discovery times in DFS.',
    fixture:bridgeCases,
  },
  {
    title:'Minimum Directed Broadcast Seeds',topic:'Graphs',level:'Hard',
    task:'Choose starting vertices in a directed graph. A message spreads through any number of outgoing edges, and each seed reaches itself. Print the minimum number of seeds needed so every vertex is reached.',
    format:edgesFormat(true),
    hint:'Collapse each strongly connected component into a single node. Which components in the resulting directed acyclic graph cannot receive a broadcast from another component?',
    fixture:broadcastCases,
  },
];

export const graphPractice=families.flatMap(({fixture,...pattern},family)=>
  list(50).map(idx=>({
    id:3250+family*50+idx,
    ...pattern,
    title:`${pattern.title} · Drill ${idx+1}`,
    cases:fixture(rng((family+1)*100000+7919*(idx+1))),
  }))
);
