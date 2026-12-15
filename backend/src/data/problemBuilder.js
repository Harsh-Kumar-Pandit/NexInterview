export const DSA_CATEGORIES = [
  "Arrays & Hashing",
  "Strings",
  "Two Pointers & Sliding Window",
  "Binary Search",
  "Linked Lists",
  "Stacks & Queues",
  "Recursion & Backtracking",
  "Trees & BST",
  "Heaps & Greedy",
  "Graphs",
  "Dynamic Programming",
  "Tries & Bit Manipulation",
];

const JS_HELPERS = {
  list: `class ListNode {
  constructor(val = 0, next = null) {
    this.val = val;
    this.next = next;
  }
}

function buildList(arr) {
  const dummy = new ListNode(0);
  let cur = dummy;
  for (const v of arr) {
    cur.next = new ListNode(v);
    cur = cur.next;
  }
  return dummy.next;
}

function listToArray(head) {
  const out = [];
  let cur = head;
  let steps = 0;
  while (cur && steps < 1000) {
    out.push(cur.val);
    cur = cur.next;
    steps++;
  }
  return out;
}

function buildCycleList(arr, pos) {
  const nodes = arr.map((v) => new ListNode(v));
  for (let i = 0; i + 1 < nodes.length; i++) nodes[i].next = nodes[i + 1];
  if (pos >= 0 && pos < nodes.length && nodes.length > 0) {
    nodes[nodes.length - 1].next = nodes[pos];
  }
  return nodes[0] || null;
}

class RandomNode {
  constructor(val = 0, next = null, random = null) {
    this.val = val;
    this.next = next;
    this.random = random;
  }
}

function buildRandomList(pairs) {
  const nodes = pairs.map(([v]) => new RandomNode(v));
  for (let i = 0; i + 1 < nodes.length; i++) nodes[i].next = nodes[i + 1];
  for (let i = 0; i < pairs.length; i++) {
    const r = pairs[i][1];
    nodes[i].random = r === null ? null : nodes[r];
  }
  return nodes[0] || null;
}

function randomListToPairs(head) {
  const idxMap = new Map();
  const arr = [];
  let cur = head;
  while (cur) {
    idxMap.set(cur, arr.length);
    arr.push(cur);
    cur = cur.next;
  }
  return arr.map((n) => [n.val, n.random ? idxMap.get(n.random) : null]);
}
`,
  tree: `class TreeNode {
  constructor(val = 0, left = null, right = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

function buildTree(arr) {
  if (!arr || arr.length === 0 || arr[0] === null) return null;
  const root = new TreeNode(arr[0]);
  const q = [root];
  let i = 1;
  while (q.length && i < arr.length) {
    const node = q.shift();
    if (i < arr.length && arr[i] !== null) {
      node.left = new TreeNode(arr[i]);
      q.push(node.left);
    }
    i++;
    if (i < arr.length && arr[i] !== null) {
      node.right = new TreeNode(arr[i]);
      q.push(node.right);
    }
    i++;
  }
  return root;
}

function treeToArray(root) {
  if (!root) return [];
  const res = [];
  const q = [root];
  while (q.length) {
    const node = q.shift();
    if (node) {
      res.push(node.val);
      q.push(node.left);
      q.push(node.right);
    } else {
      res.push(null);
    }
  }
  while (res.length && res[res.length - 1] === null) res.pop();
  return res;
}

function findTreeNode(root, val) {
  if (!root) return null;
  if (root.val === val) return root;
  return findTreeNode(root.left, val) || findTreeNode(root.right, val);
}
`,
  graph: `class Node {
  constructor(val = 0, neighbors = []) {
    this.val = val;
    this.neighbors = neighbors;
  }
}

function buildGraph(adjList) {
  if (!adjList || !adjList.length) return null;
  const nodes = adjList.map((_, idx) => new Node(idx + 1));
  for (let i = 0; i < adjList.length; i++) {
    nodes[i].neighbors = adjList[i].map((n) => nodes[n - 1]);
  }
  return nodes[0];
}

function graphToAdj(node) {
  if (!node) return [];
  const map = new Map();
  const q = [node];
  map.set(node.val, node);
  while (q.length) {
    const cur = q.shift();
    for (const nb of cur.neighbors) {
      if (!map.has(nb.val)) {
        map.set(nb.val, nb);
        q.push(nb);
      }
    }
  }
  const size = map.size;
  const out = [];
  for (let i = 1; i <= size; i++) {
    out.push((map.get(i)?.neighbors || []).map((n) => n.val));
  }
  return out;
}
`,
  collection: `function normIntArr(a) {
  return [...a].sort((x, y) => x - y);
}
function norm2DInt(arr) {
  return arr
    .map((x) => [...x].sort((a, b) => a - b))
    .sort((a, b) => {
      for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] !== b[i]) return a[i] - b[i];
      return a.length - b.length;
    });
}
function normPerm(arr) {
  return arr
    .map((x) => [...x])
    .sort((a, b) => {
      for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] !== b[i]) return a[i] - b[i];
      return a.length - b.length;
    });
}
function normStrList(arr) {
  return [...arr].sort();
}
function normBoards(arr) {
  return [...arr].sort((a, b) => {
    const sa = a.join("|"), sb = b.join("|");
    return sa < sb ? -1 : sa > sb ? 1 : 0;
  });
}
`,
};

