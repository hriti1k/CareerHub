// Original, deterministic practice variants. Each level uses all ten skills
// in its track, in three differently parameterized rounds.
export const extraPlacementSubjects = ["DBMS", "Operating Systems", "Networking"];
const n = (q, right, why, misses = []) => [q, String(right), [...new Set([...misses, right - 1, right + 1, right + 2, right + 3].map(String))].filter(x => x !== String(right)).slice(0, 3), why];
const c = (q, right, misses, why) => [q, right, misses, why];
const tracks = {
  Java: [
    (x,a,b) => n(`In Java, what is the value of int result = ${a * b + 1} / ${a} + ${x};?`, b+x, 'Integer division discards the fractional part before addition.', [b, b+x+1]),
    (x,a,b) => n(`Trace this Java loop: int s = ${x}; for (int i = 1; i <= ${a}; i++) s += i * ${b}; What is s?`, x+b*a*(a+1)/2, 'The loop adds b times the sum of integers 1 through a.', [x+b*a,x+b*a*(a-1)/2]),
    (x,a,b) => n(`In Java, int[] p = {${x}, ${b}}; int[] q = p; q[0] += ${a}; What does p[0] return?`, x+a, 'Both variables alias the same array; changing it through q is visible through p.', [x,b]),
    (x,a,b) => n(`What is s.length() after Java executes String s = "item-${x}"; s.concat("-${b}");?`, ('item-'+x).length, 'String is immutable. concat returns a new String, and s was not reassigned.', [('item-'+x+'-'+b).length, x]),
    (x,a,b) => c(`In Java, what is the type of the arithmetic expression (byte)${a} + (short)${b} when used to compute label item-${x}?`, 'int', ['byte','short','long'], 'Binary numeric promotion converts byte and short operands to int.'),
    (x,a,b) => n(`A Java ArrayList<Integer> contains [${x}, ${x+b}, ${x+a+b}]. Calling list.remove(1) returns which value?`, x+b, 'The int argument selects remove(int index); index 1 is the second element.', [x,x+a+b,1]),
    (x,a,b) => n(`Java declarations: int j = ${x}; int v = j++ * ${a} + ++j; What is v?`, x*a+x+2, 'Post-increment supplies the old value; the later pre-increment advances j a second time before supplying it.', [(x+1)*a+x+2,x*a+x,x*a+x+1]),
    (x,a,b) => n(`Java HashMap<Integer,Integer> map: put(${x}, ${a}), then put(${x}, ${b + a}), then get(${x}). What is returned?`, a+b, 'Putting an existing key replaces its previous value.', [a, b, x]),
    (x,a,b) => n(`With int p = ${x} and int q = ${b}, Java evaluates (p > 0 || ++q == ${a}). What is q afterward?`, b, 'The left operand is true, so || short-circuits and never evaluates ++q.', [b+1,a,x]),
    (x,a,b) => n(`Java method: static int f(int k) { try { return k + ${a}; } finally { k += ${b}; } } What is f(${x})?`, x+a, 'Java evaluates the return expression before finally. Later mutation of the local parameter cannot change the recorded primitive result.', [x+a+b,x+b,x]),
  ],
  SQL: [
    (x,a,b) => n(`SQL rows in marks for group ${x}: score values [${a}, NULL, ${b}, NULL]. What does SELECT COUNT(score) FROM marks WHERE group_id = ${x} return?`, 2, 'COUNT(column) ignores NULL. COUNT(*) would count all four rows.', [0,3,4]),
    (x,a,b) => n(`In SQL, group ${x} has non-NULL numeric amounts ${a}, ${a+2*b}, NULL. What is AVG(amount) for that group?`, a+b, 'AVG ignores NULL and divides the sum by two non-NULL rows.', [a,a+2*b,2*a+2*b]),
    (x,a,b) => n(`A LEFT JOIN uses id as its key. For id ${x}, left has ${a} rows, right has ${b} matching rows. How many output rows have that id?`, a*b, 'Every left row joins to every matching right row for that key.', [a,b,a+b]),
    (x,a,b) => n(`A table of invoices contains values ${a}, ${b}, ${a+b}, and NULL for customer ${x}. What is SUM(CASE WHEN amount IS NULL THEN 1 ELSE 0 END) for these rows?`, 1, 'The CASE contributes one for the single NULL amount and zero for each other row.', [0,3,4]),
    (x,a,b) => n(`For account ${x}, a SQL query considers amounts [${a}, ${a}, ${a+b}, NULL]. What is COUNT(DISTINCT amount)?`, 2, 'The aggregate discards NULL and counts each remaining value once.', [1,3,4]),
    (x,a,b) => n(`A GROUP BY SQL result would contain counts ${a}, ${a+b}, and ${a+b+1}. For query ${x}, how many groups survive HAVING COUNT(*) > ${a+b}?`, 1, 'HAVING filters completed groups; the strict comparison excludes the equal count.', [0,2,3]),
    (x,a,b) => n(`How many rows does a CROSS JOIN return for report ${x} if the left input has ${a} rows and the right input has ${b+1} rows?`, a*(b+1), 'A Cartesian product has one row for every pair.', [a+b+1,a*b,b+1]),
    (x,a,b) => n(`The only ordered values in group ${x} are [${a}, ${a}, ${a+b}]. With RANK() OVER (ORDER BY amount), what rank does the last row receive?`, 3, 'The first tie occupies two ordered positions. RANK leaves a gap and the next rank is 3.', [1,2,4]),
    (x,a,b) => n(`For import ${x}, first SELECT produces ${a} distinct rows and second SELECT produces ${b+2} distinct rows. Exactly two rows occur in both. How many rows does UNION produce?`, a+b, 'UNION removes duplicates, so subtract the two shared rows from the sum.', [a+b+2,a+b+1,b+2]),
    (x,a,b) => n(`In report ${x}, key ${a} appears once on table A and has no matching row in B; key ${b+a} has one match. What is COUNT(B.key) for these A rows after LEFT JOIN on key?`, 1, 'The unmatched A row remains but its B.key is NULL; COUNT(B.key) ignores it.', [0,2,3]),
  ],
  Aptitude: [
    (x,a,b) => n(`A book priced at ₹${100*x} gets a ${a}% discount. What is its new price in rupees?`, (100-a)*x, 'Multiply the starting price by (100 − discount percentage) / 100.', [a*x,100*x+a*x,100*x]),
    (x,a,b) => n(`A deposit of ₹${100*x} earns simple interest at ${a}% a year for ${b} years. How many rupees of interest accrue?`, x*a*b, 'Simple interest equals principal × annual percentage × years divided by 100.', [x*a,x*b,100*x+x*a*b]),
    (x,a,b) => n(`A train runs ${x*a} km in ${a} hours, then ${(x+b)*a} km in a further ${a} hours. What is its overall speed in km/h?`, x+b/2, 'Divide total distance by total time. Equal time intervals make the answer the mean of the two speeds.', [x,x+b,2*x+b]),
    (x,a,b) => n(`You split ₹${x*(a+b)} in the ratio ${a}:${b}. How many rupees go to the first person?`, x*a, 'Divide the total by the sum of ratio parts, then multiply by the first share.', [x*b,x,x*(a+b)]),
    (x,a,b) => n(`A shop buys an item for ₹${100*x} and sells it for ₹${(100+b)*x}. What is its profit percentage on cost price?`, b, 'Subtract cost, divide the profit by cost price, and multiply by 100.', [b*x,100+b,a+b]),
    (x,a,b) => n(`A class has ${a} students with mean score ${x}. Adding one student scoring ${x+a+1} changes the mean to what?`, x+1, 'The extra score is one full new class size above the old mean, so the mean increases by one.', [x,x+a,x+a+1]),
    (x,a,b) => n(`A team originally estimates ${a*x} person-hours. Working at the same individual rate with ${a} people, how many hours should the job take?`, x, 'Divide total person-hours by the number of equally productive workers.', [a*x,x+a,a]),
    (x,a,b) => n(`A bag for event ${x} contains ${a} red and ${b} blue tokens. How many ordered red-then-blue pairs can be drawn without replacement?`, a*b, 'Each red first token can be followed by any blue token; the first draw did not remove a blue one.', [a+b,a*(b-1),b*(a-1)]),
    (x,a,b) => n(`A fleet completes ${x} deliveries per driver per day. With ${a} drivers working ${b} days at that rate, how many deliveries get completed?`, x*a*b, 'Multiply the per-driver daily rate by the driver count and day count.', [x*a,x*b,a*b]),
    (x,a,b) => n(`A desk costs ₹${100*x}. Its price rises by ${a}% and then falls by the same percentage. By how much, in rupees, is the final price below the starting price?`, Number((x*a*a/100).toFixed(2)), 'The price multipliers are (1+r) and (1−r), whose product is 1−r².', [0, x*a, Number((2*x*a*a/100).toFixed(2))]),
  ],
  Reasoning: [
    (x,a,b) => n(`The rule is to add the same amount each time. Continue: ${x}, ${x+a}, ${x+2*a}, ${x+3*a}, ?`, x+4*a, 'Adjacent differences are all a.', [x+3*a+1,x+5*a,x+4*a+b]),
    (x,a,b) => n(`Starting from the left of a row of ${x+a} people, Ana is in position ${a}. What number is her position from the right?`, x+1, 'Count all people after Ana and include Ana herself.', [x,x+a+1,x+a]),
    (x,a,b) => n(`A courier walks ${x} metres east, ${b} north, and ${x-a} west. How many metres east of the starting point is the courier?`, a, 'East-west displacement is east distance minus west distance. North travel does not alter it.', [b,x,x-a]),
    (x,a,b) => n(`In a schedule, task ${x} arrives at minute 0 and recurs every ${a} minutes; task ${x+b} starts at minute 0 and recurs every ${2*a} minutes. At which next minute are both due?`, 2*a, 'The first positive shared multiple is 2a.', [a,3*a,4*a]),
    (x,a,b) => n(`A line has ${x} people before Alex and ${b} behind Alex. Including Alex, how many people are in line?`, x+b+1, 'Add those before, those after, and Alex.', [x+b,x+b+2,x+b-1]),
    (x,a,b) => c(`Every member of team ${x} completed training. Ravi is a member of team ${x}. What must follow?`, 'Ravi completed training.', ['Everyone trained belongs to team.','Ravi supervised the training.','Ravi was first to finish.'], 'A rule about all members applies to a known member; it says nothing about supervisors, order or the converse.'),
    (x,a,b) => n(`The increments grow by ${b} each step. A sequence starts at ${x} and its first increment is ${a}. After three increments, what is the value?`, x+3*a+3*b, 'The increments are a, a+b, and a+2b.', [x+3*a,x+3*a+2*b,x+3*a+4*b]),
    (x,a,b) => c(`Either key ${x} or key ${x+b} opens one lock, but not both. Key ${x} does not open it. What follows?`, `Key ${x+b} opens it.`, ['Neither key opens it.','Both keys open it.',`Key ${x} opens it.`], 'Exactly one key works; excluding the first leaves the second.'),
    (x,a,b) => n(`A route must visit stop ${x} before stop ${x+a}, and stop ${x+a} before stop ${x+a+b}. Which of these is guaranteed to come first?`, x, 'The before relation is transitive, so the first required stop precedes each other named stop.', [x+a,x+a+b,x+a+b+1]),
    (x,a,b) => n(`There are ${x} students in club A and ${a+b} in club B. Exactly ${a} belong to both. How many belong to at least one club?`, x+b, 'Add the club totals and subtract the overlap once to avoid double-counting.', [x+a+b,x+a,x+b+1]),
  ],
  Web: [
    (x,a,b) => n(`In JavaScript, const response = { count: ${x} }; const next = response; next.count += ${a}; What is response.count now?`, x+a, 'The variables refer to the same mutable object; const prevents reassignment, not property changes.', [x,x+b,x+a+b]),
    (x,a,b) => n(`A flex container is ${x*10+a+b}px wide. Its only two fixed-width children are ${a}px and ${b}px, and there is no padding. With justify-content: space-between, what is the space between them in px?`, x*10, 'With two items, the entire remaining main-axis space becomes the single gap.', [x*5,a+b,x*10+a]),
    (x,a,b) => n(`In a content-box CSS rule, width is ${x}px and horizontal padding is ${a}px per side. Each side has a ${b}px border. What is the outer border-box width in px?`, x+2*a+2*b, 'In content-box, width excludes padding and borders, so add both sides of each.', [x,x+2*a,x+a+b]),
    (x,a,b) => n(`An HTML page renders IDs item-${x}, item-${x+a}, and item-${x+a+b}, all once. How many elements should document.querySelectorAll("#item-${x}") match?`, 1, 'The selector matches precisely the element with that exact ID.', [0,2,3]),
    (x,a,b) => c(`A client uses GET /articles/${x} to retrieve a representation. No application-side mutation is intended. How does HTTP classify GET?`, 'Safe and idempotent', ['Safe but not idempotent','Idempotent but not safe','Neither safe nor idempotent'], 'GET is defined as safe and idempotent. Incidental logging is not a requested state change.'),
    (x,a,b) => c(`GET /files/${x} is conditional: If-None-Match matches the current ETag. The file is unchanged. Which HTTP status should the server use?`, '304 Not Modified', ['200 OK with a fresh body','201 Created','412 Precondition Failed'], 'For GET or HEAD with a matching If-None-Match validator, the server returns 304 so the stored representation can be reused.'),
    (x,a,b) => n(`JavaScript evaluates [${x}, ${x+a}, ${x+a+b}].map(z => z + ${a}).filter(z => z > ${x+a}).length. What does it return?`, 2, 'After mapping, the first result equals the threshold. The strict comparison keeps only the other two.', [0,1,3]),
    (x,a,b) => c(`A page at https://example.test:${8000+x} requests https://example.test:${8000+x+b}. Compared with the page, what is the API origin?`, 'Different origin because the port differs', ['Same origin because the hostname matches','Different origin because the scheme differs','Same origin because both use HTTPS'], 'Origins match only when scheme, host and port all match.'),
    (x,a,b) => n(`At checkout ${x}, three promises resolve successfully in Promise.all, in the order p3, p1, p2. If the input is [p1, p2, p3], what zero-based slot holds p3's result?`, 2, 'Promise.all preserves input order in its resolved array, regardless of completion order.', [0,1,3]),
    (x,a,b) => n(`A viewport uses width: ${x}% on a child of a ${100*a}px containing block. Ignoring padding/borders, what width in px is resolved?`, x*a, 'A width percentage is relative to the containing block width.', [x,a*100,x+a]),
  ],
  DBMS: [
    (x,a,b) => c(`A Student table with ${x} rows requires one unique non-NULL student_id for each row. Which constraint directly enforces that identifier?`, 'PRIMARY KEY (student_id)', ['FOREIGN KEY (student_id)','CHECK (student_id IS NOT NULL)','DEFAULT student_id = 1'], 'A primary key combines uniqueness with non-nullability and identifies the row.'),
    (x,a,b) => c(`Order ${x} has customer_id. Every non-NULL customer_id must reference an existing customer. Which mechanism enforces it across writes?`, 'Foreign key from Order to Customer', ['Index on Order.customer_id alone','A default customer_id value','PRIMARY KEY on Order.customer_id alone'], 'A foreign key enforces a matching referenced key while an index alone does not verify existence.'),
    (x,a,b) => c(`In transaction ${x}, a transfer debits one account and credits another. Both writes must succeed together, or neither may remain. Which ACID property captures this?`, 'Atomicity', ['Consistency','Isolation','Durability'], 'Atomicity makes the transaction all-or-nothing.'),
    (x,a,b) => c(`Order ${x} was committed successfully before a crash. Which ACID property requires the commit to survive the crash under the database's durability guarantees?`, 'Durability', ['Atomicity','Isolation','Repeatable read'], 'Durability means committed effects persist after a failure.'),
    (x,a,b) => c(`A transaction processing report ${x} reads a row another transaction has modified but not committed. What anomaly is this?`, 'Dirty read', ['Non-repeatable read of committed data','Deadlock','Phantom read'], 'A dirty read observes someone else’s uncommitted write.'),
    (x,a,b) => c(`Table ${x} has composite candidate key (order_id, product_id), and its non-key attribute product_name depends on product_id alone. Assuming atomic attributes, which normal form first rules out this partial dependency?`, 'Second normal form (2NF)', ['First normal form (1NF)','Fourth normal form (4NF)','Fifth normal form (5NF)'], '2NF removes a dependency of a non-prime attribute on a proper subset of a candidate key.'),
    (x,a,b) => n(`Under strict two-phase locking, transactions T${x} and T${x+a} both hold shared locks on row ${b}. While both shared locks remain, how many of those transactions can acquire an exclusive lock on the row immediately?`, 0, 'An exclusive lock conflicts with the other transaction’s shared lock; neither upgrade can be granted until the conflict is resolved.', [1,2,3]),
    (x,a,b) => c(`For report ${x}, an index orders entries by (department, salary). Which query predicate can use a contiguous leftmost-prefix range in a standard B-tree without skip scanning?`, 'department = a chosen value', ['salary = a chosen value with department unrestricted','COUNT(*) with no search predicate','LOWER(department) matches, with only the plain index'], 'The index is ordered first by department, so equal departments are contiguous.'),
    (x,a,b) => c(`Transaction T${x} waits for T${x+a}, while T${x+a} is waiting for T${x}. Each needs the other’s held lock before it can proceed. Which term describes the cycle?`, 'Deadlock', ['Dirty read','Lost update','Phantom read'], 'Each transaction waits on the other, creating a cycle in the wait-for graph.'),
    (x,a,b) => n(`Database shard ${x} stores ${x*a} fixed-size records. A page fits exactly ${a} records with no overhead or empty slots. How many pages hold the records?`, x, 'Divide the record count by the number of records per page.', [a,x*a,x+a]),
  ],
  'Operating Systems': [
    (x,a,b) => n(`Two CPU jobs arrive together. Job A runs for ${x} ms, then job B runs for ${b} ms under FCFS. What is B’s waiting time, excluding its own service?`, x, 'B waits for the first job to finish; its own running time is not waiting time.', [x+b,b,0]),
    (x,a,b) => n(`A machine’s page size is ${2**a} bytes. A virtual byte address is ${x*(2**a)+(b%(2**a))} with page zero first. What is the page number?`, x, 'Use integer division of the address by the page size; the remainder is the byte offset.', [x+1,b,x*a]),
    (x,a,b) => n(`A process needs ${x*a+b} bytes. Each frame holds ${a+b} bytes and any partial last page needs a frame. How many frames are needed?`, Math.ceil((x*a+b)/(a+b)), 'Page count is the ceiling of size divided by page size.', [Math.floor((x*a+b)/(a+b)),x,x+a]),
    (x,a,b) => n(`A CPU stays busy for ${a*x} ms out of ${100*x} ms. What is its utilization as an integer percentage?`, a, 'Utilization = busy time divided by elapsed time, multiplied by 100.', [100-a,x,a*x]),
    (x,a,b) => n(`One time slice is ${a} ms under round robin. With no blocking, how many slices does one ${x*a+b} ms CPU burst use?`, x+Math.ceil(b/a), 'Count full slices and any final partial slice; equivalently take the ceiling of burst length divided by quantum.', [x,x+b,x*a+b]),
    (x,a,b) => n(`A counting semaphore begins with ${x+b} permits. After ${a} successful acquires and no releases, how many permits remain available?`, x+b-a, 'Each successful acquire removes one permit, so remaining permits equal initial permits minus successful acquires.', [a,x+b,0]),
    (x,a,b) => n(`A runs for ${x+b} ms, B for ${b} ms. Both arrive at time 0. Nonpreemptive shortest-job-first is used. When, in ms, does job A finish?`, x+2*b, 'B is strictly shorter and runs first. A finishes after both CPU bursts run.', [x,b,x+b]),
    (x,a,b) => c(`Two workers writing shared result ${x} access the same variable concurrently, at least one writes, and no synchronization orders the accesses. What should protect their read–modify–write critical section?`, 'A mutex shared by both workers', ['Two distinct locks, one per worker','A delay in the faster worker','A larger stack for each worker'], 'Mutual exclusion must cover the same resource and use the same lock.'),
    (x,a,b) => n(`An OS tracks ${x} runnable jobs averaging ${a} ms each in a fixed measurement batch. Ignoring overlap, what was the batch’s total CPU service time in ms?`, x*a, 'The mean service duration multiplied by the number of jobs gives total service duration.', [x+a,x*a+a, x]),
    (x,a,b) => n(`Process P${x} arrives at time ${a} ms, first runs at ${a+b} ms, and finishes at ${a+b+x} ms. What is its response time in ms?`, b, 'Response time is delay until first CPU service, not the time until completion.', [a,b+x,a+b]),
  ],
  Networking: [
    (x,a,b) => n(`For subnet ${x}.0.0.0/${24+(a%5)}, how many total IPv4 addresses are in the block, including network and broadcast?`, 2**(8-(a%5)), 'An IPv4 prefix of length p leaves 32 − p host bits, yielding 2^(32 − p) addresses.', [2**(8-(a%5))-2,32-(24+(a%5)),2**(9-(a%5))]),
    (x,a,b) => n(`A packet carries ${x*8} bytes of payload plus ${a+b} header bytes. What is the total packet length in bytes?`, x*8+a+b, 'Add payload and header sizes; headers are not part of the payload length.', [x*8,x*8+a,x*8+b]),
    (x,a,b) => n(`A test link carries ${x*a} megabits in ${a} seconds. Ignoring overhead, what payload throughput is observed in Mbps?`, x, 'Megabits per second is the number of megabits divided by elapsed seconds.', [x*a,a,x+a]),
    (x,a,b) => n(`A connection from region ${x} has constant ${a} ms propagation delay each way. Ignoring processing time, what is the round-trip propagation latency in ms?`, 2*a, 'A request and its reply each cross the link once, so add the two one-way delays.', [a,a+b,4*a]),
    (x,a,b) => c(`Streaming session ${x} needs an ordered reliable byte stream and can tolerate retransmissions. Which transport directly offers those semantics?`, 'TCP', ['UDP','ICMP','ARP'], 'TCP supplies ordered data delivery with acknowledgements and retransmission.'),
    (x,a,b) => c(`A browser needs to resolve lab${x}.example.test to an IPv4 address. Which DNS record type directly holds that address?`, 'A', ['AAAA','MX','TXT'], 'An A record contains an IPv4 address. AAAA is for IPv6.'),
    (x,a,b) => c(`A router has routes for 10.${x}.0.0/16 and 10.${x}.${a}.0/24. Both match destination 10.${x}.${a}.${b}. Which wins under longest-prefix match?`, 'The /24 route', ['The /16 route','Both routes equally by prefix length','Neither route matches'], 'The /24 route matches more leading network bits and is more specific.'),
    (x,a,b) => n(`A request uses ${a} ms for DNS, ${b} ms for connection setup and ${x} ms for the server response after connecting, sequentially. What is total latency in ms?`, a+b+x, 'Add all sequential phases; none overlap.', [a+b,x+a,x+b]),
    (x,a,b) => c(`A host in lab ${x} already knows the next hop's IPv4 address on its local Ethernet link, but not its MAC address. Which protocol normally resolves it?`, 'ARP', ['DNS','DHCP','HTTP'], 'ARP maps a known local IPv4 address to a link-layer address.'),
    (x,a,b) => n(`A network has ${x} identical packets each containing ${a+b} payload bytes. ${a} packets are lost before receipt. How many payload bytes are received?`, (x-a)*(a+b), 'Subtract lost packets, then multiply the received packet count by the payload per packet.', [x*(a+b),x-a,(x-b)*(a+b)]),
  ],
};


