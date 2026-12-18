// Grind 75 + Striver A2Z DSA Sheet — C# (.NET 8+) & C++ (C++20) Dual Solutions

export const dsaProblems = [
  {
    id: 'dsa-two-sum',
    title: 'Two Sum',
    step: 'Step 1: Arrays & Hashing',
    pattern: 'Hash Map',
    difficulty: 'Easy',
    minutes: 15,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    leetcodeUrl: 'https://leetcode.com/problems/two-sum/',
    intuition: 'Instead of checking all pairs in O(n²), store each visited number and its index in a Hash Map. For each element x, check if (target - x) already exists in the map.',
    edgeCases: ['Negative numbers or zero', 'Duplicate values like [3, 3] with target 6', 'Do not use the same index twice'],
    csharp: `public int[] TwoSum(int[] nums, int target) {
    var seen = new Dictionary<int, int>();
    for (int i = 0; i < nums.Length; i++) {
        int complement = target - nums[i];
        if (seen.TryGetValue(complement, out int idx)) {
            return new[] { idx, i };
        }
        seen[nums[i]] = i;
    }
    return Array.Empty<int>();
}`,
    cpp: `vector<int> twoSum(vector<int>& nums, int target) {
    unordered_map<int, int> seen;
    for (int i = 0; i < (int)nums.size(); ++i) {
        int comp = target - nums[i];
        if (auto it = seen.find(comp); it != seen.end()) {
            return {it->second, i};
        }
        seen[nums[i]] = i;
    }
    return {};
}`
  },
  {
    id: 'dsa-best-time-stock',
    title: 'Best Time to Buy and Sell Stock',
    step: 'Step 1: Arrays & Hashing',
    pattern: 'Greedy / Kadane',
    difficulty: 'Easy',
    minutes: 15,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    leetcodeUrl: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/',
    intuition: 'Track the minimum price seen so far as you scan left to right. At each day, the best profit you could make by selling today is (price - minPrice).',
    edgeCases: ['Strictly decreasing prices -> return 0', 'Single-day array -> return 0'],
    csharp: `public int MaxProfit(int[] prices) {
    int minPrice = int.MaxValue;
    int maxProfit = 0;
    foreach (int price in prices) {
        if (price < minPrice) minPrice = price;
        else if (price - minPrice > maxProfit) maxProfit = price - minPrice;
    }
    return maxProfit;
}`,
    cpp: `int maxProfit(vector<int>& prices) {
    int minPrice = INT_MAX, maxProfit = 0;
    for (int p : prices) {
        minPrice = min(minPrice, p);
        maxProfit = max(maxProfit, p - minPrice);
    }
    return maxProfit;
}`
  },
  {
    id: 'dsa-group-anagrams',
    title: 'Group Anagrams',
    step: 'Step 1: Arrays & Hashing',
    pattern: 'Hash Map + Frequency Key',
    difficulty: 'Medium',
    minutes: 25,
    timeComplexity: 'O(n · k)',
    spaceComplexity: 'O(n · k)',
    leetcodeUrl: 'https://leetcode.com/problems/group-anagrams/',
    intuition: 'Two strings are anagrams iff they have identical character counts. Build a 26-letter frequency signature string (or sorted string) as the Dictionary/unordered_map key.',
    edgeCases: ['Empty strings [""]', 'All strings identical', 'Single-character strings'],
    csharp: `public IList<IList<string>> GroupAnagrams(string[] strs) {
    var groups = new Dictionary<string, IList<string>>();
    foreach (string s in strs) {
        int[] count = new int[26];
        foreach (char c in s) count[c - 'a']++;
        string key = string.Join('#', count);
        if (!groups.TryGetValue(key, out var list)) {
            list = new List<string>();
            groups[key] = list;
        }
        list.Add(s);
    }
    return groups.Values.ToList();
}`,
    cpp: `vector<vector<string>> groupAnagrams(vector<string>& strs) {
    unordered_map<string, vector<string>> groups;
    for (const string& s : strs) {
        array<int, 26> cnt{};
        for (char c : s) cnt[c - 'a']++;
        string key;
        for (int x : cnt) key += "#" + to_string(x);
        groups[key].push_back(s);
    }
    vector<vector<string>> res;
    for (auto& [k, v] : groups) res.push_back(move(v));
    return res;
}`
  },
  {
    id: 'dsa-valid-palindrome',
    title: 'Valid Palindrome',
    step: 'Step 2: Two Pointers',
    pattern: 'Two Pointers',
    difficulty: 'Easy',
    minutes: 15,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    leetcodeUrl: 'https://leetcode.com/problems/valid-palindrome/',
    intuition: 'Use left and right pointers moving inward. Skip non-alphanumeric characters and compare lowercase characters without allocating a new string.',
    edgeCases: ['Empty string or only punctuation -> true', 'Numbers included ("0P" -> false)'],
    csharp: `public bool IsPalindrome(string s) {
    int l = 0, r = s.Length - 1;
    while (l < r) {
        while (l < r && !char.IsLetterOrDigit(s[l])) l++;
        while (l < r && !char.IsLetterOrDigit(s[r])) r--;
        if (char.ToLowerInvariant(s[l]) != char.ToLowerInvariant(s[r]))
            return false;
        l++; r--;
    }
    return true;
}`,
    cpp: `bool isPalindrome(string s) {
    int l = 0, r = (int)s.size() - 1;
    while (l < r) {
        while (l < r && !isalnum((unsigned char)s[l])) l++;
        while (l < r && !isalnum((unsigned char)s[r])) r--;
        if (tolower((unsigned char)s[l]) != tolower((unsigned char)s[r]))
            return false;
        l++; r--;
    }
    return true;
}`
  },
  {
    id: 'dsa-3sum',
    title: '3Sum',
    step: 'Step 2: Two Pointers',
    pattern: 'Sorting + Two Pointers',
    difficulty: 'Medium',
    minutes: 30,
    timeComplexity: 'O(n²)',
    spaceComplexity: 'O(1) aux',
    leetcodeUrl: 'https://leetcode.com/problems/3sum/',
    intuition: 'Sort the array. Fix nums[i], then run a two-pointer search on [i+1 .. n-1] for -nums[i]. Skip duplicate values for i, left, and right to avoid duplicate triplets.',
    edgeCases: ['All zeros [0,0,0,0]', 'Early break when nums[i] > 0', 'Duplicate consecutive numbers'],
    csharp: `public IList<IList<int>> ThreeSum(int[] nums) {
    Array.Sort(nums);
    var res = new List<IList<int>>();
    for (int i = 0; i < nums.Length - 2; i++) {
        if (nums[i] > 0) break;
        if (i > 0 && nums[i] == nums[i - 1]) continue;
        int l = i + 1, r = nums.Length - 1;
        while (l < r) {
            int sum = nums[i] + nums[l] + nums[r];
            if (sum < 0) l++;
            else if (sum > 0) r--;
            else {
                res.Add(new[] { nums[i], nums[l], nums[r] });
                while (l < r && nums[l] == nums[l + 1]) l++;
                while (l < r && nums[r] == nums[r - 1]) r--;
                l++; r--;
            }
        }
    }
    return res;
}`,
    cpp: `vector<vector<int>> threeSum(vector<int>& nums) {
    sort(nums.begin(), nums.end());
    vector<vector<int>> res;
    for (int i = 0; i < (int)nums.size() - 2; ++i) {
        if (nums[i] > 0) break;
        if (i > 0 && nums[i] == nums[i - 1]) continue;
        int l = i + 1, r = (int)nums.size() - 1;
        while (l < r) {
            int sum = nums[i] + nums[l] + nums[r];
            if (sum < 0) l++;
            else if (sum > 0) r--;
            else {
                res.push_back({nums[i], nums[l], nums[r]});
                while (l < r && nums[l] == nums[l + 1]) l++;
                while (l < r && nums[r] == nums[r - 1]) r--;
                l++; r--;
            }
        }
    }
    return res;
}`
  },
  {
    id: 'dsa-longest-substring',
    title: 'Longest Substring Without Repeating Characters',
    step: 'Step 3: Sliding Window',
    pattern: 'Variable Sliding Window',
    difficulty: 'Medium',
    minutes: 25,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(min(n, charset))',
    leetcodeUrl: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/',
    intuition: 'Maintain a window [left..right] and a map of each character’s last seen index. When s[right] was seen inside the current window (>= left), jump left to lastSeen + 1.',
    edgeCases: ['Empty string -> 0', 'All identical chars "bbbb" -> 1', 'Repeating char outside current window ("abba")'],
    csharp: `public int LengthOfLongestSubstring(string s) {
    var lastIndex = new Dictionary<char, int>();
    int left = 0, best = 0;
    for (int right = 0; right < s.Length; right++) {
        char c = s[right];
        if (lastIndex.TryGetValue(c, out int prev) && prev >= left) {
            left = prev + 1;
        }
        lastIndex[c] = right;
        best = Math.Max(best, right - left + 1);
    }
    return best;
}`,
    cpp: `int lengthOfLongestSubstring(string s) {
    vector<int> last(256, -1);
    int left = 0, best = 0;
    for (int r = 0; r < (int)s.size(); ++r) {
        unsigned char c = s[r];
        if (last[c] >= left) left = last[c] + 1;
        last[c] = r;
        best = max(best, r - left + 1);
    }
    return best;
}`
  },
  {
    id: 'dsa-valid-parentheses',
    title: 'Valid Parentheses',
    step: 'Step 4: Stack & Queue',
    pattern: 'Stack',
    difficulty: 'Easy',
    minutes: 15,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    leetcodeUrl: 'https://leetcode.com/problems/valid-parentheses/',
    intuition: 'Push expected closing brackets onto a stack when seeing an opening bracket. On a closing bracket, the stack must be non-empty and its top must match.',
    edgeCases: ['Odd length string', 'Closing bracket first "]"', 'Unclosed brackets left at end "[["'],
    csharp: `public bool IsValid(string s) {
    var st = new Stack<char>();
    foreach (char c in s) {
        if (c == '(') st.Push(')');
        else if (c == '[') st.Push(']');
        else if (c == '{') st.Push('}');
        else if (st.Count == 0 || st.Pop() != c) return false;
    }
    return st.Count == 0;
}`,
    cpp: `bool isValid(string s) {
    stack<char> st;
    for (char c : s) {
        if (c == '(') st.push(')');
        else if (c == '[') st.push(']');
        else if (c == '{') st.push('}');
        else {
            if (st.empty() || st.top() != c) return false;
            st.pop();
        }
    }
    return st.empty();
}`
  },
  {
    id: 'dsa-binary-search-rotated',
    title: 'Search in Rotated Sorted Array',
    step: 'Step 5: Binary Search',
    pattern: 'Modified Binary Search',
    difficulty: 'Medium',
    minutes: 25,
    timeComplexity: 'O(log n)',
    spaceComplexity: 'O(1)',
    leetcodeUrl: 'https://leetcode.com/problems/search-in-rotated-sorted-array/',
    intuition: 'At any mid, at least one half ([l..mid] or [mid..r]) is guaranteed to be strictly sorted. Check which half is sorted, then test if target lies within that sorted range.',
    edgeCases: ['Array of size 1', 'Array not rotated at all', 'Target equals nums[l] or nums[r] (use <= / >= carefully)'],
    csharp: `public int Search(int[] nums, int target) {
    int l = 0, r = nums.Length - 1;
    while (l <= r) {
        int mid = l + (r - l) / 2;
        if (nums[mid] == target) return mid;
        if (nums[l] <= nums[mid]) { // left half sorted
            if (nums[l] <= target && target < nums[mid]) r = mid - 1;
            else l = mid + 1;
        } else { // right half sorted
            if (nums[mid] < target && target <= nums[r]) l = mid + 1;
            else r = mid - 1;
        }
    }
    return -1;
}`,
    cpp: `int search(vector<int>& nums, int target) {
    int l = 0, r = (int)nums.size() - 1;
    while (l <= r) {
        int mid = l + (r - l) / 2;
        if (nums[mid] == target) return mid;
        if (nums[l] <= nums[mid]) {
            if (nums[l] <= target && target < nums[mid]) r = mid - 1;
            else l = mid + 1;
        } else {
            if (nums[mid] < target && target <= nums[r]) l = mid + 1;
            else r = mid - 1;
        }
    }
    return -1;
}`
  },
  {
    id: 'dsa-reverse-linked-list',
    title: 'Reverse Linked List',
    step: 'Step 6: Linked List',
    pattern: 'In-Place Pointer Reversal',
    difficulty: 'Easy',
    minutes: 15,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    leetcodeUrl: 'https://leetcode.com/problems/reverse-linked-list/',
    intuition: 'Use three pointers: prev (starts null), curr (starts head), and nextTemp. Save curr.next, point curr.next to prev, and advance both.',
    edgeCases: ['Empty list (null)', 'Single node list'],
    csharp: `public ListNode ReverseList(ListNode head) {
    ListNode prev = null, curr = head;
    while (curr != null) {
        ListNode nextTemp = curr.next;
        curr.next = prev;
        prev = curr;
        curr = nextTemp;
    }
    return prev;
}`,
    cpp: `ListNode* reverseList(ListNode* head) {
    ListNode *prev = nullptr, *curr = head;
    while (curr) {
        ListNode* nextTemp = curr->next;
        curr->next = prev;
        prev = curr;
        curr = nextTemp;
    }
    return prev;
}`
  },
  {
    id: 'dsa-lru-cache',
    title: 'LRU Cache',
    step: 'Step 6: Linked List',
    pattern: 'Hash Map + Doubly Linked List',
    difficulty: 'Medium',
    minutes: 35,
    timeComplexity: 'O(1) get/put',
    spaceComplexity: 'O(capacity)',
    leetcodeUrl: 'https://leetcode.com/problems/lru-cache/',
    intuition: 'Combine a Hash Map (key -> node) for O(1) lookup with a Doubly Linked List for O(1) move-to-front and tail eviction. In C# you can use LinkedList<T> + Dictionary; in C++ std::list + unordered_map.',
    edgeCases: ['Updating existing key refreshes recency', 'Capacity = 1', 'Evicting tail when full'],
    csharp: `public class LRUCache {
    private readonly int _cap;
    private readonly Dictionary<int, LinkedListNode<(int key, int val)>> _map = new();
    private readonly LinkedList<(int key, int val)> _list = new();

    public LRUCache(int capacity) => _cap = capacity;

    public int Get(int key) {
        if (!_map.TryGetValue(key, out var node)) return -1;
        _list.Remove(node);
        _list.AddFirst(node);
        return node.Value.val;
    }

    public void Put(int key, int value) {
        if (_map.TryGetValue(key, out var node)) {
            _list.Remove(node);
            node.Value = (key, value);
            _list.AddFirst(node);
            return;
        }
        if (_map.Count == _cap) {
            var lru = _list.Last!;
            _map.Remove(lru.Value.key);
            _list.RemoveLast();
        }
        var newNode = new LinkedListNode<(int, int)>((key, value));
        _list.AddFirst(newNode);
        _map[key] = newNode;
    }
}`,
    cpp: `class LRUCache {
    int cap;
    list<pair<int, int>> lst;
    unordered_map<int, list<pair<int, int>>::iterator> mp;
public:
    LRUCache(int capacity) : cap(capacity) {}

    int get(int key) {
        auto it = mp.find(key);
        if (it == mp.end()) return -1;
        lst.splice(lst.begin(), lst, it->second);
        return it->second->second;
    }

    void put(int key, int value) {
        if (auto it = mp.find(key); it != mp.end()) {
            it->second->second = value;
            lst.splice(lst.begin(), lst, it->second);
            return;
        }
        if ((int)lst.size() == cap) {
            mp.erase(lst.back().first);
            lst.pop_back();
        }
        lst.emplace_front(key, value);
        mp[key] = lst.begin();
    }
};`
  },
  {
    id: 'dsa-level-order',
    title: 'Binary Tree Level Order Traversal',
    step: 'Step 7: Trees & BST',
    pattern: 'BFS (Queue)',
    difficulty: 'Medium',
    minutes: 20,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    leetcodeUrl: 'https://leetcode.com/problems/binary-tree-level-order-traversal/',
    intuition: 'Use a Queue. At each iteration, snapshot queue.Count (the number of nodes in the current level), pop exactly that many nodes, and enqueue their non-null children.',
    edgeCases: ['Empty root -> empty list', 'Skewed tree (1 node per level)'],
    csharp: `public IList<IList<int>> LevelOrder(TreeNode root) {
    var res = new List<IList<int>>();
    if (root == null) return res;
    var q = new Queue<TreeNode>();
    q.Enqueue(root);
    while (q.Count > 0) {
        int size = q.Count;
        var level = new List<int>(size);
        for (int i = 0; i < size; i++) {
            var node = q.Dequeue();
            level.Add(node.val);
            if (node.left != null) q.Enqueue(node.left);
            if (node.right != null) q.Enqueue(node.right);
        }
        res.Add(level);
    }
    return res;
}`,
    cpp: `vector<vector<int>> levelOrder(TreeNode* root) {
    vector<vector<int>> res;
    if (!root) return res;
    queue<TreeNode*> q;
    q.push(root);
    while (!q.empty()) {
        int sz = q.size();
        vector<int> level;
        while (sz--) {
            auto* node = q.front(); q.pop();
            level.push_back(node->val);
            if (node->left) q.push(node->left);
            if (node->right) q.push(node->right);
        }
        res.push_back(move(level));
    }
    return res;
}`
  },
  {
    id: 'dsa-lca-bst',
    title: 'Lowest Common Ancestor of a BST',
    step: 'Step 7: Trees & BST',
    pattern: 'BST Property',
    difficulty: 'Medium',
    minutes: 20,
    timeComplexity: 'O(h)',
    spaceComplexity: 'O(1)',
    leetcodeUrl: 'https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/',
    intuition: 'Walk down from root: if both p and q are smaller than curr, go left; if both are larger, go right; otherwise curr is the split point (LCA).',
    edgeCases: ['One node is an ancestor of the other', 'p > q vs p < q'],
    csharp: `public TreeNode LowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
    var curr = root;
    while (curr != null) {
        if (p.val < curr.val && q.val < curr.val) curr = curr.left;
        else if (p.val > curr.val && q.val > curr.val) curr = curr.right;
        else return curr;
    }
    return null;
}`,
    cpp: `TreeNode* lowestCommonAncestor(TreeNode* root, TreeNode* p, TreeNode* q) {
    while (root) {
        if (p->val < root->val && q->val < root->val) root = root->left;
        else if (p->val > root->val && q->val > root->val) root = root->right;
        else return root;
    }
    return nullptr;
}`
  },
  {
    id: 'dsa-kth-largest',
    title: 'Kth Largest Element in an Array',
    step: 'Step 8: Heaps / Priority Queue',
    pattern: 'Min-Heap of Size K',
    difficulty: 'Medium',
    minutes: 20,
    timeComplexity: 'O(n log k)',
    spaceComplexity: 'O(k)',
    leetcodeUrl: 'https://leetcode.com/problems/kth-largest-element-in-an-array/',
    intuition: 'Maintain a Min-Heap of size k. Push each element; whenever heap size exceeds k, pop the smallest. At the end, the heap top is the kth largest element.',
    edgeCases: ['Duplicate elements', 'k = 1 or k = n'],
    csharp: `public int FindKthLargest(int[] nums, int k) {
    // .NET 6+ built-in PriorityQueue<TElement, TPriority> (Min-Heap)
    var pq = new PriorityQueue<int, int>();
    foreach (int n in nums) {
        pq.Enqueue(n, n);
        if (pq.Count > k) pq.Dequeue();
    }
    return pq.Peek();
}`,
    cpp: `int findKthLargest(vector<int>& nums, int k) {
    priority_queue<int, vector<int>, greater<int>> minHeap;
    for (int n : nums) {
        minHeap.push(n);
        if ((int)minHeap.size() > k) minHeap.pop();
    }
    return minHeap.top();
}`
  },
  {
    id: 'dsa-num-islands',
    title: 'Number of Islands',
    step: 'Step 9: Graphs (BFS / DFS)',
    pattern: 'Grid DFS / Flood Fill',
    difficulty: 'Medium',
    minutes: 25,
    timeComplexity: 'O(m · n)',
    spaceComplexity: 'O(m · n)',
    leetcodeUrl: 'https://leetcode.com/problems/number-of-islands/',
    intuition: 'Iterate over every cell. When you hit "1", increment island count and run DFS/BFS to mark all connected "1"s as "0" (visited) so they are not counted again.',
    edgeCases: ['Empty grid', 'All water "0" or all land "1"', 'Diagonal cells are NOT connected'],
    csharp: `public int NumIslands(char[][] grid) {
    int rows = grid.Length, cols = grid[0].Length, count = 0;
    void Dfs(int r, int c) {
        if (r < 0 || c < 0 || r >= rows || c >= cols || grid[r][c] != '1') return;
        grid[r][c] = '0';
        Dfs(r + 1, c); Dfs(r - 1, c);
        Dfs(r, c + 1); Dfs(r, c - 1);
    }
    for (int r = 0; r < rows; r++)
        for (int c = 0; c < cols; c++)
            if (grid[r][c] == '1') { count++; Dfs(r, c); }
    return count;
}`,
    cpp: `int numIslands(vector<vector<char>>& grid) {
    int R = grid.size(), C = grid[0].size(), count = 0;
    auto dfs = [&](auto& self, int r, int c) -> void {
        if (r < 0 || c < 0 || r >= R || c >= C || grid[r][c] != '1') return;
        grid[r][c] = '0';
        self(self, r + 1, c); self(self, r - 1, c);
        self(self, r, c + 1); self(self, r, c - 1);
    };
    for (int r = 0; r < R; ++r)
        for (int c = 0; c < C; ++c)
            if (grid[r][c] == '1') { count++; dfs(dfs, r, c); }
    return count;
}`
  },
  {
    id: 'dsa-course-schedule',
    title: 'Course Schedule (Cycle Detection)',
    step: 'Step 9: Graphs (BFS / DFS)',
    pattern: 'Topological Sort (Kahn’s BFS)',
    difficulty: 'Medium',
    minutes: 30,
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V + E)',
    leetcodeUrl: 'https://leetcode.com/problems/course-schedule/',
    intuition: 'Build a directed adjacency list and indegree array. Push all nodes with indegree 0 into a queue. Pop nodes, decrement neighbors’ indegrees, and push newly-zeroed nodes. If visited == numCourses, no cycle exists.',
    edgeCases: ['Disconnected components', 'Self-loop [0, 0]', 'No prerequisites'],
    csharp: `public bool CanFinish(int numCourses, int[][] prerequisites) {
    var adj = Enumerable.Range(0, numCourses).Select(_ => new List<int>()).ToArray();
    var indegree = new int[numCourses];
    foreach (var p in prerequisites) {
        adj[p[1]].Add(p[0]);
        indegree[p[0]]++;
    }
    var q = new Queue<int>();
    for (int i = 0; i < numCourses; i++) if (indegree[i] == 0) q.Enqueue(i);
    int taken = 0;
    while (q.Count > 0) {
        int u = q.Dequeue();
        taken++;
        foreach (int v in adj[u])
            if (--indegree[v] == 0) q.Enqueue(v);
    }
    return taken == numCourses;
}`,
    cpp: `bool canFinish(int numCourses, vector<vector<int>>& prerequisites) {
    vector<vector<int>> adj(numCourses);
    vector<int> indeg(numCourses, 0);
    for (auto& p : prerequisites) {
        adj[p[1]].push_back(p[0]);
        indeg[p[0]]++;
    }
    queue<int> q;
    for (int i = 0; i < numCourses; ++i) if (indeg[i] == 0) q.push(i);
    int taken = 0;
    while (!q.empty()) {
        int u = q.front(); q.pop();
        taken++;
        for (int v : adj[u])
            if (--indeg[v] == 0) q.push(v);
    }
    return taken == numCourses;
}`
  },
  {
    id: 'dsa-coin-change',
    title: 'Coin Change',
    step: 'Step 10: Dynamic Programming',
    pattern: '1D Bottom-Up DP (Unbounded Knapsack)',
    difficulty: 'Medium',
    minutes: 30,
    timeComplexity: 'O(amount · coins)',
    spaceComplexity: 'O(amount)',
    leetcodeUrl: 'https://leetcode.com/problems/coin-change/',
    intuition: 'Let dp[a] be the fewest coins needed to make amount a. Initialize dp[0] = 0 and others to amount + 1 (infinity). For each amount a from 1..amount, try every coin <= a: dp[a] = min(dp[a], 1 + dp[a - coin]).',
    edgeCases: ['amount == 0 -> 0', 'Impossible amount -> -1', 'Integer overflow if using int.MaxValue + 1'],
    csharp: `public int CoinChange(int[] coins, int amount) {
    int inf = amount + 1;
    int[] dp = new int[amount + 1];
    Array.Fill(dp, inf);
    dp[0] = 0;
    for (int a = 1; a <= amount; a++) {
        foreach (int c in coins) {
            if (c <= a) dp[a] = Math.Min(dp[a], 1 + dp[a - c]);
        }
    }
    return dp[amount] > amount ? -1 : dp[amount];
}`,
    cpp: `int coinChange(vector<int>& coins, int amount) {
    int inf = amount + 1;
    vector<int> dp(amount + 1, inf);
    dp[0] = 0;
    for (int a = 1; a <= amount; ++a) {
        for (int c : coins) {
            if (c <= a) dp[a] = min(dp[a], 1 + dp[a - c]);
        }
    }
    return dp[amount] > amount ? -1 : dp[amount];
}`
  },
  {
    id: 'dsa-lis',
    title: 'Longest Increasing Subsequence',
    step: 'Step 10: Dynamic Programming',
    pattern: 'Patience Sorting + Binary Search',
    difficulty: 'Medium',
    minutes: 30,
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(n)',
    leetcodeUrl: 'https://leetcode.com/problems/longest-increasing-subsequence/',
    intuition: 'Maintain a sorted list `tails` where tails[i] is the smallest possible tail of an increasing subsequence of length i+1. For each x, binary search the first element >= x and replace it (or append if x is larger than all).',
    edgeCases: ['Strictly increasing (not <=)', 'All decreasing elements -> 1'],
    csharp: `public int LengthOfLIS(int[] nums) {
    var tails = new List<int>();
    foreach (int x in nums) {
        int l = 0, r = tails.Count;
        while (l < r) {
            int m = l + (r - l) / 2;
            if (tails[m] < x) l = m + 1;
            else r = m;
        }
        if (l == tails.Count) tails.Add(x);
        else tails[l] = x;
    }
    return tails.Count;
}`,
    cpp: `int lengthOfLIS(vector<int>& nums) {
    vector<int> tails;
    for (int x : nums) {
        auto it = lower_bound(tails.begin(), tails.end(), x);
        if (it == tails.end()) tails.push_back(x);
        else *it = x;
    }
    return tails.size();
}`
  },
  {
    id: 'dsa-merge-intervals',
    title: 'Merge Intervals',
    step: 'Step 11: Intervals & Greedy',
    pattern: 'Sort by Start + Merge',
    difficulty: 'Medium',
    minutes: 20,
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(n)',
    leetcodeUrl: 'https://leetcode.com/problems/merge-intervals/',
    intuition: 'Sort intervals by start time. Maintain a result list: if the current interval overlaps the last merged interval (curr[0] <= last[1]), extend last[1] = max(last[1], curr[1]); otherwise append.',
    edgeCases: ['Touching intervals [1,4],[4,5] -> [1,5]', 'One interval completely inside another [1,10],[2,3]'],
    csharp: `public int[][] Merge(int[][] intervals) {
    Array.Sort(intervals, (a, b) => a[0].CompareTo(b[0]));
    var merged = new List<int[]>();
    foreach (var iv in intervals) {
        if (merged.Count == 0 || merged[^1][1] < iv[0]) {
            merged.Add(iv);
        } else {
            merged[^1][1] = Math.Max(merged[^1][1], iv[1]);
        }
    }
    return merged.ToArray();
}`,
    cpp: `vector<vector<int>> merge(vector<vector<int>>& intervals) {
    sort(intervals.begin(), intervals.end());
    vector<vector<int>> merged;
    for (const auto& iv : intervals) {
        if (merged.empty() || merged.back()[1] < iv[0]) {
            merged.push_back(iv);
        } else {
            merged.back()[1] = max(merged.back()[1], iv[1]);
        }
    }
    return merged;
}`
  },
  {
    id: 'dsa-trie',
    title: 'Implement Trie (Prefix Tree)',
    step: 'Step 12: Tries & Bit Manipulation',
    pattern: 'Trie',
    difficulty: 'Medium',
    minutes: 25,
    timeComplexity: 'O(L) per op',
    spaceComplexity: 'O(Total Chars)',
    leetcodeUrl: 'https://leetcode.com/problems/implement-trie-prefix-tree/',
    intuition: 'Each TrieNode holds a 26-slot array of children and an isEnd boolean. Insert walks/creates nodes; Search walks and checks isEnd; StartsWith walks and returns true.',
    edgeCases: ['Word is a prefix of another word ("app" vs "apple")', 'Empty prefix'],
    csharp: `public class Trie {
    private class Node {
        public Node[] Next = new Node[26];
        public bool IsEnd;
    }
    private readonly Node _root = new();

    public void Insert(string word) {
        var cur = _root;
        foreach (char c in word)
            cur = cur.Next[c - 'a'] ??= new Node();
        cur.IsEnd = true;
    }

    public bool Search(string word) {
        var node = Find(word);
        return node != null && node.IsEnd;
    }

    public bool StartsWith(string prefix) => Find(prefix) != null;

    private Node? Find(string s) {
        var cur = _root;
        foreach (char c in s) {
            cur = cur.Next[c - 'a'];
            if (cur == null) return null;
        }
        return cur;
    }
}`,
    cpp: `class Trie {
    struct Node {
        Node* next[26]{};
        bool isEnd = false;
    };
    Node* root = new Node();
    Node* find(const string& s) {
        Node* cur = root;
        for (char c : s) {
            if (!cur->next[c - 'a']) return nullptr;
            cur = cur->next[c - 'a'];
        }
        return cur;
    }
public:
    void insert(string word) {
        Node* cur = root;
        for (char c : word) {
            if (!cur->next[c - 'a']) cur->next[c - 'a'] = new Node();
            cur = cur->next[c - 'a'];
        }
        cur->isEnd = true;
    }
    bool search(string word) {
        Node* n = find(word);
        return n && n->isEnd;
    }
    bool startsWith(string prefix) { return find(prefix) != nullptr; }
};`
  },
  {
    id: 'dsa-word-search-ii',
    title: 'Word Search II (Hard)',
    step: 'Step 12: Tries & Bit Manipulation',
    pattern: 'Trie + Grid Backtracking',
    difficulty: 'Hard',
    minutes: 45,
    timeComplexity: 'O(M·N·4^L)',
    spaceComplexity: 'O(Total Word Chars)',
    leetcodeUrl: 'https://leetcode.com/problems/word-search-ii/',
    intuition: 'Insert all dictionary words into a Trie, then run DFS from each grid cell guided by the Trie. Clear node.word after finding it to avoid duplicates and prune dead branches.',
    edgeCases: ['Duplicate words in output', 'Grid cell visited twice in same path (mark # temporarily)'],
    csharp: `public IList<string> FindWords(char[][] board, string[] words) {
    var root = new TrieNode();
    foreach (var w in words) {
        var cur = root;
        foreach (char c in w) cur = cur.Next[c - 'a'] ??= new TrieNode();
        cur.Word = w;
    }
    var res = new List<string>();
    int R = board.Length, C = board[0].Length;
    void Dfs(int r, int c, TrieNode node) {
        if (r < 0 || c < 0 || r >= R || c >= C) return;
        char ch = board[r][c];
        if (ch == '#' || node.Next[ch - 'a'] == null) return;
        node = node.Next[ch - 'a'];
        if (node.Word != null) { res.Add(node.Word); node.Word = null; }
        board[r][c] = '#';
        Dfs(r + 1, c, node); Dfs(r - 1, c, node);
        Dfs(r, c + 1, node); Dfs(r, c - 1, node);
        board[r][c] = ch;
    }
    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++) Dfs(r, c, root);
    return res;
}
class TrieNode { public TrieNode[] Next = new TrieNode[26]; public string? Word; }`,
    cpp: `struct TrieNode {
    TrieNode* next[26]{};
    string word;
};
vector<string> findWords(vector<vector<char>>& board, vector<string>& words) {
    TrieNode* root = new TrieNode();
    for (auto& w : words) {
        TrieNode* cur = root;
        for (char c : w) {
            if (!cur->next[c - 'a']) cur->next[c - 'a'] = new TrieNode();
            cur = cur->next[c - 'a'];
        }
        cur->word = w;
    }
    vector<string> res;
    int R = board.size(), C = board[0].size();
    auto dfs = [&](auto& self, int r, int c, TrieNode* node) -> void {
        if (r < 0 || c < 0 || r >= R || c >= C) return;
        char ch = board[r][c];
        if (ch == '#' || !node->next[ch - 'a']) return;
        node = node->next[ch - 'a'];
        if (!node->word.empty()) { res.push_back(node->word); node->word.clear(); }
        board[r][c] = '#';
        self(self, r + 1, c, node); self(self, r - 1, c, node);
        self(self, r, c + 1, node); self(self, r, c - 1, node);
        board[r][c] = ch;
    };
    for (int r = 0; r < R; ++r)
        for (int c = 0; c < C; ++c) dfs(dfs, r, c, root);
    return res;
}`
  },
  {
    id: 'dsa-max-subarray',
    title: 'Maximum Subarray (Kadane’s Algorithm)',
    step: 'Step 1: Arrays & Hashing',
    pattern: 'Kadane’s Algorithm',
    difficulty: 'Medium',
    minutes: 20,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    leetcodeUrl: 'https://leetcode.com/problems/maximum-subarray/',
    intuition: 'At each index, either extend the previous subarray (curr + x) or start fresh at x (whichever is larger). Track the global maximum.',
    edgeCases: ['All negative numbers -> return the largest single element', 'Single element'],
    csharp: `public int MaxSubArray(int[] nums) {
    int curr = nums[0], best = nums[0];
    for (int i = 1; i < nums.Length; i++) {
        curr = Math.Max(nums[i], curr + nums[i]);
        best = Math.Max(best, curr);
    }
    return best;
}`,
    cpp: `int maxSubArray(vector<int>& nums) {
    int curr = nums[0], best = nums[0];
    for (size_t i = 1; i < nums.size(); ++i) {
        curr = max(nums[i], curr + nums[i]);
        best = max(best, curr);
    }
    return best;
}`
  },
  {
    id: 'dsa-product-except-self',
    title: 'Product of Array Except Self',
    step: 'Step 1: Arrays & Hashing',
    pattern: 'Prefix & Suffix Product',
    difficulty: 'Medium',
    minutes: 25,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1) aux',
    leetcodeUrl: 'https://leetcode.com/problems/product-of-array-except-self/',
    intuition: 'Compute prefix products left-to-right directly into the output array, then multiply by a running suffix product right-to-left (no division needed!).',
    edgeCases: ['Contains one zero', 'Contains two or more zeros', 'Negative numbers'],
    csharp: `public int[] ProductExceptSelf(int[] nums) {
    int n = nums.Length;
    int[] res = new int[n];
    int prefix = 1;
    for (int i = 0; i < n; i++) {
        res[i] = prefix;
        prefix *= nums[i];
    }
    int suffix = 1;
    for (int i = n - 1; i >= 0; i--) {
        res[i] *= suffix;
        suffix *= nums[i];
    }
    return res;
}`,
    cpp: `vector<int> productExceptSelf(vector<int>& nums) {
    int n = nums.size();
    vector<int> res(n, 1);
    int prefix = 1;
    for (int i = 0; i < n; ++i) { res[i] = prefix; prefix *= nums[i]; }
    int suffix = 1;
    for (int i = n - 1; i >= 0; --i) { res[i] *= suffix; suffix *= nums[i]; }
    return res;
}`
  },
  {
    id: 'dsa-container-water',
    title: 'Container With Most Water',
    step: 'Step 2: Two Pointers',
    pattern: 'Two Pointers (Greedy Shrink)',
    difficulty: 'Medium',
    minutes: 20,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    leetcodeUrl: 'https://leetcode.com/problems/container-with-most-water/',
    intuition: 'Start with the widest container (l=0, r=n-1). The area is limited by the shorter wall, so always move the shorter pointer inward to have any chance of a taller wall.',
    edgeCases: ['Equal heights on both ends', 'Zero height walls'],
    csharp: `public int MaxArea(int[] height) {
    int l = 0, r = height.Length - 1, best = 0;
    while (l < r) {
        int h = Math.Min(height[l], height[r]);
        best = Math.Max(best, h * (r - l));
        if (height[l] < height[r]) l++;
        else r--;
    }
    return best;
}`,
    cpp: `int maxArea(vector<int>& height) {
    int l = 0, r = (int)height.size() - 1, best = 0;
    while (l < r) {
        best = max(best, min(height[l], height[r]) * (r - l));
        if (height[l] < height[r]) ++l;
        else --r;
    }
    return best;
}`
  },
  {
    id: 'dsa-koko-bananas',
    title: 'Koko Eating Bananas',
    step: 'Step 5: Binary Search',
    pattern: 'Binary Search on Answer',
    difficulty: 'Medium',
    minutes: 25,
    timeComplexity: 'O(n log max(piles))',
    spaceComplexity: 'O(1)',
    leetcodeUrl: 'https://leetcode.com/problems/koko-eating-bananas/',
    intuition: 'Search for the minimum eating speed k in [1, max(piles)]. For a candidate speed mid, check if total hours sum(ceil(p / mid)) <= h.',
    edgeCases: ['Use long for totalHours to avoid 32-bit overflow', 'h == piles.Length -> answer is max(piles)'],
    csharp: `public int MinEatingSpeed(int[] piles, int h) {
    int l = 1, r = piles.Max();
    while (l < r) {
        int mid = l + (r - l) / 2;
        long hours = 0;
        foreach (int p in piles) hours += (p + mid - 1) / mid;
        if (hours <= h) r = mid;
        else l = mid + 1;
    }
    return l;
}`,
    cpp: `int minEatingSpeed(vector<int>& piles, int h) {
    int l = 1, r = *max_element(piles.begin(), piles.end());
    while (l < r) {
        int mid = l + (r - l) / 2;
        long long hours = 0;
        for (int p : piles) hours += (p + mid - 1) / mid;
        if (hours <= h) r = mid;
        else l = mid + 1;
    }
    return l;
}`
  },
  {
    id: 'dsa-validate-bst',
    title: 'Validate Binary Search Tree',
    step: 'Step 7: Trees & BST',
    pattern: 'DFS with Min/Max Bounds',
    difficulty: 'Medium',
    minutes: 20,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(h)',
    leetcodeUrl: 'https://leetcode.com/problems/validate-binary-search-tree/',
    intuition: 'Pass valid range (min, max) down the recursion. Left child must be in (min, node.val), right child in (node.val, max). Use `long` bounds to handle int.MinValue/MaxValue.',
    edgeCases: ['Node value equals int.MinValue or int.MaxValue', 'Duplicate values are NOT valid in strict BST'],
    csharp: `public bool IsValidBST(TreeNode root) => Valid(root, long.MinValue, long.MaxValue);
private bool Valid(TreeNode? node, long min, long max) {
    if (node == null) return true;
    if (node.val <= min || node.val >= max) return false;
    return Valid(node.left, min, node.val) && Valid(node.right, node.val, max);
}`,
    cpp: `bool valid(TreeNode* node, long long lo, long long hi) {
    if (!node) return true;
    if (node->val <= lo || node->val >= hi) return false;
    return valid(node->left, lo, node->val) && valid(node->right, node->val, hi);
}
bool isValidBST(TreeNode* root) { return valid(root, LLONG_MIN, LLONG_MAX); }`
  },
  {
    id: 'dsa-subsets',
    title: 'Subsets (Power Set)',
    step: 'Step 8: Recursion & Backtracking',
    pattern: 'Backtracking (Pick / Not Pick)',
    difficulty: 'Medium',
    minutes: 20,
    timeComplexity: 'O(n · 2^n)',
    spaceComplexity: 'O(n)',
    leetcodeUrl: 'https://leetcode.com/problems/subsets/',
    intuition: 'At each index i, branch into two choices: include nums[i] or skip nums[i]. Record a copy of the current path when i == nums.Length.',
    edgeCases: ['Empty subset [] must be included', 'Remember to copy current list before adding to result'],
    csharp: `public IList<IList<int>> Subsets(int[] nums) {
    var res = new List<IList<int>>();
    var curr = new List<int>();
    void Dfs(int i) {
        if (i == nums.Length) { res.Add(new List<int>(curr)); return; }
        curr.Add(nums[i]);
        Dfs(i + 1);
        curr.RemoveAt(curr.Count - 1);
        Dfs(i + 1);
    }
    Dfs(0);
    return res;
}`,
    cpp: `vector<vector<int>> subsets(vector<int>& nums) {
    vector<vector<int>> res;
    vector<int> curr;
    auto dfs = [&](auto& self, int i) -> void {
        if (i == (int)nums.size()) { res.push_back(curr); return; }
        curr.push_back(nums[i]);
        self(self, i + 1);
        curr.pop_back();
        self(self, i + 1);
    };
    dfs(dfs, 0);
    return res;
}`
  },
  {
    id: 'dsa-house-robber',
    title: 'House Robber',
    step: 'Step 10: Dynamic Programming',
    pattern: '1D DP (Space Optimized)',
    difficulty: 'Medium',
    minutes: 20,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    leetcodeUrl: 'https://leetcode.com/problems/house-robber/',
    intuition: 'At house i, either rob it (+ best from i-2) or skip it (best from i-1). Only the last two states (prev2, prev1) are needed!',
    edgeCases: ['Single house', 'Two houses'],
    csharp: `public int Rob(int[] nums) {
    int prev2 = 0, prev1 = 0;
    foreach (int n in nums) {
        int curr = Math.Max(prev1, prev2 + n);
        prev2 = prev1;
        prev1 = curr;
    }
    return prev1;
}`,
    cpp: `int rob(vector<int>& nums) {
    int prev2 = 0, prev1 = 0;
    for (int n : nums) {
        int curr = max(prev1, prev2 + n);
        prev2 = prev1;
        prev1 = curr;
    }
    return prev1;
}`
  },
  {
    id: 'dsa-edit-distance',
    title: 'Edit Distance (Levenshtein)',
    step: 'Step 10: Dynamic Programming',
    pattern: '2D String DP',
    difficulty: 'Medium',
    minutes: 35,
    timeComplexity: 'O(m · n)',
    spaceComplexity: 'O(m · n)',
    leetcodeUrl: 'https://leetcode.com/problems/edit-distance/',
    intuition: 'dp[i][j] = min edits to convert word1[0..i) to word2[0..j). If chars match, dp[i][j] = dp[i-1][j-1]; else 1 + min(insert, delete, replace).',
    edgeCases: ['Either string is empty -> length of the other string'],
    csharp: `public int MinDistance(string w1, string w2) {
    int m = w1.Length, n = w2.Length;
    int[,] dp = new int[m + 1, n + 1];
    for (int i = 0; i <= m; i++) dp[i, 0] = i;
    for (int j = 0; j <= n; j++) dp[0, j] = j;
    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            if (w1[i - 1] == w2[j - 1]) dp[i, j] = dp[i - 1, j - 1];
            else dp[i, j] = 1 + Math.Min(dp[i - 1, j - 1], Math.Min(dp[i - 1, j], dp[i, j - 1]));
        }
    }
    return dp[m, n];
}`,
    cpp: `int minDistance(string w1, string w2) {
    int m = w1.size(), n = w2.size();
    vector<vector<int>> dp(m + 1, vector<int>(n + 1));
    for (int i = 0; i <= m; ++i) dp[i][0] = i;
    for (int j = 0; j <= n; ++j) dp[0][j] = j;
    for (int i = 1; i <= m; ++i)
        for (int j = 1; j <= n; ++j)
            dp[i][j] = (w1[i-1] == w2[j-1])
                ? dp[i-1][j-1]
                : 1 + min({dp[i-1][j-1], dp[i-1][j], dp[i][j-1]});
    return dp[m][n];
}`
  },
  {
    id: 'dsa-single-number',
    title: 'Single Number (Bit Manipulation)',
    step: 'Step 12: Tries & Bit Manipulation',
    pattern: 'XOR Cancellation',
    difficulty: 'Easy',
    minutes: 10,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    leetcodeUrl: 'https://leetcode.com/problems/single-number/',
    intuition: 'XORing a number with itself gives 0 (a ^ a = 0), and XORing with 0 gives the number (a ^ 0 = a). XOR all elements and duplicates cancel out!',
    edgeCases: ['Negative numbers (XOR works identically on two’s complement bits)'],
    csharp: `public int SingleNumber(int[] nums) {
    int ans = 0;
    foreach (int n in nums) ans ^= n;
    return ans;
}`,
    cpp: `int singleNumber(vector<int>& nums) {
    int ans = 0;
    for (int n : nums) ans ^= n;
    return ans;
}`
  }
];
