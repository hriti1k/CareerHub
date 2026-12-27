// CareerHub assessment fixtures are original. These generators vary actual
// inputs, not just labels, and build each solution from its displayed data.
const sum = xs => xs.reduce((a, b) => a + b, 0)
const distinct = xs => [...new Set(xs)]
const show = xs => '[' + xs.join(', ') + ']'
const sorted = xs => [...xs].sort((a, b) => a - b)
const product = xs => xs.reduce((a,b) => a*b, 1)
const reverse = xs => [...xs].reverse()
const nth = (n, f) => Array.from({length:n}, (_, i) => f(i))
const no = 'Not found'
const numeric = (question, correct, explanation, traps=[]) => ({
  question, correct, explanation, traps: [...traps, correct + 1, correct - 1, correct + 2, correct - 2]
})
const other = (question, correct, explanation, traps) => ({question,correct,explanation,traps})
const fixture = (level, slot) => {
  // A unique anchor separates numeric fixtures even where periodic patterns repeat.
  const b = 2 + level, offset = slot % 7
  const a = [b, 2 + offset, b + 3, -3 - offset, 2 + offset, b + 1]
  const u = [b, b+2, b+7, b+8, b+11, b+15]
  return {b, a, u, level, k: 2+level%3, w: 2+(level+slot)%5, offset}
}

