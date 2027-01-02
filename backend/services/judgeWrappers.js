// Builds a complete runnable program for the code checker.
// The student writes only the function (LeetCode style), so we append a small
// harness that reads from stdin, calls the function and prints the result.

const JS_HARNESS = {
    "two-sum": `
const __raw = require("fs").readFileSync(0, "utf8").trim().split(/\\s+/);
const __n = Number(__raw[0]);
const __target = Number(__raw[1]);
const __nums = __raw.slice(2, 2 + __n).map(Number);
const __out = twoSum(__nums, __target);
console.log(Array.isArray(__out) ? __out.join(" ") : String(__out));
`,
    "valid-parentheses": `
const __s = require("fs").readFileSync(0, "utf8").trim();
console.log(isValid(__s) ? "true" : "false");
`,
    "climbing-stairs": `
const __n = Number(require("fs").readFileSync(0, "utf8").trim().split(/\\s+/)[0]);
console.log(String(climbStairs(__n)));
`,
    "binary-search": `
const __raw = require("fs").readFileSync(0, "utf8").trim().split(/\\s+/);
const __n = Number(__raw[0]);
const __target = Number(__raw[1]);
const __nums = __raw.slice(2, 2 + __n).map(Number);
console.log(String(search(__nums, __target)));
`,
    "longest-substring": `
const __s = require("fs").readFileSync(0, "utf8").split(/\\r?\\n/)[0].trim();
console.log(String(lengthOfLongestSubstring(__s)));
`,
    "coin-change": `
const __raw = require("fs").readFileSync(0, "utf8").trim().split(/\\s+/);
const __k = Number(__raw[0]);
const __amount = Number(__raw[1]);
const __coins = __raw.slice(2, 2 + __k).map(Number);
console.log(String(coinChange(__coins, __amount)));
`,
    "equilibrium-index": `
const __raw = require("fs").readFileSync(0, "utf8").trim().split(/\\s+/);
const __n = Number(__raw[0]);
const __nums = __raw.slice(1, 1 + __n).map(Number);
console.log(String(balanceIndex(__nums)));
`,
    "overlapping-shift-merger": `
const __raw = require("fs").readFileSync(0, "utf8").trim().split(/\\s+/);
const __n = Number(__raw[0]);
const __ivs = [];
for (let i = 0; i < __n; i++) {
  __ivs.push([Number(__raw[1 + 2 * i]), Number(__raw[2 + 2 * i])]);
}
console.log(String(totalCoveredTime(__ivs)));
`,
    "first-solo-char": `
const __s = require("fs").readFileSync(0, "utf8").split(/\\r?\\n/)[0].trim();
console.log(String(firstSoloChar(__s)));
`,
    "compact-run-encoder": `
const __s = require("fs").readFileSync(0, "utf8").split(/\\r?\\n/)[0].trim();
console.log(String(compressRuns(__s)));
`,
    "next-taller-tower": `
const __raw = require("fs").readFileSync(0, "utf8").trim().split(/\\s+/);
const __n = Number(__raw[0]);
const __h = __raw.slice(1, 1 + __n).map(Number);
console.log(nextTaller(__h).join(" "));
`,
    "skyline-banner-area": `
const __raw = require("fs").readFileSync(0, "utf8").trim().split(/\\s+/);
const __n = Number(__raw[0]);
const __h = __raw.slice(1, 1 + __n).map(Number);
console.log(String(maxBannerArea(__h)));
`,
    "summit-index": `
const __raw = require("fs").readFileSync(0, "utf8").trim().split(/\\s+/);
const __n = Number(__raw[0]);
const __arr = __raw.slice(1, 1 + __n).map(Number);
console.log(String(summitIndex(__arr)));
`,
    "cargo-ferry-capacity": `
const __raw = require("fs").readFileSync(0, "utf8").trim().split(/\\s+/);
const __n = Number(__raw[0]);
const __days = Number(__raw[1]);
const __w = __raw.slice(2, 2 + __n).map(Number);
console.log(String(minFerryCapacity(__w, __days)));
`,
    "list-middle-value": `
const __raw = require("fs").readFileSync(0, "utf8").trim().split(/\\s+/);
const __n = Number(__raw[0]);
let __head = null, __tail = null;
for (let i = 0; i < __n; i++) {
  const node = { val: Number(__raw[1 + i]), next: null };
  if (!__head) __head = __tail = node;
  else { __tail.next = node; __tail = node; }
}
console.log(String(middleValue(__head)));
`,
    "reverse-list-segment": `
const __raw = require("fs").readFileSync(0, "utf8").trim().split(/\\s+/);
const __n = Number(__raw[0]);
const __l = Number(__raw[1]);
const __r = Number(__raw[2]);
let __head = null, __tail = null;
for (let i = 0; i < __n; i++) {
  const node = { val: Number(__raw[3 + i]), next: null };
  if (!__head) __head = __tail = node;
  else { __tail.next = node; __tail = node; }
}
let __cur = reverseBetween(__head, __l, __r);
const __out = [];
while (__cur) { __out.push(__cur.val); __cur = __cur.next; }
console.log(__out.join(" "));
`,
    "tree-max-depth": `
const __raw = require("fs").readFileSync(0, "utf8").trim().split(/\\s+/);
const __m = Number(__raw[0]);
const __vals = __raw.slice(1, 1 + __m).map(Number);
let __root = null;
if (__m > 0 && __vals[0] !== -100001) {
  __root = { val: __vals[0], left: null, right: null };
  const q = [__root];
  let idx = 1;
  while (q.length && idx < __m) {
    const node = q.shift();
    if (idx < __m && __vals[idx] !== -100001) { node.left = { val: __vals[idx], left: null, right: null }; q.push(node.left); }
    idx++;
    if (idx < __m && __vals[idx] !== -100001) { node.right = { val: __vals[idx], left: null, right: null }; q.push(node.right); }
    idx++;
  }
}
console.log(String(maxDepth(__root)));
`,
    "tree-max-path-sum": `
const __raw = require("fs").readFileSync(0, "utf8").trim().split(/\\s+/);
const __m = Number(__raw[0]);
const __vals = __raw.slice(1, 1 + __m).map(Number);
let __root = null;
if (__m > 0 && __vals[0] !== -100001) {
  __root = { val: __vals[0], left: null, right: null };
  const q = [__root];
  let idx = 1;
  while (q.length && idx < __m) {
    const node = q.shift();
    if (idx < __m && __vals[idx] !== -100001) { node.left = { val: __vals[idx], left: null, right: null }; q.push(node.left); }
    idx++;
    if (idx < __m && __vals[idx] !== -100001) { node.right = { val: __vals[idx], left: null, right: null }; q.push(node.right); }
    idx++;
  }
}
console.log(String(maxPathSum(__root)));
`,
    "island-cluster-count": `
const __raw = require("fs").readFileSync(0, "utf8").trim().split(/\\s+/);
const __r = Number(__raw[0]);
const __c = Number(__raw[1]);
const __grid = [];
let __p = 2;
for (let i = 0; i < __r; i++) {
  const row = [];
  for (let j = 0; j < __c; j++) row.push(Number(__raw[__p++]));
  __grid.push(row);
}
console.log(String(countIslands(__grid)));
`,
    "minimum-word-transform": `
const __lines = require("fs").readFileSync(0, "utf8").split(/\\r?\\n/);
const __a = (__lines[0] || "").trim();
const __b = (__lines[1] || "").trim();
console.log(String(minWordTransform(__a, __b)));
`
};

