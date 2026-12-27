export const roles=['Software Developer','Full Stack Developer','Frontend Developer','Software QA Engineer','Data / ML','IT Support']
export const skills=['Algorithms · OOP · Problem solving','React · APIs · Databases','JavaScript · UI · Accessibility','Testing · APIs · Test design','Python · SQL · ML fundamentals','Networking · OS · Troubleshooting']
export const concepts=[
'FIFO queue|removes the oldest item first;Binary search|halves a sorted search interval;Hash map|associates unique keys with values;Encapsulation|hides internal state behind methods;Stack|removes the newest item first;BFS|explores a graph level by level;Memoization|caches subproblem results;Merge sort|combines sorted halves;Polymorphism|allows different implementations of one interface;Heap|keeps an extremum at its root',
'GET|retrieves an HTTP resource;POST|normally submits a new item to a collection;401|signals missing authentication;404|signals a missing resource;React state|stores changing component data;Foreign key|enforces a reference to another table;Transaction|commits related operations atomically;CORS|controls browser cross-origin response access;WebSocket|supports persistent bidirectional messages;Index|speeds up database lookups at a write cost',
'Alt text|describes an image to screen readers;Flexbox|aligns items along a primary axis;Grid|defines rows and columns together;Promise|represents a future result;const|prevents rebinding a variable;Media query|applies CSS based on viewport conditions;Event delegation|handles child events on an ancestor;Label|gives a form field an accessible name;Debounce|waits for a quiet period before running;Semantic HTML|expresses document meaning through native elements',
'Regression test|checks existing behavior after changes;Unit test|checks an isolated component;Integration test|checks communication between modules;Boundary analysis|selects inputs near limits;Smoke test|checks basic build viability;Load test|checks expected traffic volume;Stress test|pushes beyond capacity;Mock|simulates a dependency;Negative test|checks invalid input handling;Exploratory test|adapts test design during execution',
'Precision|measures correct positives among predicted positives;Recall|measures detected positives among actual positives;Median|selects the middle sorted value for odd samples;Mean|divides the sum by the count;JOIN|combines related SQL tables;GROUP BY|forms groups for aggregation;Overfitting|fits training noise and generalizes poorly;Regression|predicts a continuous value;Clustering|groups unlabeled samples;Tuple|provides an immutable Python sequence',
'DNS|resolves domain names;DHCP|assigns network settings automatically;Ping|tests reachability with ICMP echo;Router|forwards packets between networks;Firewall|filters traffic using rules;RAM|stores volatile working data;Backup|provides a recovery copy;Task manager|shows running processes;HTTPS|protects HTTP traffic using TLS;Traceroute|identifies intermediate network hops'
].map(s=>s.split(';').map(x=>x.split('|')))
const sum=a=>a.reduce((x,y)=>x+y,0), sorted=a=>[...a].sort((x,y)=>x-y)
const drills=[
['Arrays','Threshold count','Count values greater than K.',(a,k)=>a.filter(x=>x>k).length,'Scan and increment only above K.'],
['Hash maps','Frequency count','Count occurrences of K.',(a,k)=>a.filter(x=>x===k).length,'Build a frequency table and look up K.'],
['Search','First hit','First zero-based index of K or -1.',(a,k)=>a.indexOf(k),'Stop on the first match.'],
['Stacks','Surviving stack','Push each value except K. K pops once if possible. Return final size.',(a,k)=>a.reduce((n,x)=>x===k?Math.max(0,n-1):n+1,0),'Track depth and never go below zero.'],
['DP','Best adjusted sum','Subtract K from each value. Return maximum contiguous sum, allowing empty.',(a,k)=>{let best=0,v=0;for(let x of a)best=Math.max(best,v=Math.max(0,v+x-k));return best},'Keep the best sum ending here, resetting at zero.'],
['Intervals','Covered points','Each x covers integers x through x+K inclusive. Count distinct covered integers.',(a,k)=>new Set(a.flatMap(x=>Array.from({length:k+1},(_,i)=>x+i))).size,'Sort intervals and merge overlaps before summing lengths.'],
['APIs','Success count','Count HTTP codes from 200 through 200+K inclusive.',(a,k)=>a.filter(x=>x>=200&&x<=200+k).length,'Check both inclusive bounds.'],
['Data','Mean of valid values','Floor the average of values at least K. Return 0 if none.',(a,k)=>{let b=a.filter(x=>x>=k);return b.length?Math.floor(sum(b)/b.length):0},'Divide the filtered total by the valid count.'],
['Networking','Open port filter','Count distinct ports from 1 through K.',(a,k)=>new Set(a.filter(x=>x>0&&x<=k)).size,'Filter invalid ports before inserting into a set.'],
['Binary search','Insertion index','After sorting, return the first index with value at least K, or N.',(a,k)=>a.filter(x=>x<k).length,'Use lower bound or count strictly smaller elements.'],
['Sliding window','Shortest window','Minimum nonempty contiguous length with sum at least K, or 0.',(a,k)=>{let n=Infinity;for(let i=0;i<a.length;i++)for(let j=i+1;j<=a.length;j++)if(sum(a.slice(i,j))>=k)n=Math.min(n,j-i);return n===Infinity?0:n},'Expand right then shrink left while the sum qualifies.'],
['Prefix sums','Prefix multiples','Count nonempty prefixes whose sum is divisible by K.',(a,k)=>a.filter((_,i)=>sum(a.slice(0,i+1))%k===0).length,'Track the running remainder.'],
['Two pointers','Two sum','Return 1 if distinct indices sum to K, else 0.',(a,k)=>+a.some((x,i)=>a.slice(i+1).includes(k-x)),'Sort and move inward from opposite ends.'],
['Sorting','Nearest value','Return the value closest to K, preferring smaller on ties.',(a,k)=>sorted(a).sort((x,y)=>Math.abs(x-k)-Math.abs(y-k))[0],'Compare absolute distances and break ties by value.'],
['Mathematics','Remainder sum','Sum the individual remainders modulo K.',(a,k)=>sum(a.map(x=>x%k)),'Reduce each term before summing.'],
['Bit manipulation','Mask overlap','Count values sharing any set bit with K.',(a,k)=>a.filter(x=>x&k).length,'Test whether bitwise AND is nonzero.'],
['Matrices','Diagonal score','Treat values as a square matrix in row order. Count main diagonal values above K.',(a,k)=>a.filter((x,i)=>i%(Math.sqrt(a.length)+1)===0&&x>k).length,'Step by the side length plus one.'],
['Dynamic programming','Skip neighbors','Maximize sum of nonadjacent chosen values after charging K per chosen item. Empty allowed.',(a,k)=>{let p=0,q=0;for(let x of a)[p,q]=[q,Math.max(q,p+x-k)];return q},'Compare skipping against taking with the best total two steps back.'],
['Strings','Palindrome','Concatenate decimal values without spaces. Return 1 if the first K digits form a palindrome, else 0. Use all if shorter.',(a,k)=>{let s=a.join('').slice(0,k);return +(s===[...s].reverse().join(''))},'Compare mirrored characters after truncation.'],
['Arrays','Rotate array','Rotate right by K and return the first value.',(a,k)=>a[(a.length-k%a.length)%a.length],'Map index zero back using K modulo N.']
]
export const bank=Array.from({length:1000},(_,id)=>{
let i=id%20,k=1+Math.floor(id/20),[topic,name,task,fn,hint]=drills[i],base=i===6?200:0
let cases=[[k],[0,0,0,0],[k,k,1,k+1],[0,k,2,k-1,1,5,k+2,k,9],Array.from({length:16},(_,j)=>(id*17+j*j+3*j)%61)].map(a=>{
a=a.map(x=>x+base)
return [a.length+'\n'+a.join(' '),String(fn(a,k))]
})
return {id,topic,title:name+' · K = '+k,task,hint,cases,level:['Easy','Medium','Hard'].at([4,5,10,17].includes(i)?2:[3,9,11,12,13,16,18,19].includes(i)?1:0)}
})

