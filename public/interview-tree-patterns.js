// Original interview practice fixtures. Each case is [stdin, expected stdout].
// Independent reference checks live in tests/, not in the client bundle.
const nil = -1000000000
const missingRank = -1000000001
const encoding = 'Tree tokens use compact breadth-first order: start with the root, then read a left token and a right token for each present node in queue order. Use -1000000000 for a missing child. Missing nodes do not enter the queue or take child tokens of their own. Omitted trailing child tokens are missing. A tree with no tokens (or a single -1000000000) is empty. All actual node values are integers from -1000 through 1000.'
const plain = 'Input: N (0 ≤ N ≤ 256) followed by exactly N whitespace-separated signed integers encoding the tree. ' + encoding
const withField = (field, domain) => `Input: N (1 ≤ N ≤ 256) followed by exactly N whitespace-separated signed integers. The first of those N integers is ${field} (${domain}); the remaining N−1 integers encode the tree. ${encoding}`
const sample = (items, answer) => [items.length + (items.length ? '\n' + items.join(' ') : ''), String(answer)]

export const treePatterns = [
  {
    id: 2000,
    title: 'Longest Way Down',
    topic: 'Trees',
    level: 'Easy',
    task: 'For a binary tree, print its height: the largest number of edges on a path from its root to any leaf. A single node has height 0; an empty tree has height -1.',
    format: plain + ' Output: the height as one integer.',
    hint: 'After decoding the tree, use the taller child subtree to determine the height of its parent.',
    cases: [
      sample([8,4,12,nil,6,10,16], 2),
      sample([], -1),
      sample([-7], 0),
      sample([1,nil,2,nil,3,nil,4], 3),
      sample([10,8,11,7,nil,nil,13,6], 3)
    ]
  },
  {
    id: 2001,
    title: 'Left-Leaf Ledger',
    topic: 'Trees',
    level: 'Easy',
    task: 'Add the values of all nodes that are both leaves and immediate left children of their parents. A leaf has no children. A root has no parent, so an isolated root does not count. Keep negative values in the sum; print 0 if no nodes qualify.',
    format: plain + ' Output: the sum as one integer.',
    hint: 'When visiting a node, retain whether it was reached from its parent on the left or the right.',
    cases: [
      sample([9,4,12,nil,6,-3,15], -3),
      sample([], 0),
      sample([5], 0),
      sample([1,-4,7], -4),
      sample([5,2,8,1,nil,6,9], 7)
    ]
  },
  {
    id: 2002,
    title: 'Strongest Floor',
    topic: 'Trees',
    level: 'Medium',
    task: 'Treat nodes with the same depth as a floor and sum their signed values. Print the depth of the floor with the greatest total. The root is at depth 0. If totals tie, print the smaller depth. Print -1 if the tree is empty.',
    format: plain + ' Output: the selected depth as one integer.',
    hint: 'Process a queue one complete floor at a time. A floor with a negative total can still be the best.',
    cases: [
      sample([1,3,2,-1,0,5,-2], 1),
      sample([], -1),
      sample([-9,-6,-8], 0),
      sample([8,3,5,1], 0),
      sample([-4,-3,2,10,7,0,1], 2)
    ]
  },
  {
    id: 2003,
    title: 'Two Ends of the Trail',
    topic: 'Trees',
    level: 'Medium',
    task: 'Find the most edges on a simple path between any two nodes in the binary tree. You can follow parent-child links in either direction. The path need not pass through the root. An empty or single-node tree has diameter 0.',
    format: plain + ' Output: the diameter in edges as one integer.',
    hint: 'At each node, consider joining the deepest path in its left subtree to the deepest path in its right subtree.',
    cases: [
      sample([1,2,3,4,5], 3),
      sample([], 0),
      sample([7], 0),
      sample([1,nil,2,nil,3,nil,4,nil,5], 4),
      sample([8,5,nil,3,7,2,nil,nil,9,1,nil,nil,10], 6)
    ]
  },
  {
    id: 2004,
    title: 'Best Trail Total',
    topic: 'Trees',
    level: 'Hard',
    task: 'Choose a nonempty simple path in a binary tree and print the largest possible sum of its node values. The endpoints may be any nodes, including the same node. You may traverse parent-child links in either direction, visit each node at most once, and choose a path that never touches the root. For an empty tree print 0.',
    format: plain + ' Output: the largest path sum as one integer.',
    hint: 'Distinguish the best path that can extend upward from a node from the best path that joins both of its child branches.',
    cases: [
      sample([-10,9,20,nil,nil,15,7], 42),
      sample([], 0),
      sample([-8,-12,-3], -3),
      sample([2,-1,4,3,nil,-5,6], 14),
      sample([-1,0,-2], 0)
    ]
  },
  {
    id: 2005,
    title: 'Target-Sum Descents',
    topic: 'Trees',
    level: 'Hard',
    task: 'Count nonempty paths whose signed node values sum to the target. A path may start anywhere but can only go from a parent to one of its children at each step. A single matching node is a path. Distinct start or end nodes define different paths, even when their values or sums match. An empty tree has 0 matching paths.',
    format: withField('the target sum', '-1000000 through 1000000') + ' Output: the path count as one integer.',
    hint: 'Think about the running sum along one branch. What earlier prefix sum would make the intervening path equal to the target? Forget branch-local state when you backtrack.',
    cases: [
      sample([7,4,3,5,1,2,-2,nil], 2),
      sample([5], 0),
      sample([0,0,0,0], 5),
      sample([-5,-2,-3,1,-3], 1),
      sample([3,1,2,2,1,1,1], 5)
    ]
  },
  {
    id: 2006,
    title: 'Check the Whole BST',
    topic: 'BST',
    level: 'Medium',
    task: 'Check whether a binary tree is a strict binary search tree. Every value in a node’s left subtree must be less than the node’s value; every value in its right subtree must be greater. Duplicate values therefore make the tree invalid. Print 1 for a valid BST, including the empty tree, or 0 otherwise.',
    format: plain + ' Output: one integer, 1 or 0.',
    hint: 'Checking only immediate children can miss a violation. An ancestor can constrain the allowed values far below it.',
    cases: [
      sample([8,4,12,2,6,10,14], 1),
      sample([], 1),
      sample([7,3,9,nil,8], 0),
      sample([0,-2,4,nil,0], 0),
      sample([5,nil,7,6,10], 1)
    ]
  },
  {
    id: 2007,
    title: 'The BST Rank Lookup',
    topic: 'BST',
    level: 'Medium',
    task: 'Given a valid strict binary search tree, print its kth smallest value, with k = 1 meaning the smallest. Print -1000000001 if the tree contains fewer than k nodes, including when it is empty. This output marker is not a possible node value.',
    format: withField('k', '1 through 256') + ' All actual node values are distinct and form a valid strict BST. Output: one integer.',
    hint: 'Find a traversal order that visits a BST’s values in ascending order, and stop when you reach rank k.',
    cases: [
      sample([3,8,4,12,2,6,10,14], 6),
      sample([1], missingRank),
      sample([1,-20], -20),
      sample([5,0,-2,4,-3,-1,2,7], 2),
      sample([4,3,1,5], missingRank)
    ]
  }
]
