const fixture = (payload, expected) => [
  `${payload.length}\n${payload.join(' ')}\n`,
  String(expected),
];

const envelope = payload => `Read N, then exactly N integers (1 ≤ N ≤ 256) across whitespace. ${payload} Print one integer.`;
const simple = 'Vertices are numbered 0 through V−1; 1 ≤ V ≤ 50. M is nonnegative. Edges have distinct endpoints and no unordered pair is repeated.';
const directed = 'Vertices are numbered 0 through V−1; 1 ≤ V ≤ 50. M is nonnegative. No ordered pair repeats, but a self-loop is allowed.';

export const graphPatterns = [
  {
    id: 2100, title: 'Fewest Station Hops', topic: 'Graphs', level: 'Easy',
    task: 'Station links can be used both ways. Print the minimum number of links needed to travel from station S to T, or −1 if no route exists. A trip from a station to itself takes 0 hops.',
    format: envelope(`The payload is V M S T followed by M pairs u v, one bidirectional edge per pair; N = 4 + 2M. S and T are valid vertices. ${simple}`),
    hint: 'Explore by increasing number of hops using a queue. Mark a station when you enqueue it, not when you remove it.',
    cases: [
      fixture([5,5,0,4, 0,1,1,2,2,3,3,4,0,3],2),
      fixture([4,2,0,3, 0,1,2,3],-1),
      fixture([1,0,0,0],0),
      fixture([5,3,2,4, 3,2,0,1,4,3],2),
      fixture([4,3,3,0, 0,3,0,1,1,3],1),
    ],
  },
  {
    id: 2101, title: 'Disconnected Study Groups', topic: 'Graphs', level: 'Easy',
    task: 'Each pair indicates that two students can exchange notes. Any student can also pass notes onward through their links. Count the connected groups, including isolated students.',
    format: envelope(`The payload is V M followed by M pairs u v, one bidirectional edge per pair; N = 2 + 2M. ${simple}`),
    hint: 'Every traversal from an unvisited student discovers one entire group. Loop over all students, not just those listed in edges.',
    cases: [
      fixture([7,4, 0,1,1,2,2,0,3,4],4),
      fixture([5,0],5),
      fixture([1,0],1),
      fixture([5,4, 1,4,0,3,3,2,2,1],1),
      fixture([6,2, 5,0,2,4],4),
    ],
  },
  {
    id: 2102, title: 'Closed Trail Detector', topic: 'Graphs', level: 'Medium',
    task: 'Print 1 if the bidirectional trail network contains a cycle, otherwise print 0. A cycle returns to its starting vertex using at least three distinct edges and repeats no other vertex.',
    format: envelope(`The payload is V M followed by M pairs u v, one bidirectional edge per pair; N = 2 + 2M. ${simple}`),
    hint: 'In an undirected traversal, an already visited neighbor indicates a cycle only if it is not the edge back to the current vertex’s parent.',
    cases: [
      fixture([6,5, 0,1,1,2,2,3,3,0,4,5],1),
      fixture([6,5, 0,1,0,2,0,3,3,4,4,5],0),
      fixture([4,3, 1,2,2,3,3,1],1),
      fixture([5,2, 0,2,3,4],0),
      fixture([1,0],0),
    ],
  },
  {
    id: 2103, title: 'Longest Dependency Chain', topic: 'Graphs', level: 'Hard',
    task: 'A directed edge u → v means u must run before v. If the dependency graph contains any directed cycle, print −1. Otherwise print the largest number of tasks on a directed path. A path consisting of one isolated task counts as 1.',
    format: envelope(`The payload is V M followed by M pairs u v, one directed edge per pair; N = 2 + 2M. ${directed}`),
    hint: 'Use indegrees to process tasks in topological order. Track the best path ending at each task, and compare the processed count with V.',
    cases: [
      fixture([6,6, 2,0,0,1,2,3,3,4,4,5,1,5],4),
      fixture([4,0],1),
      fixture([6,4, 0,1,1,2,4,5,5,4],-1),
      fixture([1,1, 0,0],-1),
      fixture([5,4, 0,1,1,2,2,3,3,4],5),
    ],
  },
  {
    id: 2104, title: 'Live Team Size Queries', topic: 'Graphs', level: 'Medium',
    task: 'Start with V separate teams of one person. Process operations in order. A merge joins the teams containing its two listed people; merging an already joined pair does nothing. A query reads the current size of the team containing a person. Print the sum of all query answers, or 0 if there are no queries.',
    format: envelope('The payload is V Q followed by Q triples (op, u, v); N = 2 + 3Q. People are numbered 0 through V−1; 1 ≤ V ≤ 70. Q is nonnegative. For op = 0, u and v are valid people to merge (they may be equal). For op = 1, u is the queried person and v = −1. No other op values occur.'),
    hint: 'A disjoint-set union structure can keep component size at each root. Only add sizes when two different roots merge.',
    cases: [
      fixture([5,7, 1,0,-1,0,0,1,1,1,-1,0,1,2,1,0,-1,0,0,2,1,2,-1],9),
      fixture([4,4, 0,1,2,0,0,3,1,2,-1,1,0,-1],4),
      fixture([1,3, 1,0,-1,0,0,0,1,0,-1],2),
      fixture([3,2, 0,0,1,0,1,2],0),
      fixture([7,6, 0,1,4,0,2,3,0,3,4,1,1,-1,1,5,-1,1,2,-1],9),
    ],
  },
  {
    id: 2105, title: 'Two-Shift Assignment', topic: 'Graphs', level: 'Medium',
    task: 'Each conflict pair must be assigned to opposite shifts. Print 1 if every worker can be assigned one of two shifts without violating any pair, otherwise print 0. Either shift may be empty.',
    format: envelope(`The payload is V M followed by M pairs u v, one undirected conflict per pair; N = 2 + 2M. ${simple}`),
    hint: 'Assign opposite colors to neighbors and restart from each uncolored vertex. A same-color conflict prevents a valid assignment.',
    cases: [
      fixture([4,4, 0,1,1,2,2,3,3,0],1),
      fixture([4,3, 1,2,2,3,3,1],0),
      fixture([4,0],1),
      fixture([5,5, 0,1,1,2,2,3,3,4,4,0],0),
      fixture([6,4, 0,1,0,2,0,3,4,5],1),
    ],
  },
  {
    id: 2106, title: 'Survey Separate Islands', topic: 'Graphs', level: 'Medium',
    task: 'A survey encodes land as 1 and water as 0. Print the number of islands. Two land cells connect only if they share an edge; touching at a corner does not count.',
    format: envelope('The payload is R C followed by R×C cells in row-major order (all columns of the first row, then the next row); N = 2 + R×C. 1 ≤ R,C ≤ 15, and each cell is 0 or 1.'),
    hint: 'Traverse from every unvisited land cell using four neighbors, with explicit row and column bounds.',
    cases: [
      fixture([3,4, 1,1,0,1, 0,1,0,0, 1,0,1,1],4),
      fixture([2,2, 1,0, 0,1],2),
      fixture([2,3, 0,0,0, 0,0,0],0),
      fixture([1,6, 1,1,0,1,0,1],3),
      fixture([3,3, 1,1,1, 1,0,1, 1,1,1],1),
    ],
  },
  {
    id: 2107, title: 'Minimum Delivery Toll', topic: 'Graphs', level: 'Hard',
    task: 'Directed roads have nonnegative integer tolls. Print the smallest total toll from depot S to destination T, or −1 if T is unreachable. S = T costs 0.',
    format: envelope(`The payload is V M S T followed by M triples u v w, one directed road with toll w per triple; N = 4 + 3M. S and T are valid vertices. 0 ≤ w ≤ 1,000. ${directed}`),
    hint: 'Keep best-known costs and relax outgoing edges in ascending cost order. With nonnegative tolls, Dijkstra’s algorithm can use a min-priority queue.',
    cases: [
      fixture([5,6,0,4, 0,4,30,0,1,4,1,4,10,1,2,0,2,3,3,3,4,2],9),
      fixture([3,2,2,0, 0,1,5,1,2,4],-1),
      fixture([1,0,0,0],0),
      fixture([4,5,0,3, 0,1,9,0,2,2,2,1,0,1,3,1,2,3,5],3),
      fixture([4,4,0,3, 0,0,0,0,1,0,1,2,0,2,3,0],0),
    ],
  },
];