const PYTHON_HARNESS = {
    "two-sum": `
import sys
__raw = sys.stdin.read().split()
__n = int(__raw[0])
__target = int(__raw[1])
__nums = [int(x) for x in __raw[2:2 + __n]]
__out = two_sum(__nums, __target)
print(" ".join(str(x) for x in __out))
`,
    "valid-parentheses": `
import sys
__s = sys.stdin.readline().strip()
print("true" if is_valid(__s) else "false")
`,
    "climbing-stairs": `
import sys
__n = int(sys.stdin.read().split()[0])
print(climb_stairs(__n))
`,
    "binary-search": `
import sys
__raw = sys.stdin.read().split()
__n = int(__raw[0])
__target = int(__raw[1])
__nums = [int(x) for x in __raw[2:2 + __n]]
print(search(__nums, __target))
`,
    "longest-substring": `
import sys
__s = sys.stdin.readline().strip()
print(length_of_longest_substring(__s))
`,
    "coin-change": `
import sys
__raw = sys.stdin.read().split()
__k = int(__raw[0])
__amount = int(__raw[1])
__coins = [int(x) for x in __raw[2:2 + __k]]
print(coin_change(__coins, __amount))
`,
    "equilibrium-index": `
import sys
__raw = sys.stdin.read().split()
__n = int(__raw[0])
__nums = [int(x) for x in __raw[1:1 + __n]]
print(balance_index(__nums))
`,
    "overlapping-shift-merger": `
import sys
__raw = sys.stdin.read().split()
__n = int(__raw[0])
__ivs = [[int(__raw[1 + 2*i]), int(__raw[2 + 2*i])] for i in range(__n)]
print(total_covered_time(__ivs))
`,
    "first-solo-char": `
import sys
__s = sys.stdin.readline().strip()
print(first_solo_char(__s))
`,
    "compact-run-encoder": `
import sys
__s = sys.stdin.readline().strip()
print(compress_runs(__s))
`,
    "next-taller-tower": `
import sys
__raw = sys.stdin.read().split()
__n = int(__raw[0])
__h = [int(x) for x in __raw[1:1 + __n]]
print(" ".join(str(x) for x in next_taller(__h)))
`,
    "skyline-banner-area": `
import sys
__raw = sys.stdin.read().split()
__n = int(__raw[0])
__h = [int(x) for x in __raw[1:1 + __n]]
print(max_banner_area(__h))
`,
    "summit-index": `
import sys
__raw = sys.stdin.read().split()
__n = int(__raw[0])
__arr = [int(x) for x in __raw[1:1 + __n]]
print(summit_index(__arr))
`,
    "cargo-ferry-capacity": `
import sys
__raw = sys.stdin.read().split()
__n = int(__raw[0])
__days = int(__raw[1])
__w = [int(x) for x in __raw[2:2 + __n]]
print(min_ferry_capacity(__w, __days))
`,
    "list-middle-value": `
import sys
class __ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next
__raw = sys.stdin.read().split()
__n = int(__raw[0])
__head = __tail = None
for __v in __raw[1:1 + __n]:
    __node = __ListNode(int(__v))
    if __head is None:
        __head = __tail = __node
    else:
        __tail.next = __node
        __tail = __node
print(middle_value(__head))
`,
    "reverse-list-segment": `
import sys
class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next
__raw = sys.stdin.read().split()
__n, __l, __r = int(__raw[0]), int(__raw[1]), int(__raw[2])
__head = __tail = None
for __v in __raw[3:3 + __n]:
    __node = ListNode(int(__v))
    if __head is None:
        __head = __tail = __node
    else:
        __tail.next = __node
        __tail = __node
__cur = reverse_between(__head, __l, __r)
__out = []
while __cur is not None:
    __out.append(str(__cur.val))
    __cur = __cur.next
print(" ".join(__out))
`,
    "tree-max-depth": `
import sys
from collections import deque
class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right
__raw = sys.stdin.read().split()
__m = int(__raw[0])
__vals = [int(x) for x in __raw[1:1 + __m]]
__root = None
if __m > 0 and __vals[0] != -100001:
    __root = TreeNode(__vals[0])
    __q = deque([__root])
    __i = 1
    while __q and __i < __m:
        __node = __q.popleft()
        if __i < __m and __vals[__i] != -100001:
            __node.left = TreeNode(__vals[__i])
            __q.append(__node.left)
        __i += 1
        if __i < __m and __vals[__i] != -100001:
            __node.right = TreeNode(__vals[__i])
            __q.append(__node.right)
        __i += 1
print(max_depth(__root))
`,
    "tree-max-path-sum": `
import sys
from collections import deque
class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right
__raw = sys.stdin.read().split()
__m = int(__raw[0])
__vals = [int(x) for x in __raw[1:1 + __m]]
__root = None
if __m > 0 and __vals[0] != -100001:
    __root = TreeNode(__vals[0])
    __q = deque([__root])
    __i = 1
    while __q and __i < __m:
        __node = __q.popleft()
        if __i < __m and __vals[__i] != -100001:
            __node.left = TreeNode(__vals[__i])
            __q.append(__node.left)
        __i += 1
        if __i < __m and __vals[__i] != -100001:
            __node.right = TreeNode(__vals[__i])
            __q.append(__node.right)
        __i += 1
print(max_path_sum(__root))
`,
    "island-cluster-count": `
import sys
__raw = sys.stdin.read().split()
__r, __c = int(__raw[0]), int(__raw[1])
__grid = []
__p = 2
for _ in range(__r):
    __grid.append([int(x) for x in __raw[__p:__p + __c]])
    __p += __c
print(count_islands(__grid))
`,
    "minimum-word-transform": `
import sys
__lines = sys.stdin.read().splitlines()
__a = __lines[0].strip() if len(__lines) > 0 else ""
__b = __lines[1].strip() if len(__lines) > 1 else ""
print(min_word_transform(__a, __b))
`
};

