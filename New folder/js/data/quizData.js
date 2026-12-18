// Mock Tests, Interview Quizzes & Revision Flashcards

export const quizQuestions = [
  {
    id: 'q-cs-1',
    track: 'C# & .NET',
    question: 'What happens if you inject a `Scoped` service (like EF Core DbContext) directly into a `Singleton` service in ASP.NET Core?',
    options: [
      'ASP.NET Core automatically creates a new DbContext per request inside the Singleton',
      'It causes a Captive Dependency bug (DbContext is trapped for app lifetime) and throws in Development',
      'The Singleton is automatically downgraded to Scoped',
      'Nothing, this is the recommended pattern for performance'
    ],
    correctIndex: 1,
    explanation: 'A Singleton lives for the entire app lifetime, so injecting a Scoped service traps it (Captive Dependency), causing thread-safety & stale data bugs. Use `IServiceScopeFactory` instead.'
  },
  {
    id: 'q-cs-2',
    track: 'C# & .NET',
    question: 'Which .NET collection is a zero-allocation, non-owning view over contiguous memory (array, stackalloc, or string)?',
    options: ['List<T>', 'IEnumerable<T>', 'Span<T> / ReadOnlySpan<T>', 'ConcurrentBag<T>'],
    correctIndex: 2,
    explanation: '`Span<T>` (similar to C++20 `std::span<T>`) provides safe, zero-heap-allocation slicing over arrays, native memory, or stack-allocated buffers.'
  },
  {
    id: 'q-cs-3',
    track: 'C# & .NET',
    question: 'In Entity Framework Core, what is the main benefit of `.AsNoTracking()` on read-only queries?',
    options: [
      'It bypasses SQL Server locks completely',
      'It skips Change Tracker snapshot creation, reducing memory and CPU overhead',
      'It automatically caches results in Redis',
      'It converts IQueryable into IEnumerable'
    ],
    correctIndex: 1,
    explanation: 'For read-only queries (like GET endpoints), `.AsNoTracking()` tells EF Core not to track entity snapshots for `SaveChanges()`, making queries faster and lighter.'
  },
  {
    id: 'q-cpp-1',
    track: 'C++',
    question: 'In C++20, which smart pointer has ZERO memory/reference-count overhead compared to a raw pointer while enforcing single ownership?',
    options: ['std::shared_ptr<T>', 'std::weak_ptr<T>', 'std::unique_ptr<T>', 'std::auto_ptr<T>'],
    correctIndex: 2,
    explanation: '`std::unique_ptr<T>` has the exact same size as a raw pointer (with default deleter) and enforces exclusive ownership via move semantics.'
  },
  {
    id: 'q-cpp-2',
    track: 'C++',
    question: 'What is the time complexity of `std::map` vs `std::unordered_map` lookup in C++?',
    options: [
      'O(1) for both',
      'O(log n) for std::map (Red-Black Tree), O(1) average for std::unordered_map (Hash Table)',
      'O(n) for std::map, O(log n) for std::unordered_map',
      'O(1) for std::map, O(log n) for std::unordered_map'
    ],
    correctIndex: 1,
    explanation: '`std::map` (like C# `SortedDictionary`) is a balanced BST with O(log n) operations; `std::unordered_map` (like C# `Dictionary`) is a hash table with O(1) average lookup.'
  },
  {
    id: 'q-dsa-1',
    track: 'DSA & Complexity',
    question: 'To find the Kth Largest element in an unsorted array of N numbers in O(N log K) time, which heap should you use?',
    options: [
      'Max-Heap of size N',
      'Min-Heap of size K',
      'Max-Heap of size K',
      'Binary Search Tree without balancing'
    ],
    correctIndex: 1,
    explanation: 'Keep a Min-Heap of size K: whenever size > K, pop the smallest. After scanning all N elements, the smallest of the top K (the Min-Heap root) is the Kth largest!'
  },
  {
    id: 'q-dsa-2',
    track: 'DSA & Complexity',
    question: 'In BFS on a grid or graph, WHEN should you mark a node as visited to avoid pushing duplicates into the queue?',
    options: [
      'Right after popping it from the queue',
      'Immediately when enqueuing it into the queue',
      'After processing all its neighbors',
      'Only for weighted graphs'
    ],
    correctIndex: 1,
    explanation: 'Marking visited when enqueuing prevents multiple neighbors at the same level from pushing the same node into the queue repeatedly (which can cause TLE/MLE).'
  },
  {
    id: 'q-dsa-3',
    track: 'DSA & Complexity',
    question: 'What is the time complexity of Kahn’s Algorithm (BFS Topological Sort) on a DAG with V vertices and E edges?',
    options: ['O(V · E)', 'O(V + E)', 'O(V²)', 'O(E log V)'],
    correctIndex: 1,
    explanation: 'Every vertex is enqueued/dequeued at most once and every edge is inspected once when decrementing indegrees -> O(V + E).'
  },
  {
    id: 'q-web-1',
    track: 'JS / TS / React',
    question: 'What will be logged in order?\n`console.log(1); setTimeout(() => console.log(2), 0); Promise.resolve().then(() => console.log(3)); console.log(4);`',
    options: ['1, 2, 3, 4', '1, 4, 2, 3', '1, 4, 3, 2', '1, 3, 4, 2'],
    correctIndex: 2,
    explanation: 'Synchronous code runs first (1, 4), then ALL microtasks (Promise.then -> 3), and finally the macrotask (setTimeout -> 2).'
  },
  {
    id: 'q-web-2',
    track: 'JS / TS / React',
    question: 'According to React.dev, when should you avoid using `useEffect`?',
    options: [
      'Subscribing to a WebSocket or browser resize event',
      'Computing derived state from existing props/state (e.g., filtering a list)',
      'Synchronizing with a third-party charting library',
      'Cleaning up a setInterval timer'
    ],
    correctIndex: 1,
    explanation: 'Derived values should be computed directly during render (with `useMemo` only if expensive), never synced via `useEffect` + extra `useState`.'
  },
  {
    id: 'q-qp-1',
    track: 'Questpond & System Design',
    question: 'How many Clustered Indexes can a single SQL Server table have, and why?',
    options: [
      'Unlimited, one per column',
      'Only 1, because it defines the physical sort order of the actual table data pages',
      'Up to 999, same as Non-Clustered Indexes',
      '2 (one for Primary Key, one for Foreign Key)'
    ],
    correctIndex: 1,
    explanation: 'A Clustered Index sorts and stores the actual data rows in the leaf nodes of the B-Tree, so a table can only be physically ordered in one way.'
  },
  {
    id: 'q-qp-2',
    track: 'Questpond & System Design',
    question: 'Which SOLID principle states that high-level business logic should depend on abstractions (`IPaymentGateway`) rather than concrete classes (`StripeGateway`)?',
    options: [
      'Single Responsibility Principle',
      'Liskov Substitution Principle',
      'Interface Segregation Principle',
      'Dependency Inversion Principle'
    ],
    correctIndex: 3,
    explanation: 'Dependency Inversion Principle (D in SOLID) decouples high-level policy from low-level implementation details via interfaces.'
  },
  {
    id: 'q-cs-4',
    track: 'C# & .NET',
    question: 'In .NET Garbage Collection, what happens to objects >= 85,000 bytes (like a 100 KB byte[])?',
    options: [
      'They are allocated on the Stack',
      'They go directly to the Large Object Heap (LOH) and are not compacted by default',
      'They are stored in Gen 0 and collected every millisecond',
      'They are automatically compressed with GZip'
    ],
    correctIndex: 1,
    explanation: 'Objects >= 85,000 bytes go to the LOH. Use `ArrayPool<byte>.Shared` to rent/return large buffers and avoid LOH fragmentation.'
  },
  {
    id: 'q-cs-5',
    track: 'C# & .NET',
    question: 'Which statement about `string` vs `StringBuilder` in C# is true?',
    options: [
      'string is mutable, StringBuilder is immutable',
      'Both are mutable',
      'string is immutable (loop `+` allocates O(n²) memory); StringBuilder uses a mutable internal buffer',
      'StringBuilder is only for SQL queries'
    ],
    correctIndex: 2,
    explanation: 'In C#, `System.String` is immutable. Repeated `+` concatenation in a loop allocates new strings each iteration, whereas `StringBuilder` mutates a char buffer.'
  },
  {
    id: 'q-cpp-3',
    track: 'C++',
    question: 'Which C++20 thread class automatically joins in its destructor (RAII) and supports cooperative cancellation via `stop_token`?',
    options: ['std::thread', 'std::jthread', 'std::async', 'pthread_t'],
    correctIndex: 1,
    explanation: '`std::jthread` (joining thread) in C++20 prevents `std::terminate` if you forget `.join()` and includes `std::stop_source`/`std::stop_token`.'
  },
  {
    id: 'q-dsa-4',
    track: 'DSA & Complexity',
    question: 'In Kadane’s Algorithm for Maximum Subarray, what is the optimal time and auxiliary space complexity?',
    options: ['O(n log n) time, O(n) space', 'O(n) time, O(1) space', 'O(n²) time, O(1) space', 'O(n) time, O(n) space'],
    correctIndex: 1,
    explanation: 'Kadane’s Algorithm scans once with two variables (`curr` and `best`), achieving O(n) time and O(1) space.'
  },
  {
    id: 'q-web-3',
    track: 'JS / TS / React',
    question: 'In TypeScript, what does `Omit<User, "password">` produce?',
    options: [
      'A runtime function that deletes the password key',
      'A type with all properties of User except "password"',
      'A type containing only "password"',
      'An array of User objects'
    ],
    correctIndex: 1,
    explanation: '`Omit<T, K>` is a built-in TypeScript utility type that constructs a new type excluding the specified keys.'
  },
  {
    id: 'q-qp-3',
    track: 'Questpond & System Design',
    question: 'When should you prefer a SQL `#TempTable` over a `CTE` (`WITH ...`)?',
    options: [
      'For simple single-use recursive queries',
      'When you need to reuse intermediate results across multiple statements or add indexes to intermediate rows',
      'Never, CTEs always create indexes automatically',
      'Only when using NoSQL databases'
    ],
    correctIndex: 1,
    explanation: 'A CTE is scoped to a single statement and cannot be indexed; `#TempTable` is materialized in `tempdb` and supports indexes and statistics.'
  },
  {
    id: 'q-sql-1',
    track: 'SQL & Wells Fargo',
    question: 'Which SQL window function should you use to find the 2nd highest salary per department without skipping ranks on ties?',
    options: ['ROW_NUMBER()', 'RANK()', 'DENSE_RANK()', 'NTILE(2)'],
    correctIndex: 2,
    explanation: '`DENSE_RANK()` assigns consecutive ranks (1, 2, 2, 3) on ties without gaps, whereas `RANK()` skips (1, 2, 2, 4) and `ROW_NUMBER()` assigns arbitrary order on ties.'
  },
  {
    id: 'q-sql-2',
    track: 'SQL & Wells Fargo',
    question: 'Why does `WHERE YEAR(CreatedAt) = 2026` hurt SQL performance even if `CreatedAt` is indexed?',
    options: [
      'YEAR() is deprecated in SQL Server',
      'Wrapping an indexed column in a function makes it non-SARGable, forcing an Index/Table Scan instead of an Index Seek',
      'SQL Server cannot index DATE columns',
      'It locks the entire table'
    ],
    correctIndex: 1,
    explanation: 'Applying a function to an indexed column prevents B-Tree Index Seek. Rewrite as `CreatedAt >= "2026-01-01" AND CreatedAt < "2027-01-01"`.'
  },
  {
    id: 'q-wf-1',
    track: 'SQL & Wells Fargo',
    question: 'Which C# data type MUST be used for storing financial/currency amounts to avoid floating-point rounding errors?',
    options: ['double', 'float', 'decimal', 'long'],
    correctIndex: 2,
    explanation: '`decimal` in C# (128-bit base-10) represents base-10 fractions like 0.10 and 0.20 exactly, whereas binary `float`/`double` introduce rounding errors.'
  },
  {
    id: 'q-wf-2',
    track: 'SQL & Wells Fargo',
    question: 'What is the safest way to process 1,000 async HTTP/DB items in .NET without overwhelming downstream services?',
    options: [
      'Create 1,000 `new Thread()` instances',
      'Use `Parallel.ForEachAsync` with `MaxDegreeOfParallelism`',
      'Call `.Result` inside a `Parallel.For` loop',
      'Use `async void` in a `foreach` loop'
    ],
    correctIndex: 1,
    explanation: '`Parallel.ForEachAsync` bounds concurrency cleanly with `MaxDegreeOfParallelism` and supports `CancellationToken` without blocking threads.'
  }
];

