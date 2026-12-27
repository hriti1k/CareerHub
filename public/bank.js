export {additionalPractice,additionalPracticeSet,DSA_ORIGINAL_LEVELS,DSA_PRACTICE_LEVELS} from './dsa-practice-expansion.js'
import {treeGraphExtra} from './interview-tree-graph-extra.js'
import {stringsExtra} from './interview-strings-extra.js'
import {systemsExtra} from './interview-systems-extra.js'
import {searchExtra} from './interview-search-extra.js'
import {matrixExtra} from './interview-matrix-extra.js'
import {queuesExtra} from './interview-queues-extra.js'
import {dpExtra} from './interview-dp-extra.js'
export {technicalQuizBank,technicalQuizTopics,technicalQuizModes,technicalQuizPool,selectTechnicalQuiz} from './technical-quiz.js'
import {treePatterns} from './interview-tree-patterns.js'
import {graphPatterns} from './interview-graph-patterns.js'
import {arrayPatterns} from './interview-array-patterns.js'
import {structurePatterns} from './interview-structure-patterns.js'
import {dynamicPatterns} from './interview-dynamic-patterns.js'

export const interviewPatterns=[...treePatterns,...graphPatterns,...arrayPatterns,...structurePatterns,...dynamicPatterns,...treeGraphExtra,...stringsExtra,...systemsExtra,...searchExtra,...matrixExtra,...queuesExtra,...dpExtra]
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

const tracks=[
 ['Backend Developer','APIs · Caching · Queues','Cache|stores frequently requested data for faster reads;Pagination|splits results into smaller pages;Idempotency|allows safe repeated requests without additional effects;Rate limiting|caps requests per time window;Queue|buffers jobs for asynchronous workers;Retry|attempts a failed operation again;Load balancer|distributes requests across servers;Middleware|processes requests before route handlers;Timeout|limits how long a request waits;Connection pool|reuses database connections'],
 ['Cloud Engineer','Compute · Storage · Availability','Region|groups cloud infrastructure in a geographic area;Availability zone|isolates failures within a region;Autoscaling|adjusts capacity as demand changes;Object storage|stores files as objects with keys;Virtual machine|runs an isolated guest operating system;Snapshot|captures disk state at a point in time;Serverless|runs functions without managing servers;CDN|serves cached content near users;IAM|controls permissions for cloud identities;Replication|copies data across locations'],
 ['DevOps Engineer','CI/CD · Containers · Releases','Continuous integration|automatically builds and tests code changes;Container|packages an application with its dependencies;Image|provides a read only template for containers;Pod|groups containers sharing network and storage;Rollback|restores a previous working release;Canary deployment|routes a small traffic share to a new release;Infrastructure as code|defines infrastructure in versioned files;Pipeline|automates a sequence of delivery steps;Artifact|stores build output for deployment;Health check|verifies whether a service can handle traffic'],
 ['Data Engineer','ETL · Warehouses · Streaming','ETL|extracts transforms and loads data;Batch processing|processes grouped records at scheduled intervals;Stream processing|handles events as they arrive;Data lake|stores raw data in multiple formats;Warehouse|stores structured data for analytics;Partitioning|splits data by a key for efficient scans;Schema|defines column names and data types;Deduplication|removes duplicate records;Watermark|tracks event time progress for late data;Orchestration|schedules tasks with dependencies'],
 ['Android Developer','Kotlin · Lifecycle · UI','Activity|provides a screen for user interaction;Intent|requests an action from another component;ViewModel|retains screen state across configuration changes;Room|provides a database layer over SQLite;Coroutine|suspends asynchronous work without blocking threads;Manifest|declares components and permissions;Compose|builds a declarative user interface;RecyclerView|reuses views for long lists;WorkManager|schedules persistent background tasks;Gradle|automates builds and manages dependencies'],
 ['Database Administrator','SQL · Transactions · Recovery','Primary key|uniquely identifies each row;Foreign key|enforces references between tables;Index|accelerates lookups with extra storage;Normalization|reduces redundant data across tables;Rollback|undoes uncommitted changes;Commit|makes transaction changes permanent;Deadlock|occurs when transactions wait on each other;Backup|creates a restorable copy of data;Replica|maintains a copy of a database;Query plan|describes how a database executes a query'],
 ['Site Reliability Engineer','Reliability · Monitoring · Incidents','SLI|measures an aspect of service performance;SLO|sets a target for a service indicator;Error budget|defines the allowed amount of unreliability;Latency|measures time taken to respond;Throughput|counts completed requests per time unit;Saturation|measures resource capacity pressure;Runbook|documents steps for incident response;Postmortem|records incident causes and prevention actions;Failover|switches traffic to a healthy standby;Tracing|follows a request across services'],
 ['Security Analyst','Access · Monitoring · Protection','MFA|requires multiple authentication factors;Least privilege|grants only necessary permissions;Audit log|records who performed each action;Patch management|applies software security updates;Access review|checks whether permissions remain necessary;Data classification|groups information by sensitivity;Incident response|coordinates containment and recovery;SIEM|collects and correlates security events;Data minimization|limits collection to required information;Security awareness|teaches staff to recognize and report risks'],
 ['AI Engineer','LLMs · Retrieval · Evaluation','Embedding|represents meaning as a numeric vector;Tokenization|splits text into model input units;Retrieval|finds relevant documents for a query;Grounding|anchors generated answers in provided sources;Temperature|controls randomness in token selection;Fine tuning|updates model weights using task examples;Inference|produces predictions using a trained model;Evaluation|measures performance against test examples;Hallucination|generates unsupported factual claims;Context window|limits the number of tokens processed together'],
 ['Network Engineer','Routing · Switching · Connectivity','Switch|forwards frames using MAC addresses;Router|forwards packets between networks;Subnet|divides a larger network into smaller ranges;DNS|resolves names to IP addresses;DHCP|assigns network configuration automatically;TCP|provides reliable ordered delivery;UDP|sends datagrams without guaranteed delivery;Gateway|connects a local network to external networks;Bandwidth|describes maximum data transfer rate;Latency|measures delay across a network'],
 ['Python Developer','Python · Iterators · Testing','List|stores an ordered mutable sequence;Tuple|stores an ordered immutable sequence;Dictionary|maps keys to values;Set|stores unique elements;Generator|yields values lazily on demand;Decorator|wraps a function to extend behavior;Context manager|handles resource setup and cleanup;Exception|signals an error during execution;Virtual environment|isolates project dependencies;Comprehension|builds a collection with a compact expression'],
 ['Java Developer','JVM · Collections · Concurrency','JVM|executes Java bytecode;Interface|defines a contract for implementing classes;Inheritance|extends behavior from a parent class;Overloading|uses the same method name with different parameters;Overriding|replaces an inherited method implementation;Garbage collection|reclaims memory from unreachable objects;HashMap|associates keys with values;ArrayList|stores elements in a resizable array;Synchronization|coordinates thread access to shared resources;Exception|signals an unexpected condition during execution']
]
for(const [name,skill,terms] of tracks){
  roles.push(name)
  skills.push(skill)
  concepts.push(terms.split(';').map(x=>x.split('|')))
}