const CPP_HARNESS = {
    "two-sum": `
#include <iostream>
#include <vector>
using namespace std;
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, target;
    if (!(cin >> n >> target)) return 0;
    vector<int> nums(n);
    for (int i = 0; i < n; i++) cin >> nums[i];
    Solution sol;
    vector<int> res = sol.twoSum(nums, target);
    for (size_t i = 0; i < res.size(); i++) {
        if (i) cout << ' ';
        cout << res[i];
    }
    cout << '\\n';
    return 0;
}
`,
    "valid-parentheses": `
#include <iostream>
#include <string>
using namespace std;
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    string s;
    if (!(cin >> s)) return 0;
    Solution sol;
    cout << (sol.isValid(s) ? "true" : "false") << '\\n';
    return 0;
}
`,
    "climbing-stairs": `
#include <iostream>
using namespace std;
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    if (!(cin >> n)) return 0;
    Solution sol;
    cout << sol.climbStairs(n) << '\\n';
    return 0;
}
`,
    "binary-search": `
#include <iostream>
#include <vector>
using namespace std;
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, target;
    if (!(cin >> n >> target)) return 0;
    vector<int> nums(n);
    for (int i = 0; i < n; i++) cin >> nums[i];
    Solution sol;
    cout << sol.search(nums, target) << '\\n';
    return 0;
}
`,
    "longest-substring": `
#include <iostream>
#include <string>
using namespace std;
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    string s;
    if (!(cin >> s)) return 0;
    Solution sol;
    cout << sol.lengthOfLongestSubstring(s) << '\\n';
    return 0;
}
`,
    "coin-change": `
#include <iostream>
#include <vector>
using namespace std;
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int k, amount;
    if (!(cin >> k >> amount)) return 0;
    vector<int> coins(k);
    for (int i = 0; i < k; i++) cin >> coins[i];
    Solution sol;
    cout << sol.coinChange(coins, amount) << '\\n';
    return 0;
}
`,
    "equilibrium-index": `
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    if (!(cin >> n)) return 0;
    vector<int> nums(n);
    for (int i = 0; i < n; i++) cin >> nums[i];
    Solution sol;
    cout << sol.balanceIndex(nums) << '\\n';
    return 0;
}
`,
    "overlapping-shift-merger": `
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    if (!(cin >> n)) return 0;
    vector<vector<int>> ivs(n, vector<int>(2));
    for (int i = 0; i < n; i++) cin >> ivs[i][0] >> ivs[i][1];
    Solution sol;
    cout << sol.totalCoveredTime(ivs) << '\\n';
    return 0;
}
`,
    "first-solo-char": `
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    string s;
    if (!(cin >> s)) return 0;
    Solution sol;
    cout << sol.firstSoloChar(s) << '\\n';
    return 0;
}
`,
    "compact-run-encoder": `
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    string s;
    if (!(cin >> s)) return 0;
    Solution sol;
    cout << sol.compressRuns(s) << '\\n';
    return 0;
}
`,
    "next-taller-tower": `
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    if (!(cin >> n)) return 0;
    vector<int> h(n);
    for (int i = 0; i < n; i++) cin >> h[i];
    Solution sol;
    vector<int> res = sol.nextTaller(h);
    for (size_t i = 0; i < res.size(); i++) {
        if (i) cout << ' ';
        cout << res[i];
    }
    cout << '\\n';
    return 0;
}
`,
    "skyline-banner-area": `
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    if (!(cin >> n)) return 0;
    vector<int> h(n);
    for (int i = 0; i < n; i++) cin >> h[i];
    Solution sol;
    cout << sol.maxBannerArea(h) << '\\n';
    return 0;
}
`,
    "summit-index": `
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    if (!(cin >> n)) return 0;
    vector<int> arr(n);
    for (int i = 0; i < n; i++) cin >> arr[i];
    Solution sol;
    cout << sol.summitIndex(arr) << '\\n';
    return 0;
}
`,
    "cargo-ferry-capacity": `
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, days;
    if (!(cin >> n >> days)) return 0;
    vector<int> w(n);
    for (int i = 0; i < n; i++) cin >> w[i];
    Solution sol;
    cout << sol.minFerryCapacity(w, days) << '\\n';
    return 0;
}
`,
    "list-middle-value": `
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    if (!(cin >> n)) return 0;
    ListNode *head = nullptr, *tail = nullptr;
    for (int i = 0; i < n; i++) {
        int v; cin >> v;
        ListNode* node = new ListNode(v);
        if (!head) head = tail = node;
        else { tail->next = node; tail = node; }
    }
    Solution sol;
    cout << sol.middleValue(head) << '\\n';
    return 0;
}
`,
    "reverse-list-segment": `
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, l, r;
    if (!(cin >> n >> l >> r)) return 0;
    ListNode *head = nullptr, *tail = nullptr;
    for (int i = 0; i < n; i++) {
        int v; cin >> v;
        ListNode* node = new ListNode(v);
        if (!head) head = tail = node;
        else { tail->next = node; tail = node; }
    }
    Solution sol;
    ListNode* cur = sol.reverseBetween(head, l, r);
    bool first = true;
    while (cur) {
        if (!first) cout << ' ';
        cout << cur->val;
        first = false;
        cur = cur->next;
    }
    cout << '\\n';
    return 0;
}
`,
    "tree-max-depth": `
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int m;
    if (!(cin >> m)) return 0;
    vector<int> vals(m);
    for (int i = 0; i < m; i++) cin >> vals[i];
    TreeNode* root = nullptr;
    if (m > 0 && vals[0] != -100001) {
        root = new TreeNode(vals[0]);
        queue<TreeNode*> q;
        q.push(root);
        int idx = 1;
        while (!q.empty() && idx < m) {
            TreeNode* node = q.front(); q.pop();
            if (idx < m && vals[idx] != -100001) { node->left = new TreeNode(vals[idx]); q.push(node->left); }
            idx++;
            if (idx < m && vals[idx] != -100001) { node->right = new TreeNode(vals[idx]); q.push(node->right); }
            idx++;
        }
    }
    Solution sol;
    cout << sol.maxDepth(root) << '\\n';
    return 0;
}
`,
    "tree-max-path-sum": `
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int m;
    if (!(cin >> m)) return 0;
    vector<int> vals(m);
    for (int i = 0; i < m; i++) cin >> vals[i];
    TreeNode* root = nullptr;
    if (m > 0 && vals[0] != -100001) {
        root = new TreeNode(vals[0]);
        queue<TreeNode*> q;
        q.push(root);
        int idx = 1;
        while (!q.empty() && idx < m) {
            TreeNode* node = q.front(); q.pop();
            if (idx < m && vals[idx] != -100001) { node->left = new TreeNode(vals[idx]); q.push(node->left); }
            idx++;
            if (idx < m && vals[idx] != -100001) { node->right = new TreeNode(vals[idx]); q.push(node->right); }
            idx++;
        }
    }
    Solution sol;
    cout << sol.maxPathSum(root) << '\\n';
    return 0;
}
`,
    "island-cluster-count": `
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int r, c;
    if (!(cin >> r >> c)) return 0;
    vector<vector<int>> grid(r, vector<int>(c));
    for (int i = 0; i < r; i++)
        for (int j = 0; j < c; j++)
            cin >> grid[i][j];
    Solution sol;
    cout << sol.countIslands(grid) << '\\n';
    return 0;
}
`,
    "minimum-word-transform": `
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    string a, b;
    if (!(cin >> a >> b)) return 0;
    Solution sol;
    cout << sol.minWordTransform(a, b) << '\\n';
    return 0;
}
`
};