const PY_HELPERS = {
  list: `from collections import deque

class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

def buildList(arr):
    dummy = ListNode(0)
    cur = dummy
    for v in arr:
        cur.next = ListNode(v)
        cur = cur.next
    return dummy.next

def listToArray(head):
    out = []
    cur = head
    steps = 0
    while cur and steps < 1000:
        out.append(cur.val)
        cur = cur.next
        steps += 1
    return out

def buildCycleList(arr, pos):
    nodes = [ListNode(v) for v in arr]
    for i in range(len(nodes) - 1):
        nodes[i].next = nodes[i + 1]
    if 0 <= pos < len(nodes) and nodes:
        nodes[-1].next = nodes[pos]
    return nodes[0] if nodes else None

class RandomNode:
    def __init__(self, val=0, next=None, random=None):
        self.val = val
        self.next = next
        self.random = random

def buildRandomList(pairs):
    nodes = [RandomNode(v) for v, _ in pairs]
    for i in range(len(nodes) - 1):
        nodes[i].next = nodes[i + 1]
    for i, (_, r) in enumerate(pairs):
        nodes[i].random = None if r is None else nodes[r]
    return nodes[0] if nodes else None

def randomListToPairs(head):
    idx_map = {}
    arr = []
    cur = head
    while cur:
        idx_map[id(cur)] = len(arr)
        arr.append(cur)
        cur = cur.next
    return [[n.val, None if n.random is None else idx_map[id(n.random)]] for n in arr]
`,
  tree: `from collections import deque

class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def buildTree(arr):
    if not arr or arr[0] is None:
        return None
    root = TreeNode(arr[0])
    q = deque([root])
    i = 1
    while q and i < len(arr):
        node = q.popleft()
        if i < len(arr) and arr[i] is not None:
            node.left = TreeNode(arr[i])
            q.append(node.left)
        i += 1
        if i < len(arr) and arr[i] is not None:
            node.right = TreeNode(arr[i])
            q.append(node.right)
        i += 1
    return root

def treeToArray(root):
    if not root:
        return []
    res = []
    q = deque([root])
    while q:
        node = q.popleft()
        if node:
            res.append(node.val)
            q.append(node.left)
            q.append(node.right)
        else:
            res.append(None)
    while res and res[-1] is None:
        res.pop()
    return res

def findTreeNode(root, val):
    if not root:
        return None
    if root.val == val:
        return root
    return findTreeNode(root.left, val) or findTreeNode(root.right, val)
`,
  graph: `from collections import deque

class Node:
    def __init__(self, val=0, neighbors=None):
        self.val = val
        self.neighbors = neighbors if neighbors is not None else []

def buildGraph(adjList):
    if not adjList:
        return None
    nodes = [Node(i + 1) for i in range(len(adjList))]
    for i, nbrs in enumerate(adjList):
        nodes[i].neighbors = [nodes[n - 1] for n in nbrs]
    return nodes[0]

def graphToAdj(node):
    if not node:
        return []
    seen = {node.val: node}
    q = deque([node])
    while q:
        cur = q.popleft()
        for nb in cur.neighbors:
            if nb.val not in seen:
                seen[nb.val] = nb
                q.append(nb)
    return [[nb.val for nb in seen[i].neighbors] for i in range(1, len(seen) + 1)]
`,
  collection: `def normIntArr(a):
    return sorted(a)

def norm2DInt(arr):
    return sorted([sorted(x) for x in arr])

def normPerm(arr):
    return sorted([list(x) for x in arr])

def normStrList(arr):
    return sorted(arr)

def normBoards(arr):
    return sorted([list(b) for b in arr], key=lambda b: "|".join(b))
`,
};

