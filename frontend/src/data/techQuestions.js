export const TECH_SUBJECTS = [
  "OOP",
  "DBMS",
  "Operating Systems",
  "Computer Networks",
  "SQL",
  "Java",
  "JavaScript",
  "Backend Development",
  "REST APIs",
  "System Design Fundamentals",
];

export const TECH_QUESTIONS = [
  // OOP
  {
    id: "tech-oop-polymorphism",
    subject: "OOP",
    question: "Explain compile-time vs. runtime polymorphism and how each is achieved.",
    difficulty: "Easy",
    shortAnswer:
      "Compile-time polymorphism (method overloading) resolves at compilation based on parameter signatures, while runtime polymorphism (method overriding) dispatches to the actual object's implementation at runtime via dynamic dispatch.",
    detailedExplanation:
      "In statically typed OOP languages like Java or C++, overloading defines multiple methods with the same name but different parameter lists, and the compiler binds the call statically. Overriding redefines a superclass or interface method in a subclass; the JVM/vtable inspects the runtime type of the object instance to invoke the subclass method.",
    practicalExample:
      "A `PaymentProcessor` interface declares `charge(amount)`. `StripeProcessor` and `RazorpayProcessor` override `charge(amount)`. Calling `processor.charge(500)` dispatches dynamically at runtime.",
    followUpQuestions: [
      "Can static or private methods be overridden in Java? Why not?",
      "What is the difference between abstract classes and interfaces in modern Java?",
    ],
  },
  {
    id: "tech-oop-solid",
    subject: "OOP",
    question: "What are the SOLID principles, and which one prevents fragile base-class hierarchies?",
    difficulty: "Medium",
    shortAnswer:
      "SOLID stands for Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, and Dependency Inversion; Liskov Substitution (LSP) and Dependency Inversion (DIP) keep hierarchies safe and decoupled.",
    detailedExplanation:
      "SRP ensures a class has one reason to change. OCP encourages extending behavior via abstractions instead of modifying tested code. LSP requires subtypes to honor the behavioral contract of their base type. ISP splits fat interfaces into focused roles. DIP decouples high-level business logic from concrete low-level implementations.",
    practicalExample:
      "Instead of hardcoding `new OpenRouterClient()` inside an interview controller, inject an `AIProvider` interface so Gemini or a mock provider can be swapped without editing controller logic.",
    followUpQuestions: [
      "Give an example of violating the Liskov Substitution Principle.",
      "When can over-applying SOLID lead to unnecessary boilerplate?",
    ],
  },

  // DBMS
  {
    id: "tech-dbms-acid",
    subject: "DBMS",
    question: "What are ACID properties in a database transaction and how does a DBMS enforce them?",
    difficulty: "Easy",
    shortAnswer:
      "Atomicity (all-or-nothing), Consistency (valid invariants), Isolation (concurrent transactions don't corrupt each other), and Durability (committed data survives crashes).",
    detailedExplanation:
      "Atomicity and Durability are typically enforced via Write-Ahead Logging (WAL) and undo/redo recovery logs. Isolation is enforced through locking (2PL) or Multi-Version Concurrency Control (MVCC). Consistency is guaranteed by schema constraints, triggers, and application invariants across transaction boundaries.",
    practicalExample:
      "In an interview platform, atomically claiming the single participant slot in `joinSession` ensures two candidates clicking Join simultaneously cannot both overwrite `session.participant`.",
    followUpQuestions: [
      "What isolation anomalies do READ COMMITTED vs. SERIALIZABLE prevent?",
      "How does MVCC allow readers not to block writers?",
    ],
  },
  {
    id: "tech-dbms-indexing",
    subject: "DBMS",
    question: "How do B-Tree indexes speed up queries, and what is the cost of adding too many indexes?",
    difficulty: "Medium",
    shortAnswer:
      "B-Tree indexes keep sorted keys in balanced multi-way trees for O(log n) lookups and range scans, at the cost of extra disk/memory storage and slower INSERT/UPDATE/DELETE operations.",
    detailedExplanation:
      "Without an index, queries perform a full collection/table scan in O(n). A B-Tree (or B+Tree) stores sorted pointers so equality and range queries traverse only 3-4 tree levels even for millions of rows. However, every write must update all relevant indexes, increasing write amplification.",
    practicalExample:
      "Adding a unique compound index `{ userId: 1, problemId: 1, language: 1 }` on `Draft` makes autosave lookups O(log n) and prevents duplicate drafts at the database layer.",
    followUpQuestions: [
      "Why does column order matter in a compound index (leftmost prefix rule)?",
      "When would you choose a Hash index or partial index instead of a standard B-Tree?",
    ],
  },

  // Operating Systems
  {
    id: "tech-os-process-thread",
    subject: "Operating Systems",
    question: "Compare processes and threads in terms of memory isolation, context switching, and failure impact.",
    difficulty: "Easy",
    shortAnswer:
      "Processes have isolated virtual address spaces and heavier context switches, while threads share heap/code memory within a process and switch faster—meaning a crash or race condition in one thread can affect the whole process.",
    detailedExplanation:
      "A process owns its own virtual memory page table, file descriptors, and security context, so switching processes requires flushing/updating TLB/page-table state. Threads within the same process share the heap and globals (each keeping its own stack and registers), enabling fast communication but requiring mutexes/semaphores to avoid data races.",
    practicalExample:
      "Judge0 isolates untrusted candidate code inside sandboxed OS processes/containers rather than threads inside the API server so infinite loops or segfaults cannot crash Express.",
    followUpQuestions: [
      "What is a race condition, and how does a mutex differ from a semaphore?",
      "Why does Node.js still handle high I/O concurrency well despite a single JS main thread?",
    ],
  },
  {
    id: "tech-os-deadlock",
    subject: "Operating Systems",
    question: "What are the four Coffman conditions required for a deadlock, and how do systems prevent it?",
    difficulty: "Medium",
    shortAnswer:
      "Deadlock requires Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait. Breaking any one—most commonly Circular Wait via global lock ordering—prevents deadlock.",
    detailedExplanation:
      "If Thread A holds Lock 1 and waits for Lock 2 while Thread B holds Lock 2 and waits for Lock 1, neither can proceed. Enforcing a strict lock acquisition hierarchy (always acquire Lock 1 before Lock 2) eliminates Circular Wait without disabling concurrency.",
    practicalExample:
      "In database transactions updating two user accounts, always locking the lower `userId` row first eliminates transfer deadlocks.",
    followUpQuestions: [
      "What is the difference between deadlock prevention, avoidance (Banker's algorithm), and detection?",
      "How does starvation differ from deadlock?",
    ],
  },

  // Computer Networks
  {
    id: "tech-cn-http-websocket",
    subject: "Computer Networks",
    question: "How do HTTP/REST and WebSockets differ in connection lifecycle, overhead, and real-time use cases?",
    difficulty: "Easy",
    shortAnswer:
      "HTTP is stateless request-response (client initiates every exchange), whereas WebSockets upgrade an HTTP handshake into a persistent, full-duplex TCP connection for low-overhead bidirectional events.",
    detailedExplanation:
      "With standard HTTP/1.1 polling, the client repeatedly sends headers to check for updates. WebSockets start with an `Upgrade: websocket` HTTP request, then keep one TCP socket open so server and client push small binary or JSON frames immediately without repeating HTTP headers.",
    practicalExample:
      "NexInterview uses REST endpoints for creating sessions and saving drafts, while Socket.IO/WebSockets carry real-time Yjs code deltas and cursor awareness.",
    followUpQuestions: [
      "When would Server-Sent Events (SSE) be simpler than WebSockets?",
      "How does the TCP three-way handshake relate to TLS negotiation?",
    ],
  },
  {
    id: "tech-cn-dns-https",
    subject: "Computer Networks",
    question: "Walk through what happens from typing a URL in the browser until the HTTPS response renders.",
    difficulty: "Medium",
    shortAnswer:
      "DNS resolves the domain to an IP, TCP establishes a connection, TLS completes the encrypted handshake, the browser sends an HTTP request, and the server responds with HTML/assets.",
    detailedExplanation:
      "The browser checks local/OS DNS caches before querying recursive resolvers. Once the IP is found, TCP runs SYN -> SYN-ACK -> ACK, followed by TLS 1.3 handshake (exchanging keys and verifying the server certificate). Then the HTTP GET is sent and streamed back.",
    practicalExample:
      "In a Vite + React SPA behind a reverse proxy, the initial `/` request loads `index.html`, which triggers parallel HTTPS fetches for JS chunks and API requests.",
    followUpQuestions: [
      "What role do CDNs and DNS TTLs play in global latency?",
      "Why does HTTPS protect against both eavesdropping and tampering?",
    ],
  },

  // SQL
  {
    id: "tech-sql-joins",
    subject: "SQL",
    question: "Explain INNER JOIN, LEFT JOIN, and how GROUP BY + HAVING differ from WHERE.",
    difficulty: "Easy",
    shortAnswer:
      "INNER JOIN returns matching rows from both tables; LEFT JOIN keeps all left-table rows with NULLs when unmatched. WHERE filters rows before grouping, while HAVING filters aggregated groups.",
    detailedExplanation:
      "SQL executes `FROM/JOIN` -> `WHERE` -> `GROUP BY` -> `HAVING` -> `SELECT` -> `ORDER BY`. Because `WHERE` runs before aggregation, you cannot use `COUNT(*)` or `SUM()` inside `WHERE`; `HAVING` evaluates after `GROUP BY` produces aggregate buckets.",
    practicalExample:
      "To find users with more than 5 solved problems: `SELECT user_id, COUNT(*) FROM submissions WHERE status = 'passed' GROUP BY user_id HAVING COUNT(*) > 5;`",
    followUpQuestions: [
      "How do window functions (`ROW_NUMBER()`, `RANK()`) differ from `GROUP BY`?",
      "What causes an N+1 query problem and how do JOINs or batching fix it?",
    ],
  },
  {
    id: "tech-sql-optimization",
    subject: "SQL",
    question: "How do you diagnose and optimize a slow SQL query in production?",
    difficulty: "Medium",
    shortAnswer:
      "Inspect the execution plan (`EXPLAIN ANALYZE`) to spot sequential scans, missing indexes, or expensive sorts/nested loops, then add targeted indexes or rewrite the query.",
    detailedExplanation:
      "`EXPLAIN ANALYZE` shows estimated vs. actual row counts, index usage, join strategy (hash, merge, nested loop), and time spent per operator. Common fixes include adding covering/composite indexes, avoiding `SELECT *`, replacing `OFFSET` pagination with keyset/cursor pagination, and eliminating non-sargable predicates (`WHERE YEAR(created_at) = 2026`).",
    practicalExample:
      "Changing `WHERE LOWER(email) = ...` to store normalized lowercase emails with a direct index allows index seeks instead of full table scans.",
    followUpQuestions: [
      "Why does `OFFSET 100000 LIMIT 20` get slower on deep pages?",
      "What is a covering index (index-only scan)?",
    ],
  },

  // Java
  {
    id: "tech-java-collections",
    subject: "Java",
    question: "How does HashMap work internally in Java 8+, and why must equals() and hashCode() stay consistent?",
    difficulty: "Medium",
    shortAnswer:
      "HashMap hashes keys into bucket indices using an array of linked lists that treeify into red-black trees when a bucket exceeds 8 nodes. Consistent `hashCode` and `equals` ensure equal keys map to the same bucket and match.",
    detailedExplanation:
      "When `put(k, v)` runs, `hashCode()` determines the bucket index. Collisions append to a linked list; in Java 8+, once a bucket reaches TREEIFY_THRESHOLD (8) and table capacity >= 64, it converts to a balanced red-black tree, bounding worst-case lookup from O(n) to O(log n). When capacity * loadFactor (0.75) is exceeded, the table resizes (2x).",
    practicalExample:
      "If you override `equals()` on a custom `UserKey` class without overriding `hashCode()`, two logically equal keys can land in different buckets, breaking `map.get()`.",
    followUpQuestions: [
      "How does `ConcurrentHashMap` achieve thread safety without locking the entire map?",
      "Compare `ArrayList` vs. `LinkedList` for random access vs. middle insertion.",
    ],
  },
  {
    id: "tech-java-jvm-gc",
    subject: "Java",
    question: "Explain JVM memory areas (Heap, Stack, Metaspace) and how generational garbage collection works.",
    difficulty: "Medium",
    shortAnswer:
      "Each thread has its own Stack for frames/local primitives, all threads share the Heap for objects, and Metaspace holds class metadata. Generational GC collects short-lived objects frequently in the Young generation and moves survivors to Old.",
    detailedExplanation:
      "Most allocated objects die quickly (weak generational hypothesis). Minor GCs clear Eden/Survivor spaces rapidly via copying collectors, while long-lived objects are promoted to Old Gen, collected less frequently by G1GC or ZGC to minimize stop-the-world pauses.",
    practicalExample:
      "Holding unbounded references in a static `Map` keeps objects alive across Minor GCs until Old Gen fills up and triggers `OutOfMemoryError`.",
    followUpQuestions: [
      "What happens when a recursive method overflows the JVM Stack vs. leaking objects on the Heap?",
      "Why are `String` objects immutable in Java?",
    ],
  },

  // JavaScript
  {
    id: "tech-js-event-loop",
    subject: "JavaScript",
    question: "How does the JavaScript Event Loop prioritize Call Stack, Microtasks, and Macrotasks?",
    difficulty: "Medium",
    shortAnswer:
      "Synchronous code runs on the Call Stack first; after each stack frame clears, the engine drains the entire Microtask queue (`Promise.then`, `queueMicrotask`) before executing the next Macrotask (`setTimeout`, I/O).",
    detailedExplanation:
      "Because the microtask queue is completely drained before rendering or moving to the next macrotask, chained Promises always run before `setTimeout(fn, 0)`. Starving the microtask queue with infinite recursive `Promise.resolve().then(...)` blocks UI painting and timers.",
    practicalExample:
      "Debouncing autosave with `setTimeout(..., 1500)` schedules a macrotask so React typing events stay responsive without hammering the backend.",
    followUpQuestions: [
      "What is the output order of `console.log`, `Promise.then`, and `setTimeout(..., 0)`?",
      "How does `async/await` relate to Promises under the hood?",
    ],
  },
  {
    id: "tech-js-closures",
    subject: "JavaScript",
    question: "What is a closure in JavaScript, and where can closures cause subtle bugs or memory leaks?",
    difficulty: "Easy",
    shortAnswer:
      "A closure is a function bundled with references to its lexical outer scope, allowing it to remember outer variables even after the outer function returns.",
    detailedExplanation:
      "Closures power module privacy, memoization, and React hooks. Bugs happen when a stale closure captures an outdated state value inside a `useEffect` or `setInterval`, or when an event listener retains a reference to a large DOM tree or buffer.",
    practicalExample:
      "In `ProblemIdpage.jsx`, using `latestEditTsRef` alongside debounced `persistDraft` ensures stale network callbacks never overwrite newer user edits.",
    followUpQuestions: [
      "How do `var` vs. `let` behave inside a `for` loop with `setTimeout`?",
      "Why do React `useCallback` dependency arrays exist in relation to closures?",
    ],
  },

  // Backend Development
  {
    id: "tech-backend-auth-ratelimit",
    subject: "Backend Development",
    question: "How do stateless JWT authentication and rate limiting work together to protect backend APIs?",
    difficulty: "Medium",
    shortAnswer:
      "Signed JWTs verify user identity on each request without server session storage, while rate limiting throttles abusive traffic per user/IP on expensive routes like AI or code execution.",
    detailedExplanation:
      "Clerk issues short-lived signed JWTs verified by middleware (`getAuth` / `verifyToken`). After identity is verified, a sliding-window or token-bucket limiter enforces per-user quotas so one abusive client cannot exhaust third-party Gemini or Judge0 quotas.",
    practicalExample:
      "NexInterview verifies Clerk JWTs in `protectRoute` and Socket.IO handshake auth, then applies `createRateLimiter` to `/api/ai/*` and `/api/code/execute`.",
    followUpQuestions: [
      "How do you handle token revocation when using stateless JWTs?",
      "What are the trade-offs of in-memory vs. Redis-backed rate limiters across multiple server instances?",
    ],
  },

  // REST APIs
  {
    id: "tech-rest-idempotency-status",
    subject: "REST APIs",
    question: "Explain HTTP method idempotency and when to return 400, 401, 403, 404, 409, and 429.",
    difficulty: "Easy",
    shortAnswer:
      "GET, PUT, and DELETE are idempotent (repeating the same request yields the same server state), whereas POST creates new resources. Status codes distinguish validation (400), auth (401/403), missing (404), conflict (409), and throttling (429).",
    detailedExplanation:
      "401 means unauthenticated (missing/invalid credentials), while 403 means authenticated but lacking permission (e.g., candidate requesting host notes). 409 signals a state conflict such as trying to join an already full 2-person session. Designing PUT endpoints like draft autosave idempotently makes retries safe.",
    practicalExample:
      "Saving a code draft uses `PUT /api/practice/drafts/:problemId/:language` with `clientUpdatedAt` so retried or out-of-order requests remain safe and idempotent.",
    followUpQuestions: [
      "When should you use `PUT` vs. `PATCH`?",
      "How would you design idempotency keys for a payment `POST` endpoint?",
    ],
  },

  // System Design Fundamentals
  {
    id: "tech-sd-realtime-collab",
    subject: "System Design Fundamentals",
    question: "How would you design a real-time collaborative code editor (CRDTs vs. OT, scaling WebSockets)?",
    difficulty: "Hard",
    shortAnswer:
      "Use CRDTs (like Yjs) or Operational Transformation over WebSockets to merge concurrent edits without locks, persist periodic snapshots to durable storage, and use Redis Pub/Sub to fan out across multiple Socket servers.",
    detailedExplanation:
      "Full-document overwrites lose concurrent edits and waste bandwidth. CRDTs assign unique causal IDs to characters so any merge order converges identically across clients. On a single node, Socket.IO rooms hold the active `Y.Doc`; to scale horizontally behind a load balancer, sticky sessions or a Redis adapter route/broadcast updates across server instances.",
    practicalExample:
      "NexInterview pairs a server-side `Y.Doc` per active interview room with incremental binary deltas over Socket.IO and debounced snapshots in MongoDB.",
    followUpQuestions: [
      "What are the trade-offs between Operational Transformation (Google Docs) and CRDTs (Yjs)?",
      "How would you handle a client coming back online after 30 seconds of disconnection?",
    ],
  },
  {
    id: "tech-sd-caching",
    subject: "System Design Fundamentals",
    question: "Compare Cache-Aside, Write-Through, and Write-Back caching strategies and cache invalidation risks.",
    difficulty: "Medium",
    shortAnswer:
      "Cache-Aside loads data on cache miss and invalidates on writes; Write-Through updates cache and DB synchronously; Write-Back writes to cache first and flushes asynchronously for higher write throughput at risk of data loss.",
    detailedExplanation:
      "Most read-heavy web services start with Cache-Aside (e.g., Redis) with sensible TTLs to bound staleness. Write-Through keeps cache warm but adds write latency. Stampedes (thundering herd on hot expired keys) can be mitigated with request coalescing or probabilistic early expiration.",
    practicalExample:
      "Caching public problem metadata has near-zero staleness risk, whereas session participant counts require atomic DB checks or immediate invalidation.",
    followUpQuestions: [
      "What is a cache stampede and how do you prevent it?",
      "How do you choose an eviction policy (LRU vs. LFU)?",
    ],
  },
];
