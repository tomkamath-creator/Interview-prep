// Tech Interview Handbook Study Cheatsheet + C# vs C++ STL/BCL Quick Reference

export const patternMatrix = [
  { clue: 'Sorted array or "find min/max feasible value"', pattern: 'Binary Search', complexity: 'O(log n)', tip: 'Use l + (r - l) / 2 to prevent overflow. Check if answer space is monotonic.' },
  { clue: 'Pairs / Subarray sum / "Top K" or "Exact match"', pattern: 'Hash Map / Prefix Sum', complexity: 'O(n)', tip: 'Store seen values or prefix sums in Dictionary<K,V> (C#) / unordered_map (C++).' },
  { clue: 'Contiguous subarray / substring with constraint', pattern: 'Sliding Window', complexity: 'O(n)', tip: 'Expand right pointer; shrink left pointer while window violates constraint.' },
  { clue: 'Palindrome, sorted pair sum, or partitioning', pattern: 'Two Pointers', complexity: 'O(n)', tip: 'Start at both ends or use fast/slow pointers for cycle detection.' },
  { clue: 'Next greater/smaller element or nested brackets', pattern: 'Monotonic Stack', complexity: 'O(n)', tip: 'Each element is pushed and popped at most once -> O(n) amortized.' },
  { clue: 'Shortest path in unweighted graph / level-by-level', pattern: 'BFS (Queue)', complexity: 'O(V + E)', tip: 'Mark visited WHEN ENQUEUING (not when popping) to avoid duplicate pushes.' },
  { clue: 'All combinations / permutations / subsets', pattern: 'Backtracking', complexity: 'O(2^n) or O(n!)', tip: 'Choose -> Explore -> Unchoose. Sort first to skip duplicates.' },
  { clue: 'Kth largest/smallest or merge K sorted lists', pattern: 'Heap / PriorityQueue', complexity: 'O(n log k)', tip: 'Use Min-Heap of size k for Kth largest; Max-Heap of size k for Kth smallest.' },
  { clue: 'Overlapping subproblems + optimal substructure', pattern: 'Dynamic Programming', complexity: 'O(States · Transitions)', tip: 'Define state clearly, write recurrence, check base cases, then optimize space.' },
  { clue: 'Connected components / dynamic connectivity', pattern: 'Union-Find (DSU)', complexity: 'O(α(n)) ≈ O(1)', tip: 'Always use Path Compression + Union by Rank/Size.' }
];

export const bclVsStl = [
  { concept: 'Dynamic Array', csharp: 'List<T>', cpp: 'std::vector<T>', complexity: 'O(1) amortized push, O(1) index' },
  { concept: 'Hash Map', csharp: 'Dictionary<TKey, TVal>', cpp: 'std::unordered_map<K, V>', complexity: 'O(1) avg lookup/insert' },
  { concept: 'Hash Set', csharp: 'HashSet<T>', cpp: 'std::unordered_set<T>', complexity: 'O(1) avg lookup/insert' },
  { concept: 'Ordered Map (BST)', csharp: 'SortedDictionary<K, V>', cpp: 'std::map<K, V>', complexity: 'O(log n) lookup/insert' },
  { concept: 'Min-Heap / Priority Queue', csharp: 'PriorityQueue<T, P> (.NET 6+)', cpp: 'priority_queue<T, vector<T>, greater<T>>', complexity: 'O(log n) push/pop, O(1) peek' },
  { concept: 'Max-Heap', csharp: 'PriorityQueue<T, P> (negate priority or custom Comparer)', cpp: 'std::priority_queue<T>', complexity: 'O(log n) push/pop' },
  { concept: 'Queue / Stack', csharp: 'Queue<T> / Stack<T>', cpp: 'std::queue<T> / std::stack<T>', complexity: 'O(1) push/pop/peek' },
  { concept: 'Deque (Double-Ended)', csharp: 'LinkedList<T> (or custom ring buffer)', cpp: 'std::deque<T>', complexity: 'O(1) front/back' },
  { concept: 'Mutable String', csharp: 'StringBuilder', cpp: 'std::string (mutable in C++!)', complexity: 'O(1) amortized append' },
  { concept: 'Non-owning Slice', csharp: 'Span<T> / ReadOnlySpan<char>', cpp: 'std::span<T> / std::string_view', complexity: 'O(1) zero-allocation view' }
];

export const cornerCasesChecklist = [
  'Empty input ([], "", null / nullptr) or single-element input',
  'All negative numbers, zeros, or integer overflow (use long / long long for sums/products)',
  'Duplicate elements (especially in 3Sum, subsets, binary search)',
  'Disconnected graph or self-loops / cycles',
  'Tree skewed to one side (recursion depth = N -> stack overflow risk)',
  'Off-by-one in Binary Search (l <= r vs l < r, mid = l + (r - l) / 2)'
];