const JAVA_HELPERS = {
  list: `    static class ListNode {
        int val;
        ListNode next;
        ListNode(int v) { val = v; }
    }
    static ListNode buildList(int[] arr) {
        ListNode dummy = new ListNode(0), cur = dummy;
        for (int v : arr) { cur.next = new ListNode(v); cur = cur.next; }
        return dummy.next;
    }
    static String listToStr(ListNode head) {
        StringBuilder sb = new StringBuilder("[");
        int steps = 0;
        while (head != null && steps < 1000) {
            if (steps > 0) sb.append(",");
            sb.append(head.val);
            head = head.next;
            steps++;
        }
        return sb.append("]").toString();
    }
    static ListNode buildCycleList(int[] arr, int pos) {
        if (arr.length == 0) return null;
        ListNode[] nodes = new ListNode[arr.length];
        for (int i = 0; i < arr.length; i++) nodes[i] = new ListNode(arr[i]);
        for (int i = 0; i + 1 < arr.length; i++) nodes[i].next = nodes[i + 1];
        if (pos >= 0 && pos < arr.length) nodes[arr.length - 1].next = nodes[pos];
        return nodes[0];
    }
    static class RandomNode {
        int val;
        RandomNode next, random;
        RandomNode(int v) { val = v; }
    }
    static RandomNode buildRandomList(int[][] pairs) {
        if (pairs.length == 0) return null;
        RandomNode[] nodes = new RandomNode[pairs.length];
        for (int i = 0; i < pairs.length; i++) nodes[i] = new RandomNode(pairs[i][0]);
        for (int i = 0; i + 1 < pairs.length; i++) nodes[i].next = nodes[i + 1];
        for (int i = 0; i < pairs.length; i++) {
            int r = pairs[i][1];
            nodes[i].random = (r < 0) ? null : nodes[r];
        }
        return nodes[0];
    }
    static String randomListToStr(RandomNode head) {
        Map<RandomNode, Integer> map = new IdentityHashMap<>();
        List<RandomNode> list = new ArrayList<>();
        for (RandomNode cur = head; cur != null; cur = cur.next) { map.put(cur, list.size()); list.add(cur); }
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < list.size(); i++) {
            if (i > 0) sb.append(",");
            RandomNode r = list.get(i).random;
            sb.append("[").append(list.get(i).val).append(",").append(r == null ? "null" : map.get(r)).append("]");
        }
        return sb.append("]").toString();
    }
`,
  tree: `    static class TreeNode {
        int val;
        TreeNode left, right;
        TreeNode(int v) { val = v; }
    }
    static TreeNode buildTree(Integer[] arr) {
        if (arr == null || arr.length == 0 || arr[0] == null) return null;
        TreeNode root = new TreeNode(arr[0]);
        Queue<TreeNode> q = new LinkedList<>();
        q.offer(root);
        int i = 1;
        while (!q.isEmpty() && i < arr.length) {
            TreeNode node = q.poll();
            if (i < arr.length && arr[i] != null) { node.left = new TreeNode(arr[i]); q.offer(node.left); }
            i++;
            if (i < arr.length && arr[i] != null) { node.right = new TreeNode(arr[i]); q.offer(node.right); }
            i++;
        }
        return root;
    }
    static String treeToStr(TreeNode root) {
        if (root == null) return "[]";
        List<String> res = new ArrayList<>();
        Queue<TreeNode> q = new LinkedList<>();
        q.offer(root);
        while (!q.isEmpty()) {
            TreeNode n = q.poll();
            if (n != null) { res.add(String.valueOf(n.val)); q.offer(n.left); q.offer(n.right); }
            else res.add("null");
        }
        while (!res.isEmpty() && res.get(res.size() - 1).equals("null")) res.remove(res.size() - 1);
        return "[" + String.join(",", res) + "]";
    }
    static TreeNode findTreeNode(TreeNode root, int val) {
        if (root == null) return null;
        if (root.val == val) return root;
        TreeNode l = findTreeNode(root.left, val);
        return l != null ? l : findTreeNode(root.right, val);
    }
`,
  graph: `    static class Node {
        public int val;
        public List<Node> neighbors;
        public Node(int v) { val = v; neighbors = new ArrayList<>(); }
    }
    static Node buildGraph(int[][] adj) {
        if (adj.length == 0) return null;
        Node[] nodes = new Node[adj.length];
        for (int i = 0; i < adj.length; i++) nodes[i] = new Node(i + 1);
        for (int i = 0; i < adj.length; i++) {
            for (int nb : adj[i]) nodes[i].neighbors.add(nodes[nb - 1]);
        }
        return nodes[0];
    }
    static String graphToStr(Node node) {
        if (node == null) return "[]";
        Map<Integer, Node> map = new HashMap<>();
        Queue<Node> q = new LinkedList<>();
        map.put(node.val, node);
        q.offer(node);
        while (!q.isEmpty()) {
            Node cur = q.poll();
            for (Node nb : cur.neighbors) {
                if (!map.containsKey(nb.val)) { map.put(nb.val, nb); q.offer(nb); }
            }
        }
        StringBuilder sb = new StringBuilder("[");
        for (int i = 1; i <= map.size(); i++) {
            if (i > 1) sb.append(",");
            sb.append("[");
            List<Node> nbrs = map.get(i).neighbors;
            for (int j = 0; j < nbrs.size(); j++) {
                if (j > 0) sb.append(",");
                sb.append(nbrs.get(j).val);
            }
            sb.append("]");
        }
        return sb.append("]").toString();
    }
`,
  collection: `    static String normIntArr(int[] a) {
        int[] c = a.clone();
        Arrays.sort(c);
        return Arrays.toString(c).replace(" ", "");
    }
    static String norm2DInt(List<List<Integer>> arr) {
        List<List<Integer>> c = new ArrayList<>();
        for (List<Integer> x : arr) { List<Integer> y = new ArrayList<>(x); Collections.sort(y); c.add(y); }
        c.sort((a, b) -> {
            for (int i = 0; i < Math.min(a.size(), b.size()); i++) if (!a.get(i).equals(b.get(i))) return Integer.compare(a.get(i), b.get(i));
            return Integer.compare(a.size(), b.size());
        });
        return c.toString().replace(" ", "");
    }
    static String normPerm(List<List<Integer>> arr) {
        List<List<Integer>> c = new ArrayList<>();
        for (List<Integer> x : arr) c.add(new ArrayList<>(x));
        c.sort((a, b) -> {
            for (int i = 0; i < Math.min(a.size(), b.size()); i++) if (!a.get(i).equals(b.get(i))) return Integer.compare(a.get(i), b.get(i));
            return Integer.compare(a.size(), b.size());
        });
        return c.toString().replace(" ", "");
    }
    static String normStrList(List<String> arr) {
        List<String> c = new ArrayList<>(arr);
        Collections.sort(c);
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < c.size(); i++) {
            if (i > 0) sb.append(",");
            sb.append("\\"").append(c.get(i)).append("\\"");
        }
        return sb.append("]").toString();
    }
    static String normBoards(List<List<String>> arr) {
        List<List<String>> c = new ArrayList<>(arr);
        c.sort((a, b) -> String.join("|", a).compareTo(String.join("|", b)));
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < c.size(); i++) {
            if (i > 0) sb.append(",");
            sb.append("[");
            for (int j = 0; j < c.get(i).size(); j++) {
                if (j > 0) sb.append(",");
                sb.append("\\"").append(c.get(i).get(j)).append("\\"");
            }
            sb.append("]");
        }
        return sb.append("]").toString();
    }
`,
};