// Higher levels also introduce skills whose answers require multiple steps.
// Untouched slots remain spaced review of the core patterns.
const stretch = {
  Java: {
    2: (x,a,b) => n(`Java executes int[] p = {${x}, ${b}}; int[] q = p.clone(); q[0] += ${a}; What is p[0] + q[0]?`, 2*x+a, 'clone creates a separate array of primitive values, so only q changes.', [2*x,2*(x+a),x+a]),
    6: (x,a,b) => n(`In Java, int result = ${x}; try { result = Math.addExact(Integer.MAX_VALUE - ${a}, ${a+b}); } catch (ArithmeticException ignored) {}. What is result?`, x, 'The exact addition exceeds Integer.MAX_VALUE and throws before assigning anything.', [a+b,2147483647,-2147483648+b-1]),
  },
  SQL: {
    2: (x,a,b) => n(`In audit ${x}, table A contains ${a} rows with key 1 and ${b} with key 2. B has ${b} rows with key 1 and none with key 2. How many rows result from A LEFT JOIN B ON A.key = B.key?`, a*b+b, 'Key 1 contributes every matching pair. Each unmatched key-2 row still contributes one.', [a*b,a+b,a*b+1]),
    7: (x,a,b) => n(`For report ${x}, ordered scores [${a}, ${a}, ${a+b}, ${a+b+1}] are processed with DENSE_RANK() OVER (ORDER BY score). What rank does the largest score get?`, 3, 'Dense ranks number distinct score groups 1, 2, 3 with no gaps.', [1,2,4]),
  },
  Aptitude: {
    4: (x,a,b) => n(`An item marked ₹${100*x} receives a ${a}% discount. Then ${b}% tax applies to the discounted amount. What is the final price in rupees?`, Number((x*(100-a)*(100+b)/100).toFixed(2)), 'Apply (100−a)/100 to the price first; apply tax multiplier (100+b)/100 to that result.', [100*x,x*(100-a),x*(100+b)]),
    8: (x,a,b) => n(`A shop originally makes ${x} deliveries daily. For the next ${a} days it makes ${b} additional deliveries each day, then drops to ${x-1} per day for another ${b} days. What is its total over those periods?`, a*(x+b)+b*(x-1), 'Compute each period’s deliveries as daily rate times days and add them.', [(a+b)*x,(a+b)*(x+b),a*x+b*(x-1)]),
  },
  Reasoning: {
    2: (x,a,b) => n(`From a start point, a walker goes ${x} metres east, ${b} north, ${x-a} west and ${b} south. What is the straight-line distance from the start, in metres?`, a, 'North and south cancel; the walker is only a metres east of the start.', [b,x,x-a]),
    5: (x,a,b) => c(`Nobody who misses assessment ${x} gets a pass. Ravi got a pass. Which must be true?`, 'Ravi did not miss the assessment.', ['Ravi got the highest score.','Everyone who attended passed.','Ravi was the only person who passed.'], 'Passing rules out missing the assessment, but tells us nothing about score rank or others.'),
  },
  Web: {
    2: (x,a,b) => n(`A CSS box has box-sizing: border-box, width: ${x + 30}px, horizontal padding ${a}px per side and ${b}px border per side. What is the content width in px?`, x+30-2*a-2*b, 'Border-box width already includes the padding and borders, so subtract both sides of each.', [x+30,x+30+2*a+2*b,x+30-a-b]),
    8: (x,a,b) => c(`A fetch for /offers/${x} resolves with HTTP 404 and there is no network failure. What happens when the caller awaits fetch() without throwing manually?`, 'It resolves to a Response whose ok is false.', ['It rejects automatically for any HTTP status outside 200–299.','It resolves to undefined with no response.','It resolves to a Response whose ok is true.'], 'HTTP errors still yield a fetch Response; callers must inspect ok or status.'),
  },
  DBMS: {
    4: (x,a,b) => c(`Report transaction T${x} reads the same row twice. Between reads another transaction updates that row and commits. The second read returns a different committed value. What happened?`, 'Non-repeatable read', ['Dirty read','Deadlock','A phantom insertion only'], 'A non-repeatable read observes different committed values for the same row between two reads.'),
    6: (x,a,b) => c(`In ledger ${x}, one transaction reads 100 and adds 10, while another independently reads 100 and adds 20. Both save their computed values without detecting the conflict. Final balance is 120 rather than 130. Which anomaly occurred?`, 'Lost update', ['Dirty read','Phantom read','Deadlock'], 'The second write overwrote the first transaction’s update calculated from the same earlier value.'),
  },
  'Operating Systems': {
    0: (x,a,b) => n(`One CPU has no other jobs. P${x} arrives at time 0 with burst ${a+b} ms; P${x+a} arrives at ${a} ms with burst ${b} ms. Under nonpreemptive FCFS, what is the second job’s wait in ms?`, b, 'The first finishes at a+b; the second arrived at a, so its wait is b.', [a+b,a,0]),
    4: (x,a,b) => n(`A round-robin scheduler starts with P${x}, then P${x+a} at time 0. Their CPU bursts are ${2*a} ms and ${a} ms; the quantum is ${a} ms. Ignoring overhead, when in ms does the first job finish?`, 3*a, 'The first and second each get one quantum before the first gets its final quantum.', [a,2*a,4*a]),
  },
  Networking: {
    1: (x,a,b) => n(`A payload of ${x*8} bytes must be split into frames carrying at most ${a+b} payload bytes each. Each frame needs a ${b} byte header. What total number of bytes are sent, including all headers?`, x*8+Math.ceil(x*8/(a+b))*b, 'Take the ceiling of payload divided by payload capacity, then add one header for every frame.', [x*8,x*8+b,x*8+Math.floor(x*8/(a+b))*b]),
    3: (x,a,b) => n(`A link has a ${a} ms one-way propagation delay and sends ${x*b} bits for a request at ${b} bits/ms. There is also a ${b} ms server processing delay. Ignoring reply transmission time but not reply propagation, what is elapsed time in ms?`, x+2*a+b, 'Add the request’s serialization time, two propagation legs and server processing time.', [x+a+b,x+2*a,2*x+2*a+b]),
  },
};

export function subjectLevel(subject, level) {
  if (!Object.hasOwn(tracks, subject) || !Number.isInteger(level) || level < 1 || level > 50) return [];
  const templates = tracks[subject];
  const slug = subject.toLowerCase().replaceAll(' ', '-');
  return Array.from({length:30}, (_,i)=>{
    const skill = (i + level - 1) % templates.length;
    const round = Math.floor(i / templates.length);
    // Inputs vary across levels; the three rounds increase the size of a case.
    const x = 20 + level + round * 51;
    const a = 3 + ((level + round * 3 + skill) % (level < 16 ? 5 : level < 34 ? 8 : 11));
    const b = 2 + ((level * 2 + round + skill) % 8);
    const variation = level >= 32 || (level >= 16 && round === 2) ? stretch[subject]?.[skill] : null;
    const [question,right,misses,explanation] = (variation || templates[skill])(x,a,b);
    const id = `subject-${slug}-${level}-${i+1}`;
    let hash = 2166136261;
    for (const ch of id) hash = Math.imul(hash ^ ch.charCodeAt(0), 16777619);
    const answer = (hash >>> 8) & 3;
    const options = misses.slice();
    options.splice(answer,0,right);
    return {id,subject,question,options,answer,explanation};
  });
}