const basics = [
 ['Array indexing',({a,level})=>{const i=level%a.length;return numeric(
   `An array is ${show(a)}. What is the value at zero-based index ${i}?`,a[i],
   `Start at index 0 and move ${i} position(s). The selected value is ${a[i]}.`,
   [a[(i+1)%6],a[(i+5)%6],a[(i+2)%6]])}],
 ['Linear scan',({a,b})=>{const t=a[1], index=a.indexOf(t);return numeric(
   `Scan ${show(a)} from left to right until you find ${t}. How many elements are inspected, including the match?`,index+1,
   `Stop at the first occurrence at zero-based index ${index}. That means inspecting ${index+1} element(s).`,[4,5,6])}],
 ['Frequency counting',({a,level})=>{const t=a[1], xs=[...a,...nth(level%3,()=>t)], n=xs.filter(x=>x===t).length;return numeric(
   `In ${show(xs)}, what frequency should a map store for key ${t}?`,n,
   `Increment the key once for each match. The matching indices (starting at 0) are ${show(xs.flatMap((x,i)=>x===t?[i]:[]))}.`) }],
 ['Array traversal',({a,level})=>{const lo=level%3, hi=lo+2, picked=a.slice(lo,hi+1);return numeric(
   `In ${show(a)}, what is the sum from index ${lo} through ${hi} inclusive, using zero-based indices?`,sum(picked),
   `Include both endpoints: ${picked.join(' + ')} = ${sum(picked)}.`,
   [sum(picked.slice(1)),sum(picked.slice(0,-1)),sum(a)])}],
 ['Min and max',({a,b})=>{const max=Math.max(...a),min=Math.min(...a);return numeric(
   `What is the range (maximum minus minimum) of ${show(a)}?`,max-min,
   `The maximum is ${max} and the minimum is ${min}. Subtracting the negative minimum gives ${max-min}.`,
   [max+min,b,max])}],
 ['Deduplication',({a,b})=>{const xs=[...a,a[0],b+6], d=distinct(xs);return other(
   `Remove duplicates from ${show(xs)}, keeping the first occurrence of each value. What is the result?`,show(d),
   'Walk from left to right and append a value only the first time it is seen.',
   [show(sorted(d)),show(reverse(d)),show(xs.filter((x,i)=>xs.lastIndexOf(x)===i))])}],
 ['String scanning',({level,k})=>{const letter='abcdefghijk'[level%11], s=`${'r'.repeat(level)}${letter}${'z'.repeat(k)}`;return numeric(
   `The string consists of ${level} copies of 'r', then '${letter}', then ${k} copies of 'z'. What is the zero-based index of the first '${letter}'?`,s.indexOf(letter),
   `The ${level} preceding characters occupy indices 0 through ${level-1}, so '${letter}' is at index ${level}.`,[s.length,k])}],
 ['String run lengths',({level,k})=>{const s='A'.repeat(k)+'B'.repeat(level+4)+'A';const n=level+4;return numeric(
   `A string has ${k} copies of A, then ${n} copies of B, then one A. What is its longest run of adjacent equal characters?`,n,
   `The B run has length ${n}. The two A runs are separated by B, so they cannot be combined.`,[k+1,s.length,k])}],
 ['Even-value filter',({a,b})=>{const xs=[...a,b*2], d=xs.filter(x=>x%2===0);return numeric(
   `What sum does a loop compute if it adds only the even values from ${show(xs)}?`,sum(d),
   `Even values are divisible by two, including negative ones. Add ${show(d)} to obtain ${sum(d)}.`,[sum(xs),sum(xs.filter(x=>x%2)),d.length])}],
 ['Operation count',({level,k})=>numeric(
   `An outer loop runs ${level+1} times. Each time, an inner loop runs exactly ${k+1} times and writes once. How many writes occur?`,
   (level+1)*(k+1),`Each outer iteration contributes ${k+1} writes, so multiply ${level+1} by ${k+1}.`,[level+k+2,level*(k+1),(level+1)*k])],
]
const structures = [
 ['Stacks',({b,k})=>numeric(`Push ${b}, ${b+2}, ${b+k+2} onto an empty stack in that order, pop once, and read the top. What value is on top?`,b+2,
   `The pop removes ${b+k+2}, the most recently pushed item; ${b+2} remains on top.`,[b,b+k+2,b+1])],
 ['Queues',({b,k})=>numeric(`Enqueue ${b}, ${b+k}, ${b+8} in that order, dequeue once, then read the front. What value is at the front?`,b+k,
   `FIFO removes ${b}, the oldest item. The next oldest is ${b+k}.`,[b,b+8,b+k-1])],
 ['Double-ended queues',({b,k})=>{const d=[b,b+6];d.unshift(b+k);d.push(b+8);d.pop();return other(
   `Starting with deque ${show([b,b+6])} (front on the left), add ${b+k} to front, add ${b+8} to back, then remove back. What remains?`,show(d),
   'Adding at front shifts the old elements right. Removing back only undoes the addition at the back.',
   [show(reverse(d)),show([b,b+6,b+k]),show([b,b+6,b+8])])}],
 ['Linked lists',({b,k})=>other(
   `A singly linked list starts ${b} → ${b+1} → ${b+k+3} → null. Keep the head and remove its immediate successor. What is the list?`,
   `${b} → ${b+k+3} → null`,`Set head.next to the removed node’s next, which is the node storing ${b+k+3}.`,
   [`${b+1} → ${b+k+3} → null`,`${b} → ${b+1} → null`,`${b} → null`])],
 ['Linked list reversal',({b,k})=>{const xs=[b,b+k,b+k+7,b+1];return other(
   `Reverse the links of the singly linked list ${xs.join(' → ')}. How do the values read from its new head?`,
   reverse(xs).join(' → '),'The old tail becomes the head and traversing the flipped links visits the original nodes in reverse order.',
   [xs.join(' → '),[xs[1],xs[0],xs[3],xs[2]].join(' → '),[xs[3],xs[0],xs[1],xs[2]].join(' → ')])}],
 ['Circular buffers',({b,k})=>{const cap=b+5, start=cap-2, steps=k+1;return numeric(
   `A ring buffer has capacity ${cap} and uses zero-based indices. A pointer at index ${start} advances ${steps} positions. What is its new index?`,(start+steps)%cap,
   `Wrap using (${start} + ${steps}) mod ${cap}; the remainder is ${(start+steps)%cap}.`,[start+steps,(start+steps-1)%cap,(start+steps+1)%cap])}],
 ['Set operations',({b,k})=>{const l=[b,b+k,b+9],r=[b+k,b+10,b+11];return numeric(
   `What is the number of distinct elements in the union of sets ${show(l)} and ${show(r)}?`,distinct([...l,...r]).length,
   `Count all six listed entries, but count the shared key ${b+k} just once: 6 − 1 = 5.`,[6,3,1])}],
 ['Hash buckets',({b,k})=>{const n=k+3, xs=[b,b+n,b+n+1];return other(
   `A table places a key into bucket key mod ${n}. Among keys ${show(xs)}, which pair collides before collision handling?`,
   `${xs[0]} and ${xs[1]}`,`${xs[1]} differs from ${xs[0]} by exactly the bucket count; their remainders match. The third key has a different remainder.`,
   [`${xs[1]} and ${xs[2]}`,`${xs[0]} and ${xs[2]}`,'No pair'])}],
 ['Delimiter matching',({level,k})=>{const n=level+2, unclosed=n-k;return numeric(
   `A stack validator processes ${n} opening parentheses followed by ${k} closing parentheses. How many openings remain unmatched?`,unclosed,
   `Every closing parenthesis matches one earlier opening, so ${n} − ${k} = ${unclosed} remain.`,[n,k,n+k])}],
 ['Stack expression evaluation',({b,k})=>numeric(
   `Evaluate the postfix expression ${b} ${k} + 2 ×. What value remains on the stack?`,(b+k)*2,
   `The plus combines ${b} and ${k} first. Then multiply that sum by 2.`,[b+k*2,b*k+2,b+k+2])],
]
const sorting = [
 ['Binary search',({u,level})=>{const n=level%6,t=u[n];let lo=0,hi=u.length-1;const trail=[];while(lo<=hi){let m=Math.floor((lo+hi)/2);trail.push(m);if(u[m]===t)break;if(u[m]<t)lo=m+1;else hi=m-1}return numeric(
   `Binary search targets ${t} in sorted ${show(u)}. Use inclusive bounds and round the midpoint down. How many midpoint checks occur?`,trail.length,
   `The visited zero-based midpoint indices are ${show(trail)}. Stop when the target is matched.`,[trail.length+2,6])}],
 ['Search insertion point',({u,b})=>numeric(
   `The ascending array is ${show(u)}. What zero-based index should contain ${b+6} after insertion in sorted order?`,2,
   `${u[1]} is less than the new value and ${u[2]} is greater, so put it at index 2.`,[1,3,4])],
 ['Selection sort',({a})=>{const j=a.indexOf(Math.min(...a)), c=[...a];[c[0],c[j]]=[c[j],c[0]];return other(
   `An ascending selection sort begins with ${show(a)}. What is the array after the first pass, which swaps the minimum into index 0?`,show(c),
   `The minimum is ${a[j]} at index ${j}. Swap it with the first element; leave all other indices alone.`,
   [show(sorted(a)),show([a[j],...a.filter((_,i)=>i!==j)]),show([a[1],a[0],...a.slice(2)])])}],
 ['Bubble sort',({b,k})=>{const a=[b+6,b+1,b+9,b,b+k+1],c=[...a];for(let i=0;i<c.length-1;i++)if(c[i]>c[i+1])[c[i],c[i+1]]=[c[i+1],c[i]];return other(
   `Run one left-to-right pass of ascending bubble sort on ${show(a)}, swapping each adjacent out-of-order pair. What is the array?`,show(c),
   `The largest value, ${b+9}, moves to the last index. A single pass need not sort the remaining prefix.`,
   [show(sorted(a)),show([...a.slice(0,2),...a.slice(3),a[2]]),show(reverse(c))])}],
 ['Insertion sort',({b,k})=>{const a=[b,b+k+2,b+9,b+k];return other(
   `Insert the last value of ${show(a)} into its already-sorted three-value prefix, as insertion sort would. What is the new order?`,show(sorted(a)),
   `Shift ${b+9} and ${b+k+2} right. The inserted value ${b+k} belongs just after ${b}.`,
   [show(a),show([b+k,b,b+k+2,b+9]),show([b,b+k+2,b+k,b+9])])}],
 ['Merge sort',({b,k})=>{const l=[b,b+4,b+9],r=[b+1,b+k+4,b+10];return other(
   `Merge the ascending arrays ${show(l)} and ${show(r)}. What are the first four output values?`,show(sorted([...l,...r]).slice(0,4)),
   'Compare only the front unmerged items, taking the smaller one each time. After taking the first value from each side, take the next value from the left.',
   [show([...l,...r].slice(0,4)),show([l[0],r[0],r[1],l[1]]),show([r[0],l[0],l[1],r[1]])])}],
 ['Stable sorting',({b,k})=>{const records=[`A:${b+k}`,`B:${b}`,`C:${b+k}`,`D:${b}`];return other(
   `Stably sort records ${show(records)} by numeric key ascending. In what order do their labels appear?`,'B, D, A, C',
   `The smaller key ${b} comes first. A stable sort preserves B before D and A before C among equal keys.`,
   ['D, B, A, C','B, D, C, A','A, C, B, D'])}],
 ['Counting sort',({b,k})=>{let xs=[b,b+k,b+k,b+1,b,b+k,b+2],n=xs.filter(x=>x===b+k).length;return numeric(
   `Counting sort tallies the array ${show(xs)}. What count is stored for value ${b+k}?`,n,
   `The count represents occurrences, not positions or values. The key ${b+k} is encountered ${n} times.`,[1,2,7])}],
 ['Pair counting',({b,k})=>{const n=b+k;return numeric(
   `A brute-force search examines each unordered pair of distinct indices exactly once in an array of length ${n}. How many pairs does it examine?`,n*(n-1)/2,
   `Choose two indices: ${n} × ${n-1} ordered choices, divided by two because order does not matter.`,[n*n,n*(n-1),n*(n+1)/2])}],
 ['Sorted lookup',({b,k})=>{const xs=[b,b+2,b+k+5,b+14];return other(
   `Find ${b+k+4} by exact match in the sorted array ${show(xs)}. What is the result?`,no,
   `${b+k+4} lies between ${b+2} and ${b+k+5}, but no element equals it. An insertion point is not an exact match.`,['Index 1','Index 2','Index 3'])}],
]
const patterns = [
 ['Prefix sums',({a,level})=>{const lo=1+level%2,hi=lo+2;const p=[0];for(const x of a)p.push(p.at(-1)+x);return numeric(
   `An array has prefix sums P = ${show(p)} where P[i] sums the first i elements. What is the sum of the zero-based half-open range [${lo}, ${hi})?`,
   p[hi]-p[lo],`Subtract the first ${lo} elements from the first ${hi}: P[${hi}] − P[${lo}] = ${p[hi]} − ${p[lo]}.`,
   [p[hi],p[hi+1]-p[lo],p[hi]-p[lo+1]])}],
 ['Sliding windows',({a,k})=>{const totals=nth(a.length-k+1,i=>sum(a.slice(i,i+k))), v=Math.max(...totals);return numeric(
   `What is the maximum sum of a contiguous window of exactly ${k} elements in ${show(a)}?`,v,
   `The window sums, in start order, are ${show(totals)}. A sliding window can update each sum by removing the old left value and adding the new right value.`,
   [Math.min(...totals),sum(sorted(a).slice(-k)),totals[0]])}],
 ['Two pointers',({u,b})=>{const target=u[1]+u[5];return other(
   `In ascending ${show(u)}, which pair of distinct values sums to ${target}?`,`${u[1]} + ${u[5]}`,
   `${u[0]} plus the largest value is too small, so move the left pointer to ${u[1]}. Its sum with ${u[5]} matches.`,
   [`${b} + ${u[5]}`,`${u[2]} + ${u[4]}`,`${u[2]} + ${u[5]}`])}],
 ['Lower bound',({u,b})=>{const xs=[...u.slice(0,2),u[2],u[2],u[2],...u.slice(3)];return numeric(
   `Find the lower bound of ${b+7} in ${show(xs)}: the first zero-based index whose value is at least the target. Which index is it?`,2,
   `The two elements before index 2 are smaller; index 2 is the first occurrence, even though duplicates follow.`,[1,3,5])}],
 ['Upper bound',({u,b})=>{const xs=[...u.slice(0,3),u[2],u[2],...u.slice(3)];return numeric(
   `Find the upper bound of ${b+7} in ${show(xs)}: the first zero-based index whose value is strictly greater than the target. Which index is it?`,5,
   `All copies of ${b+7} are skipped. The first larger number is ${u[3]}, at index 5.`,[2,4,6])}],
 ['Stock scans',({b,k})=>{const xs=[b+15,b+4,b+4+k,b+12,b+2,b+3];return numeric(
   `Daily prices are ${show(xs)}. Buy once, then sell on a later day. What is the maximum positive profit?`,8,
   `The best sale is ${b+12} after buying at ${b+4}. The day's running minimum must come from an earlier day; you cannot buy at ${b+2} and sell at the earlier price.`,
   [Math.max(...xs)-Math.min(...xs),k,1])}],
 ['Subarray sums',({b,k})=>{const a=[-b,b+2,-1,k+3,-b-12,b-1];let best=-Infinity, ending=0;for(const x of a){ending=Math.max(x,ending+x);best=Math.max(best,ending)}return numeric(
   `What is the maximum sum of a nonempty contiguous subarray of ${show(a)}?`,best,
   `Start after the initial negative value and take ${show(a.slice(1,4))}. Extending past the next large negative lowers the sum, and no other run exceeds ${best}.`,
   [sum(a),Math.max(...a),sum(a.filter(x=>x>0))])}],
 ['Interval scheduling',({b})=>{const xs=[[b,b+5],[b+1,b+3],[b+3,b+6],[b+5,b+9],[b+6,b+7]];return numeric(
   `How many pairwise non-overlapping intervals can you choose from ${xs.map(([s,e])=>`[${s}, ${e})`).join(', ')}? Touching endpoints are allowed.`,3,
   `Take the earliest finishing interval [${b+1}, ${b+3}), then [${b+3}, ${b+6}), then [${b+6}, ${b+7}). Earliest finish leaves the most room for later intervals.`,[1,2,4])}],
 ['Monotonic stacks',({b,k})=>{const xs=[b+k,b+1,b+k-1,b+k+5,b+k+4];return numeric(
   `In ${show(xs)}, what is the zero-based index of the first strictly greater element to the right of index 0?`,3,
   `Indices 1 and 2 hold smaller values. Index 3 holds ${xs[3]}, so it resolves index 0 before index 4 is reached.`,[1,2,4])}],
 ['Range updates',({b,k})=>{const start=1,end=3;return other(
   `A difference array D starts ${show([b,0,0,0,0])}. To add ${k} to indices ${start} through ${end} inclusive of the underlying array, what entries should change?`,
   `D[1] += ${k}; D[4] -= ${k}`,
   'Start the added value at the left endpoint by adding there. Cancel it at the next index after the right endpoint so later prefix sums are unchanged.',
   [`D[1] += ${k}; D[3] -= ${k}`,`D[0] += ${k}; D[4] -= ${k}`,`D[1] -= ${k}; D[4] += ${k}`])}],
]
const trees = [
 ['Tree traversal',({b,k})=>{const l=b-1,r=b+k+2,c=b-2;return other(
   `A binary tree has root ${b}, left child ${l} with left child ${c}, and right child ${r}. All other children are absent. What is preorder?`,
   show([b,l,c,r]),'Preorder visits the root, then the entire left subtree, then the right subtree.',
   [show([c,l,b,r]),show([c,l,r,b]),show([b,l,r,c])])}],
 ['Tree traversal',({b,k})=>{const l=b+k,r=b+8,c=b+2;return other(
   `A binary tree with root ${b} has left child ${l}, right child ${r}; ${r} has left child ${c}. All other children are absent. What is postorder?`,
   show([l,c,r,b]),'Postorder visits the left subtree, then the right subtree, then the root.',
   [show([l,b,c,r]),show([b,l,r,c]),show([l,r,c,b])])}],
 ['Tree height',({b,k})=>{const n=b+k;return numeric(
   `A tree contains one chain of ${n} nodes starting at its root. Its other branches are shorter. If height equals the maximum number of edges from root to leaf, what is its height?`,
   n-1,`The longest chain has ${n} nodes. Consecutive nodes are connected by one edge, so it has ${n-1} edges.`,[n,n+1,k])}],
 ['Binary search trees',({b,k})=>{const xs=[b,b-k,b+k+3,b-1,b+k,k+b+6],t=b+k;return other(
   `Insert ${show(xs)} into an empty binary search tree, then search for ${t}. What values are visited in order?`,show([b,b+k+3,t]),
   `${t} is greater than the root ${b}, so go right; it is then smaller than ${b+k+3}, so go left and find it.`,
   [show([b,b-k,t]),show([b,b+k+3,b+k+6,t]),show([b,t])])}],
 ['Lowest common ancestor',({b,k})=>{const l=b-1,r=b+k,x=b+9,y=b+12;return numeric(
   `Root ${b} has children ${l} and ${r}. Node ${l} has children ${x} and ${y}. What is the lowest common ancestor of ${x} and ${y}?`,
   l,`The paths from the root to the target nodes share ${b} and ${l}, then split. The deepest shared node is ${l}.`,[b,r,x])}],
 ['Heap indexing',({b,k})=>{const idx=b+k;return numeric(
   `In a binary heap stored in a zero-based array, node ${idx} exists. What index contains its parent?`,
   Math.floor((idx-1)/2),`A parent's children are at 2p+1 and 2p+2, so the parent index is floor((${idx}−1)/2).`,[idx-1,idx*2+1,Math.ceil(idx/2)])}],
 ['Heap scheduling',({b,k})=>{const ts=[b+9,b+k,b+2,b+6];let r=sorted(ts);return other(
   `A min-priority queue receives tasks of priority ${show(ts)}. Lower numbers run first. What priorities are returned by two consecutive removals?`,show(r.slice(0,2)),
   'The root always holds a minimum. Remove the minimum, restore the heap, then remove the next smallest. Equal-priority tasks still contribute two removals.',
   [show(r.slice(-2)),show(ts.slice(0,2)),show([r[0],r.at(-1)])])}],
 ['Top-k selections',({b,k})=>{const a=[b+14,b+2,b+9,b,b+7,b+10], s=sorted(a);return numeric(
   `Keep the largest ${k} values from ${show(a)}. If a min-heap stores these values, what number is at its root once the scan finishes?`,s.at(-k),
   `The heap holds ${show(s.slice(-k))}. Its root is the smallest retained value, i.e. the ${k}th largest overall.`,[s.at(-1),s[0],s.at(-k-1)])}],
 ['Level-order traversal',({b,k})=>{const xs=[b,b+k,b+6,b+10,b+12];return other(
   `A tree has root ${b}; its left and right children are ${xs[1]} and ${xs[2]}. The left child has children ${xs[3]} and ${xs[4]}. No other nodes exist. What is level order, left to right?`,show(xs),
   'Breadth-first traversal visits all nodes at a depth before any nodes at the next depth.',
   [show([xs[0],xs[1],xs[3],xs[4],xs[2]]),show(reverse(xs)),show([xs[0],xs[2],xs[1],xs[4],xs[3]])])}],
 ['Tree diameter',({b,k})=>{const a=b+2,c=k+1;return numeric(
   `A tree consists of two chains branching in different directions from the same root. One chain has ${a} edges and the other ${c} edges. What is the diameter measured in edges?`,
   a+c,`The longest path runs from one chain's far end through their shared root to the other far end. Its length is ${a}+${c}.`,[a,c,a+c+1])}],
]
const graph = [
 ['Breadth-first search',({b})=>{const s=b,a=b+1,c=b+4,d=b+8,e=b+9;return other(
   `In a directed graph, edges are ${s}→${a}, ${s}→${c}, ${a}→${d}, ${c}→${e}. Run BFS from ${s}, enqueueing neighbors in ascending order. What is the visitation order?`,
   show([s,a,c,d,e]),'BFS uses a queue. It processes the start and its two neighbors before it reaches vertices two edges away.',
   [show([s,a,d,c,e]),show([s,c,a,e,d]),show([s,a,d,e,c])])}],
 ['Depth-first search',({b})=>{const s=b,a=b+1,c=b+3,d=b+7,e=b+8;return other(
   `In a directed graph, edges are ${s}→${a}, ${s}→${c}, ${a}→${e}, ${c}→${d}. Run recursive DFS from ${s}, choosing unvisited neighbors in ascending order. What is discovery order?`,
   show([s,a,e,c,d]),`DFS follows the path through ${a} to ${e} before it backtracks to explore ${c}.`,
   [show([s,a,c,e,d]),show([s,c,d,a,e]),show([s,a,c,d,e])])}],
 ['Connected components',({b})=>{const n=b+5;return numeric(
   `An undirected graph has ${n} vertices labeled from 0 to ${n-1}. The only edges are (0,1), (1,2), and (3,4). How many connected components are there, including isolated vertices?`,
   n-3,`Vertices 0, 1, 2 form one component; 3 and 4 form another. Each of the remaining ${n-5} vertices forms its own component.`,[n-2,n-1,n-5])}],
 ['Union-find',({b})=>numeric(
   `A disjoint-set structure starts with ${b+7} singleton sets. Execute union(0,1), union(2,3), union(1,3), then union(0,2). How many disjoint sets remain?`,
   b+4,'The first three unions each combine two different sets. The last union changes nothing because 0 and 2 are already connected.',[b+3,b+5,b+7])],
 ['Unweighted shortest paths',({b})=>numeric(
   `Directed edges are ${b}→${b+1}, ${b+1}→${b+4}, ${b+4}→${b+7}, ${b}→${b+3}, and ${b+3}→${b+7}. What is the shortest path length from ${b} to ${b+7}, in edges?`,2,
   `The path through ${b+3} takes two edges, shorter than the three-edge alternative. There is no direct edge to the destination.`,[1,3,4])],
 ['Weighted shortest paths',({b,k})=>{const w=b+6;return numeric(
   `Edges A→B, A→C, B→C, B→D, C→D have positive weights ${show([w,w+4,1,k+8,k])}, respectively. What is the shortest distance from A to D?`,
   w+1+k,`A→B→C→D costs ${w} + 1 + ${k} = ${w+1+k}. Both A→B→D and A→C→D cost more.`,
   [w+k,w+4+k,w+k+8])}],
 ['Topological order',({b})=>{const [a,c,d,e]=[b,b+2,b+9,b+10];return other(
   `Which is a topological ordering for edges ${a}→${d}, ${c}→${d}, and ${d}→${e}?`,
   show([c,a,d,e]),`Both ${a} and ${c} must precede ${d}; then ${d} must precede ${e}. The first two vertices can be interchanged.`,
   [show([c,d,a,e]),show([d,c,a,e]),show([c,a,e,d])])}],
 ['Minimum spanning trees',({b,k})=>{const ws=[b,b+k,b+k+3,b+k+9];return numeric(
   `The undirected graph has edges AB, BC, CD, and DA with respective weights ${show(ws)}. What is the total weight of its minimum spanning tree?`,
   sum(ws.slice(0,3)),`This graph is one cycle. Drop its heaviest edge DA and keep the three remaining edges to connect all vertices without a cycle.`,
   [sum(ws),ws[0]+ws[1]+ws[3],sum(ws.slice(1))])}],
 ['Directed cycles',({b})=>{const [a,c,d,e]=[b,b+1,b+4,b+6];return other(
   `The only directed edges are ${a}→${c}, ${c}→${d}, ${a}→${e}. Which single added edge would make a directed cycle?`,
   `${d}→${a}`,`There is already a path ${a}→${c}→${d}. The edge back to ${a} closes the cycle; none of the other options closes a path.`,
   [`${c}→${e}`,`${e}→${d}`,`${a}→${d}`])}],
 ['Graph representation',({b,k})=>{const e=b+k;return numeric(
   `A simple undirected graph has ${b+7} vertices and ${e} edges. If every edge is stored as one neighbor entry at each endpoint, how many adjacency-list entries are stored in total?`,
   2*e,`Each edge contributes twice, so there are 2 × ${e} = ${2*e} neighbor entries. Vertices with no edges contribute zero entries.`,
   [e,e+1,(b+7)**2])}],
]
const dynamic = [
 ['Minimum coin count',({b,k})=>{const xs=[1,k+1,k+3], target=b+k+3, dp=[0];
   for(let n=1;n<=target;n++)dp[n]=1+Math.min(...xs.filter(c=>c<=n).map(c=>dp[n-c]));
   let n=target, sample=[];while(n){const c=xs.find(c=>c<=n&&dp[n-c]===dp[n]-1);sample.push(c);n-=c}
   return numeric(`Coin denominations are ${show(xs)} with unlimited supply. What is the smallest number of coins whose values total exactly ${target}?`,dp[target],
   `Use dp[t] = 1 + min(dp[t−c]) across valid denominations, starting at dp[0] = 0. One optimal breakdown is ${show(sample)}.`,
   [Math.ceil(target/xs.at(-1)),target,Math.floor(target/xs.at(-1))+target%xs.at(-1)])}],
 ['0/1 knapsack',({b,k})=>{const cap=k+4, w=[2,3,4,5], v=[b,b+4,b+8,b+13];
   let best=-1, picked=[];for(let mask=0;mask<16;mask++){const is=nth(4,i=>i).filter(i=>(mask>>i)&1);if(sum(is.map(i=>w[i]))<=cap&&sum(is.map(i=>v[i]))>best){best=sum(is.map(i=>v[i]));picked=is}}
   return numeric(`A 0/1 knapsack has capacity ${cap}. Item weights are ${show(w)} and corresponding values are ${show(v)}. What is the maximum value, using each item at most once?`,best,
   `Compare taking or skipping each item without exceeding the capacity. One optimal choice uses weights ${show(picked.map(i=>w[i]))}, totaling value ${best}.`,
   [Math.max(...v),sum(v.slice(-2)),v[0]+v[1]+v[2]])}],
 ['Non-adjacent selection',({b,k})=>{const xs=[b,b+k,b+6,b+2,b+4];let prev=0,cur=0;for(const x of xs)[prev,cur]=[cur,Math.max(cur,prev+x)];return numeric(
    `Choose values from ${show(xs)} to maximize their sum, but never choose adjacent indices. What is the maximum sum?`,cur,
    `At each index compare skipping it with taking it plus the best sum two indices earlier. The final best is ${cur}; indices 0, 2, and 4 achieve it.`,
    [sum(xs),sum(sorted(xs).slice(-3)),xs[1]+xs[3]])}],
 ['Grid paths',({b,k})=>{const r=2+k,c=b+2, dp=nth(r,()=>Array(c).fill(1));for(let i=1;i<r;i++)for(let j=1;j<c;j++)dp[i][j]=dp[i-1][j]+dp[i][j-1];const result=dp.at(-1).at(-1);return numeric(
   `In a ${r}-row by ${c}-column grid with no blocked cells, start at the top-left and move only down or right. How many paths reach bottom-right?`,result,
   `Every route consists of ${r-1} down moves and ${c-1} right moves. Choose the ${r-1} positions for down among ${r+c-2} moves. Equivalently add the counts from the cell above and the cell left.`,
   [r*c,dp.at(-1).at(-2),dp.at(-2).at(-1)])}],
 ['Staircase recurrence',({level})=>{const n=5+level, f=[1,1];for(let i=2;i<=n;i++)f[i]=f[i-1]+f[i-2];return numeric(
   `How many different ordered sequences of 1-step and 2-step moves climb exactly ${n} stairs?`,f[n],
   `The last move comes from stair ${n-1} or ${n-2}. Starting with one way for 0 stairs and for 1 stair, the last two counts add to ${f[n]}.`,
   [f[n-1],f[n-2],2**Math.ceil(n/2)])}],
 ['Longest increasing subsequence',({b,k})=>{const a=[b+9,b,b+k+9,b+2,b+k+12,b+6,b+8];let best=1;const d=Array(a.length).fill(1);for(let i=0;i<a.length;i++){d[i]=1;for(let j=0;j<i;j++)if(a[j]<a[i])d[i]=Math.max(d[i],d[j]+1);best=Math.max(best,d[i])}return numeric(
   `What is the length of the longest strictly increasing subsequence of ${show(a)}? Elements need not be contiguous.`,best,
   `The best increasing length ending at each position is ${show(d)}. For example, ${show([b,b+2,b+6,b+8])} has length 4.`,[3,5,6])}],
 ['Subset feasibility',({b,k})=>{const a=[b,b+k,b*3+7,b*4+11];return other(
   `Choose distinct indices from ${show(a)}. Which target can be reached by a sum of exactly two elements?`,String(a[0]+a[1]),
   `${a[0]} + ${a[1]} gives ${a[0]+a[1]}. Any pair using either larger element exceeds every listed target.`,
   [String(a[0]+a[1]+1),String(a[0]+a[1]-1),String(a[0]+a[1]+2)])}],
 ['Longest common subsequence',({b,k})=>{const a=[b,b+1,b+k+15,b+4,b+9], c=[b+1,b,b+4,b+9,b+k+15];return numeric(
   `What is the length of the longest common subsequence of ${show(a)} and ${show(c)}? Relative order must be preserved.`,3,
   `One answer uses ${show([b,b+4,b+9])}. The first two keys are reversed across the sequences, so you can keep at most one; ${b+k+6} is before the final pair in the first list and after it in the second.`,[2,4,5])}],
 ['Backtracking choice count',({b,k})=>{const n=b+2;return numeric(
   `A search assigns distinct badges to ${k} labeled students from ${n} different badges. How many complete assignments are possible if every badge can be used at most once?`,
   product(nth(k,i=>n-i)),`The choices are ${nth(k,i=>n-i).join(' × ')}. Each earlier assignment removes one badge and the students are labeled, so order matters.`,
   [n**k,product(nth(k,i=>n-i))/product(nth(k,i=>i+1)),n*k])}],
 ['Greedy vs dynamic programming',({b})=>{const m=b+5;return numeric(
   `With unlimited coins of values 1, ${m}, and ${m+1}, make amount ${2*m}. How many more coins does largest-first greedy use than an optimal solution?`,
   m-2,`Greedy takes ${m+1}, then ${m-1} ones, for ${m} coins. Two coins of ${m} reach the target, and no single coin does.`,[m,m-1,1])}],
]