/**
 * Normalizes a problem definition into the exact Problem Mongoose schema document.
 * Generates JS/Python/Java starter code, public/hidden test cases, and expected outputs.
 */
export function buildProblem({
  problemNumber,
  id,
  title,
  difficulty,
  category,
  topics,
  subtopics,
  companies = ["Google", "Amazon", "Meta", "Microsoft"],
  relatedIds = [],
  hints,
  description,
  notes = [],
  constraints,
  helperKind = null,
  isClassDesign = false,
  jsBody,
  pyBody,
  javaBody,
  publicCases,
  hiddenCases,
  editorial,
  source = "curated-100",
}) {
  const jsPrefix = helperKind && JS_HELPERS[helperKind] ? `${JS_HELPERS[helperKind]}\n` : "";
  const pyPrefix = helperKind && PY_HELPERS[helperKind] ? `${PY_HELPERS[helperKind]}\n` : "import json\n\n";
  const javaPrefix = helperKind && JAVA_HELPERS[helperKind] ? `${JAVA_HELPERS[helperKind]}\n` : "";

  const jsSampleLines = publicCases
    .map((c) => `// console.log(${c.jsCall}); // Expected: ${c.output}`)
    .join("\n");

  const pySampleLines = publicCases
    .map((c) => `# print(${c.pyCall})  # Expected: ${c.output}`)
    .join("\n");

  const javaSampleLines = publicCases
    .map((c) => `        // System.out.println(${c.javaCall}); // Expected: ${c.output}`)
    .join("\n");

  const jsStarter = `${jsPrefix}${jsBody.trim()}

/*
Sample test cases (for understanding output)
Write logic only inside the ${isClassDesign ? "class" : "function"}.
Do not remove these Test Cases.
*/
// Test cases (commented out)
${jsSampleLines}`;

  const pyImportJson = pyPrefix.includes("import json") ? "" : "import json\n";
  const pyStarter = `${pyImportJson}${pyPrefix}${pyBody.trim()}


"""
Sample test cases (for understanding output)
Write logic only inside the ${isClassDesign ? "class" : "function"}.
Do not remove these Test Cases.
"""
# Test cases (commented out)
${pySampleLines}`;

  const javaStarter = `import java.util.*;

class Main {
${javaPrefix}${javaBody}

    public static void main(String[] args) {
        /*
        Sample test cases (for understanding output)
        Write logic only inside the ${isClassDesign ? "class" : "method"}.
        Do not remove these Test Cases.
        */
        // Test cases (commented out)
${javaSampleLines}
    }
}`;

  const expectedCombined = publicCases.map((c) => c.output).join("\n");

  const examples = publicCases.map((c) => ({
    input: c.input,
    output: c.output,
    explanation: c.explanation || "",
  }));

  const publicTestCases = publicCases.map((c) => ({
    input: c.input,
    expectedOutput: c.output,
    jsCall: c.jsCall,
    pyCall: c.pyCall,
    javaCall: c.javaCall,
    explanation: c.explanation || "",
  }));

  const hiddenTestCases = hiddenCases.map((c) => ({
    input: c.input,
    expectedOutput: c.output,
    jsCall: c.jsCall,
    pyCall: c.pyCall,
    javaCall: c.javaCall,
    explanation: c.explanation || "",
  }));

  return {
    problemNumber,
    id,
    title,
    difficulty,
    category,
    topics: topics || [category],
    subtopics: subtopics || [],
    companies,
    relatedIds,
    hints,
    description: {
      text: description,
      notes,
    },
    examples,
    constraints,
    starterCode: {
      javascript: jsStarter,
      python: pyStarter,
      java: javaStarter,
    },
    expectedOutput: {
      javascript: expectedCombined,
      python: expectedCombined,
      java: expectedCombined,
    },
    publicTestCases,
    hiddenTestCases,
    editorial,
    isPublished: true,
    source,
  };
}