// Additional mock-interview concepts, one row per role in the same order as roles.
// These supplement the existing pool; sessions still draw ten distinct concepts.
const mockConceptsExtra=[
 'Big O|describes how time or memory grows as input size increases;Builder pattern|constructs a complex object step by step;Thread safety|keeps shared state consistent during concurrent access',
 'Pagination|limits how many results are returned on one page;Optimistic updates|show a tentative interface change before the server confirms it;Unique constraint|prevents duplicate values in selected database columns',
 'Keyboard focus|determines which element receives keyboard input;Event bubbling|propagates an event from its target toward ancestor elements;Request cancellation|stops work when the result is no longer needed',
 'Equivalence partitioning|groups inputs expected to behave in the same way;Contract testing|checks that a service follows an agreed request and response format;Flaky test|alternates between passing and failing without relevant code changes',
 'Data leakage|lets information unavailable at prediction time influence training or evaluation;Class imbalance|leaves some categories much less frequent than others;Cross-validation|rotates held-out subsets to estimate performance on unseen data',
 'Default gateway|forwards traffic whose destination is outside the local network;Disk space monitoring|warns when storage is approaching capacity;Safe mode|starts an operating system with a restricted set of drivers and services',
 'Circuit breaker|temporarily stops calls to a dependency after repeated failures;Cache invalidation|removes or updates stale cached data;Cursor pagination|uses a stable position marker to retrieve the next set of results',
 'Multi-zone deployment|runs workloads across failure domains within a region;Recovery time objective|sets the target time for restoring service after an outage;Lifecycle policy|automatically moves or expires stored objects according to rules',
 'Readiness probe|determines whether an instance is ready to receive traffic;Blue-green deployment|switches users between two separately prepared environments;Build cache|reuses prior build outputs when corresponding inputs are unchanged',
 'Schema evolution|changes data structure while planning compatibility for existing consumers;Data lineage|tracks the origin and transformations of a dataset;Backfill|reprocesses historical intervals to populate missing results',
 'Saved instance state|preserves small amounts of UI state for recreation;Work constraints|limit when a scheduled task runs based on device conditions;StateFlow|emits the current state and later updates to collectors',
 'Composite index|orders multiple indexed columns in a defined sequence;Point-in-time recovery|restores a database to a selected time using backups and logs;Isolation level|defines which concurrent transaction effects are visible',
 'Backpressure|slows producers when downstream systems cannot keep up;Alert fatigue|reduces attention when too many alerts demand action;Graceful degradation|preserves essential behavior while optional capabilities are unavailable',
 'Security baseline|defines approved minimum controls and configuration for systems;Audit trail retention|sets how long activity records are kept for review;Credential rotation|replaces credentials and retires their previous values',
 'Evaluation dataset|contains representative inputs and expected outcomes used to measure model behavior;Human escalation|routes uncertain or high-impact decisions to a reviewer;Source attribution|links a generated claim to the evidence that supports it',
 'Link redundancy|provides an alternate connection when a network link fails;Packet loss|describes packets that fail to reach their destination;Network monitoring|collects measurements to detect connectivity and performance problems',
 'Dataclass|generates common methods for classes that mainly hold structured data;Iterator protocol|defines how successive values are obtained from an object;Mutable default argument|reuses the same default object across calls that omit the argument',
 'Immutable objects|keep their state unchanged after construction;Dependency injection|supplies an object with its dependencies instead of constructing them internally;ExecutorService|runs submitted tasks through a managed execution service'
]
for(const [role,extra] of mockConceptsExtra.entries()){
  concepts[role].push(...extra.split(';').map(card=>card.split('|')))
}