const JAVA_HARNESS = {
    "two-sum": `
public class Main {
    public static void main(String[] args) {
        java.util.Scanner sc = new java.util.Scanner(System.in);
        int n = sc.nextInt();
        int target = sc.nextInt();
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) nums[i] = sc.nextInt();
        int[] res = new Solution().twoSum(nums, target);
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < res.length; i++) {
            if (i > 0) sb.append(' ');
            sb.append(res[i]);
        }
        System.out.println(sb.toString());
    }
}
`,
    "valid-parentheses": `
public class Main {
    public static void main(String[] args) {
        java.util.Scanner sc = new java.util.Scanner(System.in);
        String s = sc.next();
        System.out.println(new Solution().isValid(s));
    }
}
`,
    "climbing-stairs": `
public class Main {
    public static void main(String[] args) {
        java.util.Scanner sc = new java.util.Scanner(System.in);
        int n = sc.nextInt();
        System.out.println(new Solution().climbStairs(n));
    }
}
`,
    "binary-search": `
public class Main {
    public static void main(String[] args) {
        java.util.Scanner sc = new java.util.Scanner(System.in);
        int n = sc.nextInt();
        int target = sc.nextInt();
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) nums[i] = sc.nextInt();
        System.out.println(new Solution().search(nums, target));
    }
}
`,
    "longest-substring": `
public class Main {
    public static void main(String[] args) {
        java.util.Scanner sc = new java.util.Scanner(System.in);
        String s = sc.next();
        System.out.println(new Solution().lengthOfLongestSubstring(s));
    }
}
`,
    "coin-change": `
public class Main {
    public static void main(String[] args) {
        java.util.Scanner sc = new java.util.Scanner(System.in);
        int k = sc.nextInt();
        int amount = sc.nextInt();
        int[] coins = new int[k];
        for (int i = 0; i < k; i++) coins[i] = sc.nextInt();
        System.out.println(new Solution().coinChange(coins, amount));
    }
}
`,
    "equilibrium-index": `
public class Main {
    public static void main(String[] args) {
        java.util.Scanner sc = new java.util.Scanner(System.in);
        int n = sc.nextInt();
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) nums[i] = sc.nextInt();
        System.out.println(new Solution().balanceIndex(nums));
    }
}
`,
    "overlapping-shift-merger": `
public class Main {
    public static void main(String[] args) {
        java.util.Scanner sc = new java.util.Scanner(System.in);
        int n = sc.nextInt();
        int[][] ivs = new int[n][2];
        for (int i = 0; i < n; i++) { ivs[i][0] = sc.nextInt(); ivs[i][1] = sc.nextInt(); }
        System.out.println(new Solution().totalCoveredTime(ivs));
    }
}
`,
    "first-solo-char": `
public class Main {
    public static void main(String[] args) {
        java.util.Scanner sc = new java.util.Scanner(System.in);
        String s = sc.next();
        System.out.println(new Solution().firstSoloChar(s));
    }
}
`,
    "compact-run-encoder": `
public class Main {
    public static void main(String[] args) {
        java.util.Scanner sc = new java.util.Scanner(System.in);
        String s = sc.next();
        System.out.println(new Solution().compressRuns(s));
    }
}
`,
    "next-taller-tower": `
public class Main {
    public static void main(String[] args) {
        java.util.Scanner sc = new java.util.Scanner(System.in);
        int n = sc.nextInt();
        int[] h = new int[n];
        for (int i = 0; i < n; i++) h[i] = sc.nextInt();
        int[] res = new Solution().nextTaller(h);
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < res.length; i++) {
            if (i > 0) sb.append(' ');
            sb.append(res[i]);
        }
        System.out.println(sb.toString());
    }
}
`,
    "skyline-banner-area": `
public class Main {
    public static void main(String[] args) {
        java.util.Scanner sc = new java.util.Scanner(System.in);
        int n = sc.nextInt();
        int[] h = new int[n];
        for (int i = 0; i < n; i++) h[i] = sc.nextInt();
        System.out.println(new Solution().maxBannerArea(h));
    }
}
`,
    "summit-index": `
public class Main {
    public static void main(String[] args) {
        java.util.Scanner sc = new java.util.Scanner(System.in);
        int n = sc.nextInt();
        int[] arr = new int[n];
        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();
        System.out.println(new Solution().summitIndex(arr));
    }
}
`,
    "cargo-ferry-capacity": `
public class Main {
    public static void main(String[] args) {
        java.util.Scanner sc = new java.util.Scanner(System.in);
        int n = sc.nextInt();
        int days = sc.nextInt();
        int[] w = new int[n];
        for (int i = 0; i < n; i++) w[i] = sc.nextInt();
        System.out.println(new Solution().minFerryCapacity(w, days));
    }
}
`,
    "list-middle-value": `
public class Main {
    public static void main(String[] args) {
        java.util.Scanner sc = new java.util.Scanner(System.in);
        int n = sc.nextInt();
        ListNode head = null, tail = null;
        for (int i = 0; i < n; i++) {
            ListNode node = new ListNode(sc.nextInt());
            if (head == null) head = tail = node;
            else { tail.next = node; tail = node; }
        }
        System.out.println(new Solution().middleValue(head));
    }
}
`,
    "reverse-list-segment": `
public class Main {
    public static void main(String[] args) {
        java.util.Scanner sc = new java.util.Scanner(System.in);
        int n = sc.nextInt(), l = sc.nextInt(), r = sc.nextInt();
        ListNode head = null, tail = null;
        for (int i = 0; i < n; i++) {
            ListNode node = new ListNode(sc.nextInt());
            if (head == null) head = tail = node;
            else { tail.next = node; tail = node; }
        }
        ListNode cur = new Solution().reverseBetween(head, l, r);
        StringBuilder sb = new StringBuilder();
        while (cur != null) {
            if (sb.length() > 0) sb.append(' ');
            sb.append(cur.val);
            cur = cur.next;
        }
        System.out.println(sb.toString());
    }
}
`,
    "tree-max-depth": `
public class Main {
    public static void main(String[] args) {
        java.util.Scanner sc = new java.util.Scanner(System.in);
        int m = sc.nextInt();
        int[] vals = new int[m];
        for (int i = 0; i < m; i++) vals[i] = sc.nextInt();
        TreeNode root = null;
        if (m > 0 && vals[0] != -100001) {
            root = new TreeNode(vals[0]);
            java.util.Queue<TreeNode> q = new java.util.LinkedList<>();
            q.add(root);
            int idx = 1;
            while (!q.isEmpty() && idx < m) {
                TreeNode node = q.poll();
                if (idx < m && vals[idx] != -100001) { node.left = new TreeNode(vals[idx]); q.add(node.left); }
                idx++;
                if (idx < m && vals[idx] != -100001) { node.right = new TreeNode(vals[idx]); q.add(node.right); }
                idx++;
            }
        }
        System.out.println(new Solution().maxDepth(root));
    }
}
`,
    "tree-max-path-sum": `
public class Main {
    public static void main(String[] args) {
        java.util.Scanner sc = new java.util.Scanner(System.in);
        int m = sc.nextInt();
        int[] vals = new int[m];
        for (int i = 0; i < m; i++) vals[i] = sc.nextInt();
        TreeNode root = null;
        if (m > 0 && vals[0] != -100001) {
            root = new TreeNode(vals[0]);
            java.util.Queue<TreeNode> q = new java.util.LinkedList<>();
            q.add(root);
            int idx = 1;
            while (!q.isEmpty() && idx < m) {
                TreeNode node = q.poll();
                if (idx < m && vals[idx] != -100001) { node.left = new TreeNode(vals[idx]); q.add(node.left); }
                idx++;
                if (idx < m && vals[idx] != -100001) { node.right = new TreeNode(vals[idx]); q.add(node.right); }
                idx++;
            }
        }
        System.out.println(new Solution().maxPathSum(root));
    }
}
`,
    "island-cluster-count": `
public class Main {
    public static void main(String[] args) {
        java.util.Scanner sc = new java.util.Scanner(System.in);
        int r = sc.nextInt(), c = sc.nextInt();
        int[][] grid = new int[r][c];
        for (int i = 0; i < r; i++)
            for (int j = 0; j < c; j++)
                grid[i][j] = sc.nextInt();
        System.out.println(new Solution().countIslands(grid));
    }
}
`,
    "minimum-word-transform": `
public class Main {
    public static void main(String[] args) {
        java.util.Scanner sc = new java.util.Scanner(System.in);
        String a = sc.next(), b = sc.next();
        System.out.println(new Solution().minWordTransform(a, b));
    }
}
`
};