export const flashcards = [
  {
    id: 'fc-1',
    tag: 'C# & .NET',
    front: 'IEnumerable<T> vs IQueryable<T> in EF Core?',
    back: 'IEnumerable<T> executes filters in C# memory (LINQ to Objects). IQueryable<T> builds an Expression Tree translated by EF Core into SQL WHERE/TOP clauses on the database server.'
  },
  {
    id: 'fc-2',
    tag: 'C# & .NET',
    front: 'Task<T> vs ValueTask<T>?',
    back: 'Task<T> always allocates a reference object on the heap. ValueTask<T> is a struct that avoids heap allocation when an async method frequently completes synchronously (e.g., cache hit). Never await a ValueTask twice.'
  },
  {
    id: 'fc-3',
    tag: 'C++20',
    front: 'What is the Rule of Zero in Modern C++?',
    back: 'If a class uses RAII members (std::unique_ptr, std::vector, std::string) for all resources, you do not need to write a custom destructor, copy/move constructor, or assignment operator.'
  },
  {
    id: 'fc-4',
    tag: 'DSA',
    front: 'C# vs C++ Min-Heap syntax?',
    back: 'C# (.NET 6+): `new PriorityQueue<int, int>()` (Min-Heap by default).\nC++: `priority_queue<int, vector<int>, greater<int>>` (default `priority_queue<int>` is Max-Heap!).'
  },
  {
    id: 'fc-5',
    tag: 'Questpond / ASP.NET',
    front: 'Middleware execution order in ASP.NET Core?',
    back: 'Russian-doll pipeline: ExceptionHandler -> HSTS/HTTPS -> StaticFiles -> Routing -> CORS -> Authentication -> Authorization -> Endpoints. Calling `await next()` passes control forward and unwinds back.'
  },
  {
    id: 'fc-6',
    tag: 'React / JS',
    front: 'Why does React require immutable state updates?',
    back: 'React checks `Object.is(prevState, nextState)` by reference. Mutating an array/object in-place keeps the same reference, so React skips re-rendering!'
  },
  {
    id: 'fc-7',
    tag: 'SQL Server',
    front: 'What is the N+1 Query Problem & how do you fix it?',
    back: 'Fetching N parent rows (1 query) and lazy-loading child rows inside a loop (N queries). Fix with `.Include()` (Eager Loading), `.Select()` projection, or `.AsSplitQuery()`.'
  },
  {
    id: 'fc-8',
    tag: 'DSA',
    front: 'When do you use Dijkstra vs BFS vs 0-1 BFS?',
    back: 'Unweighted graph -> BFS O(V+E). Weights 0 or 1 -> 0-1 BFS with Deque O(V+E). Non-negative weights -> Dijkstra with Min-Heap O((V+E) log V).'
  },
  {
    id: 'fc-9',
    tag: 'C# & .NET',
    front: 'Gen 0 / Gen 1 / Gen 2 / LOH in .NET GC?',
    back: 'Short-lived objects die in Gen 0 (fast). Survivors promote to Gen 1 -> Gen 2 (full GC). Objects >= 85,000 bytes go straight to the Large Object Heap (LOH) — use ArrayPool<T> to avoid fragmentation.'
  },
  {
    id: 'fc-10',
    tag: 'C++20',
    front: 'std::scoped_lock vs manual .lock()?',
    back: 'std::scoped_lock(m1, m2) locks multiple mutexes using a deadlock-avoidance algorithm and unlocks automatically via RAII when leaving scope.'
  },
  {
    id: 'fc-11',
    tag: 'TypeScript',
    front: 'unknown vs any in TypeScript?',
    back: '`any` disables type checking completely. `unknown` accepts any value safely, forcing you to narrow the type (typeof / instanceof / type guard) before using it.'
  },
  {
    id: 'fc-12',
    tag: 'Full-Stack Security',
    front: 'Where should Refresh Tokens be stored in a React + .NET app?',
    back: 'In an HttpOnly, Secure, SameSite=Strict cookie — never in localStorage, because HttpOnly cookies cannot be read by JavaScript (protects against XSS).'
  }
];