const standard=[
 ['Unique values','Arrays','Count distinct values.',a=>new Set(a).size,'Insert each number into a set and report its size.'],
 ['Longest unique substring','Strings','Concatenate decimal values. Find the longest substring length without repeated digits.',a=>{
 let left=0,best=0,last=new Map()
 ;[...a.join('')].forEach((c,i)=>{left=Math.max(left,(last.get(c)??-1)+1);last.set(c,i);best=Math.max(best,i-left+1)})
 return best
 },'Slide the left boundary past the previous occurrence of each repeated digit.'],
 ['Balanced brackets','Stacks','Map even numbers to ( and odd numbers to ). Print 1 if balanced, otherwise 0.',a=>{
 let open=0
 for(const x of a){open+=x%2?-1:1;if(open<0)return 0}
 return Number(open===0)
 },'Never allow negative depth. Final depth must equal zero.'],
 ['Maximum subarray','DP','Subtract 5 from every value. Find the largest nonempty contiguous sum.',a=>{
 let best=-Infinity,v=0
 for(const x of a){v=Math.max(v,0)+x-5;best=Math.max(best,v)}
 return best
 },'Restart when the previous sum is negative. Preserve the best negative value.'],
 ['Anagram','Strings','Compare the first and last floor(N/2) values as multisets. Print 1 if equal, otherwise 0.',a=>{
 let m=Math.floor(a.length/2)
 return Number(sorted(a.slice(0,m)).join()===sorted(a.slice(a.length-m)).join())
 },'Compare frequency counts of the two halves.'],
 ['Merge intervals','Intervals','Pair consecutive values as inclusive endpoints, smaller first. Ignore an unpaired value. Count intervals after merging overlaps.',a=>{
 let pairs=[]
 for(let j=1;j<a.length;j+=2)pairs.push(sorted(a.slice(j-1,j+1)))
 let end=-1,count=0
 for(const [l,r] of pairs.sort((a,b)=>a[0]-b[0])){if(l>end)count++;end=Math.max(end,r)}
 return count
 },'Sort by start, tracking the greatest endpoint reached.'],
 ['Missing number','Arrays','Find the smallest positive integer absent from the array.',a=>{let x=1;while(a.includes(x))x++;return x},'Mark present numbers from 1 through N, then find the first gap.'],
 ['Binary search','Search','Sort ascending and find the first index of 5 (zero based), or -1.',a=>sorted(a).indexOf(5),'Search the left half on equality and verify the final value.']
]
for(const [title,topic,task,solve,hint] of standard){
 const cases=[[5],[1,2,2,1],[6,5,4,5,8,9],[0,0,1,1],[2,3,7,8,5,5,4,9]].map(a=>[a.length+'\n'+a.join(' '),String(solve(a))])
 bank.push({id:bank.length,title,topic,task,hint,cases,level:'Medium'})
}