const HARNESSES = {
    javascript: JS_HARNESS,
    python: PYTHON_HARNESS,
    cpp: CPP_HARNESS,
    java: JAVA_HARNESS
};

const SUPPORTED_LANGUAGES = Object.keys(HARNESSES);

const STARTER_SIX = new Set([
    "two-sum",
    "valid-parentheses",
    "climbing-stairs",
    "binary-search",
    "longest-substring",
    "coin-change"
]);

function getPrelude(slug, language) {
    if (STARTER_SIX.has(slug)) return "";

    if (language === "cpp") {
        let extra = "";
        if (slug === "list-middle-value" || slug === "reverse-list-segment") {
            extra = `struct ListNode {\n    int val;\n    ListNode* next;\n    ListNode(int v = 0, ListNode* n = nullptr) : val(v), next(n) {}\n};\n`;
        } else if (slug === "tree-max-depth" || slug === "tree-max-path-sum") {
            extra = `struct TreeNode {\n    int val;\n    TreeNode* left;\n    TreeNode* right;\n    TreeNode(int v = 0, TreeNode* l = nullptr, TreeNode* r = nullptr) : val(v), left(l), right(r) {}\n};\n`;
        }
        return `#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\n#include <queue>\n#include <stack>\n#include <unordered_map>\n#include <climits>\nusing namespace std;\n${extra}`;
    }

    if (language === "java") {
        let extra = "import java.util.*;\n";
        if (slug === "list-middle-value" || slug === "reverse-list-segment") {
            extra += `class ListNode {\n    int val;\n    ListNode next;\n    ListNode() {}\n    ListNode(int val) { this.val = val; }\n    ListNode(int val, ListNode next) { this.val = val; this.next = next; }\n}\n`;
        } else if (slug === "tree-max-depth" || slug === "tree-max-path-sum") {
            extra += `class TreeNode {\n    int val;\n    TreeNode left;\n    TreeNode right;\n    TreeNode() {}\n    TreeNode(int val) { this.val = val; }\n    TreeNode(int val, TreeNode left, TreeNode right) { this.val = val; this.left = left; this.right = right; }\n}\n`;
        }
        return extra;
    }

    return "";
}

// Returns one complete program with the user's code plus the harness.
// Returns null when this problem or language has no checker harness yet.
function buildProgram(slug, language, code) {
    const harnesses = HARNESSES[language];
    if (!harnesses) return null;

    const harness = harnesses[slug];
    if (!harness) return null;

    const userCode = String(code || "").replace(/\r\n/g, "\n");

    // For Java the user's class must stay non-public so that Main can be public.
    const safeCode = language === "java"
        ? userCode.replace(/public\s+(?=class\s+Solution\b)/, "")
        : userCode;

    const prelude = getPrelude(slug, language);
    return `${prelude}${safeCode}\n${harness}`;
}

module.exports = { buildProgram, SUPPORTED_LANGUAGES };