const groups = [basics,structures,sorting,patterns,trees,graph,dynamic]
const curriculum = [
 [0,1,2], [0,2,1], [1,0,2], [2,1,0], [1,2,0],
 [0,3,1], [2,3,0], [1,3,2], [3,1,0], [3,2,1],
 [2,3,4], [1,4,3], [4,2,3], [4,3,2], [3,4,1],
 [4,3,5], [3,5,4], [4,5,2], [5,4,3], [5,3,4],
 [3,4,6], [4,5,6], [5,6,3], [6,4,3], [6,5,4],
]
const pad = x => String(x).padStart(2, '0')
const mix = (level, slot) => {
  let x = Math.imul(level, 1597334677) ^ Math.imul(slot, 3812015801)
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b)
  return (x ^ (x >>> 16)) >>> 0
}
function makeItem(level, slot, [topic, generate]) {
  const data = generate(fixture(level, slot))
  const correct = String(data.correct)
  const wrong = distinct(data.traps.map(String)).filter(x=>x!==correct).slice(0,3)
  if(wrong.length!==3)throw new Error(`DSA level ${level}, question ${slot}: ambiguous distractors`)
  const answer = mix(level,slot) % 4
  const options = [...wrong]
  options.splice(answer,0,correct)
  return {id:`dsa-l${pad(level)}-q${pad(slot)}`,subject:'DSA',topic,question:data.question,options,answer,explanation:data.explanation}
}

/** Return a fresh, stable 30-item DSA quiz for an integer level from 1 to 50. */
export function dsaLevel(level) {
  if (!Number.isInteger(level) || level < 1 || level > 50) return []
  const focus = curriculum[Math.min(24, Math.floor((level-1)/2))]
  const recipes = nth(10, i=>focus.map((group,k)=>groups[group][(i+level+k*3)%10])).flat()
  return recipes.map((recipe,i)=>makeItem(level,i+1,recipe))
}