// Each role gets a stable ordering within the same difficulty bands.
const metrics=['operation counts','API timings','render durations','test results','sample values','device readings','queue depths','instance loads','build times','batch sizes','frame durations','query latencies','service timings','audit event counts','token counts','packet sizes','iteration counts','thread counts']
const transforms=[
 ['',a=>a],
 ['Reverse the input order.',a=>a.slice().reverse()],
 ['Replace each value with its last decimal digit.',a=>a.map(x=>x%10)],
 ['Replace each value by its absolute difference from its predecessor (use 0 before the first).',a=>a.map((v,i)=>Math.abs(v-(a[i-1]||0)))],
 ['Replace each value by its running maximum.',a=>a.map((_,i)=>Math.max(...a.slice(0,i+1)))],
 ['Replace each value by the sum through that position modulo 61.',a=>a.map((_,i)=>sum(a.slice(0,i+1))%61)],
 ['Replace each value by the count of strictly smaller values in the original array.',a=>a.map(v=>a.filter(x=>x<v).length)],
 ['Replace each value by the largest of the last three values including it. Use shorter windows at the start.',a=>a.map((_,i)=>Math.max(...a.slice(Math.max(0,i-2),i+1)))],
 ['Replace each value by its nearest strictly greater value to the right, or 0 if absent.',a=>a.map((v,i)=>a.slice(i+1).find(x=>x>v)||0)],
 ['Replace each value by the lower median of its prefix, including itself.',a=>a.map((_,i)=>sorted(a.slice(0,i+1))[Math.floor(i/2)])]
]
export function codingSet(role,level){
  const band=Math.floor((level-1)/10)
  const [rule,transform]=transforms[band]
  const groups=[[0,1,2,7,8,14,15,6],[3,9,11,12,13,16,18,19],[4,5,10,17]]
  const group=groups[level<=40?0:level<=80?1:2]
  const groupStart=level<=40?1:level<=80?41:81
  return Array.from({length:10},(_,slot)=>{
    const pos=(level-groupStart)*10+slot
    const index=group[(pos+role)%group.length]
    const k=1+Math.floor(pos/group.length)
    const base=bank[(k-1)*20+index]
    const [,,task,solve]=drills[index]
    const cases=base.cases.map(([input])=>{
      const a=input.split(/\s+/).slice(1).map(Number)
      const values=index===6?transform(a.map(x=>x-200)).map(x=>x+200):transform(a)
      return [input,String(solve(values,k))]
    })
    if(new Set(cases.map(c=>c[1])).size===1 && rule)return {...base,context:metrics[role]}
    return {...base,cases,task:[rule&&index===6?'Subtract 200 from each code before transforming and add 200 back afterwards.':'',rule,task].filter(Boolean).join(' '),context:index===6?'HTTP responses':metrics[role]}
  })
}
