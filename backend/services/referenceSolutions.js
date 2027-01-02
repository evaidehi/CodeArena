// Correct JavaScript reference solutions used only on the backend to compute
// expected outputs for custom inputs on Judge0. Never sent to the frontend.

const REFERENCE_SOLUTIONS = {
    "two-sum": `function twoSum(nums, target) {
  if (!Array.isArray(nums) || nums.length < 2 || Number.isNaN(target) || nums.some(Number.isNaN)) {
    throw new Error("Invalid input");
  }
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) {
      return [seen.get(need), i];
    }
    seen.set(nums[i], i);
  }
  throw new Error("No valid pair found");
}
`,
    "valid-parentheses": `function isValid(s) {
  if (typeof s !== "string" || !s.length || /[^()\\[\\]{}]/.test(s)) {
    throw new Error("Invalid input");
  }
  const pairs = { ")": "(", "]": "[", "}": "{" };
  const stack = [];
  for (const ch of s) {
    if (ch in pairs) {
      if (stack.pop() !== pairs[ch]) return false;
    } else {
      stack.push(ch);
    }
  }
  return stack.length === 0;
}
`,
    "climbing-stairs": `function climbStairs(n) {
  if (!Number.isInteger(n) || n < 1 || n > 45) {
    throw new Error("Invalid input");
  }
  let a = 1;
  let b = 1;
  for (let i = 2; i <= n; i++) {
    const next = a + b;
    a = b;
    b = next;
  }
  return b;
}
`,
    "binary-search": `function search(nums, target) {
  if (!Array.isArray(nums) || nums.length < 1 || Number.isNaN(target) || nums.some(Number.isNaN)) {
    throw new Error("Invalid input");
  }
  let left = 0;
  let right = nums.length - 1;
  while (left <= right) {
    const mid = (left + right) >> 1;
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) left = mid + 1;
    else right = mid - 1;
  }
  return -1;
}
`,
    "longest-substring": `function lengthOfLongestSubstring(s) {
  if (typeof s !== "string" || s.length === 0) {
    throw new Error("Invalid input");
  }
  const lastSeen = new Map();
  let start = 0;
  let best = 0;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (lastSeen.has(ch) && lastSeen.get(ch) >= start) {
      start = lastSeen.get(ch) + 1;
    }
    lastSeen.set(ch, i);
    best = Math.max(best, i - start + 1);
  }
  return best;
}
`,
    "coin-change": `function coinChange(coins, amount) {
  if (!Array.isArray(coins) || coins.length < 1 || !Number.isInteger(amount) || amount < 0 || coins.some((c) => !Number.isInteger(c) || c <= 0)) {
    throw new Error("Invalid input");
  }
  const dp = Array(amount + 1).fill(Infinity);
  dp[0] = 0;
  for (let x = 1; x <= amount; x++) {
    for (const coin of coins) {
      if (x - coin >= 0) {
        dp[x] = Math.min(dp[x], dp[x - coin] + 1);
      }
    }
  }
  return dp[amount] === Infinity ? -1 : dp[amount];
}
`,
    "equilibrium-index": `function balanceIndex(nums) {
  if (!Array.isArray(nums) || nums.length < 1) throw new Error("Invalid input");
  let total = 0;
  for (const x of nums) total += x;
  let left = 0;
  for (let i = 0; i < nums.length; i++) {
    if (left === total - left - nums[i]) return i;
    left += nums[i];
  }
  return -1;
}
`,
    "overlapping-shift-merger": `function totalCoveredTime(intervals) {
  if (!Array.isArray(intervals) || intervals.length < 1) throw new Error("Invalid input");
  const sorted = intervals.map((iv) => [iv[0], iv[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  let total = 0;
  let curStart = sorted[0][0];
  let curEnd = sorted[0][1];
  for (let i = 1; i < sorted.length; i++) {
    const [s, e] = sorted[i];
    if (s <= curEnd) {
      if (e > curEnd) curEnd = e;
    } else {
      total += curEnd - curStart;
      curStart = s;
      curEnd = e;
    }
  }
  total += curEnd - curStart;
  return total;
}
`,
    "first-solo-char": `function firstSoloChar(s) {
  if (typeof s !== "string" || !s.length) throw new Error("Invalid input");
  const freq = new Array(26).fill(0);
  for (let i = 0; i < s.length; i++) freq[s.charCodeAt(i) - 97]++;
  for (let i = 0; i < s.length; i++) {
    if (freq[s.charCodeAt(i) - 97] === 1) return i;
  }
  return -1;
}
`,
    "compact-run-encoder": `function compressRuns(s) {
  if (typeof s !== "string" || !s.length) throw new Error("Invalid input");
  let out = "";
  let count = 1;
  for (let i = 1; i <= s.length; i++) {
    if (i < s.length && s[i] === s[i - 1]) {
      count++;
    } else {
      out += count > 1 ? s[i - 1] + count : s[i - 1];
      count = 1;
    }
  }
  return out;
}
`,
    "next-taller-tower": `function nextTaller(heights) {
  if (!Array.isArray(heights) || !heights.length) throw new Error("Invalid input");
  const n = heights.length;
  const ans = new Array(n).fill(0);
  const stack = [];
  for (let i = 0; i < n; i++) {
    while (stack.length && heights[i] > heights[stack[stack.length - 1]]) {
      const idx = stack.pop();
      ans[idx] = i - idx;
    }
    stack.push(i);
  }
  return ans;
}
`,
    "skyline-banner-area": `function maxBannerArea(heights) {
  if (!Array.isArray(heights) || !heights.length) throw new Error("Invalid input");
  const stack = [];
  let best = 0;
  for (let i = 0; i <= heights.length; i++) {
    const h = i === heights.length ? 0 : heights[i];
    while (stack.length && heights[stack[stack.length - 1]] > h) {
      const height = heights[stack.pop()];
      const width = stack.length ? i - stack[stack.length - 1] - 1 : i;
      const area = height * width;
      if (area > best) best = area;
    }
    stack.push(i);
  }
  return best;
}
`,
    "summit-index": `function summitIndex(arr) {
  if (!Array.isArray(arr) || arr.length < 3) throw new Error("Invalid input");
  let lo = 0;
  let hi = arr.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (arr[mid] < arr[mid + 1]) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}
`,
    "cargo-ferry-capacity": `function minFerryCapacity(weights, days) {
  if (!Array.isArray(weights) || !weights.length || !Number.isInteger(days) || days < 1) {
    throw new Error("Invalid input");
  }
  let lo = 0;
  let hi = 0;
  for (const w of weights) {
    if (w > lo) lo = w;
    hi += w;
  }
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    let need = 1;
    let load = 0;
    for (const w of weights) {
      if (load + w > mid) {
        need++;
        load = 0;
      }
      load += w;
    }
    if (need <= days) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}
`,
    "list-middle-value": `function middleValue(head) {
  let slow = head;
  let fast = head;
  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
  }
  return slow ? slow.val : 0;
}
`,
    "reverse-list-segment": `function reverseBetween(head, left, right) {
  const dummy = { val: 0, next: head };
  let prev = dummy;
  for (let i = 1; i < left; i++) prev = prev.next;
  let cur = prev.next;
  for (let i = 0; i < right - left; i++) {
    const nxt = cur.next;
    cur.next = nxt.next;
    nxt.next = prev.next;
    prev.next = nxt;
  }
  return dummy.next;
}
`,
    "tree-max-depth": `function maxDepth(root) {
  if (!root) return 0;
  return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
}
`,
    "tree-max-path-sum": `function maxPathSum(root) {
  let best = -Infinity;
  function dfs(node) {
    if (!node) return 0;
    const l = Math.max(0, dfs(node.left));
    const r = Math.max(0, dfs(node.right));
    best = Math.max(best, node.val + l + r);
    return node.val + Math.max(l, r);
  }
  dfs(root);
  return best;
}
`,
    "island-cluster-count": `function countIslands(grid) {
  if (!Array.isArray(grid) || !grid.length) return 0;
  const rows = grid.length;
  const cols = grid[0].length;
  let count = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] === 1) {
        count++;
        const stack = [[r, c]];
        grid[r][c] = 0;
        while (stack.length) {
          const [cr, cc] = stack.pop();
          const dirs = [[1,0],[-1,0],[0,1],[0,-1]];
          for (const [dr, dc] of dirs) {
            const nr = cr + dr;
            const nc = cc + dc;
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] === 1) {
              grid[nr][nc] = 0;
              stack.push([nr, nc]);
            }
          }
        }
      }
    }
  }
  return count;
}
`,
    "minimum-word-transform": `function minWordTransform(a, b) {
  const m = a.length;
  const n = b.length;
  let prev = new Array(n + 1);
  for (let j = 0; j <= n; j++) prev[j] = j;
  for (let i = 1; i <= m; i++) {
    const cur = new Array(n + 1);
    cur[0] = i;
    for (let j = 1; j <= n; j++) {
      if (a[i - 1] === b[j - 1]) cur[j] = prev[j - 1];
      else cur[j] = 1 + Math.min(prev[j - 1], prev[j], cur[j - 1]);
    }
    prev = cur;
  }
  return prev[n];
}
`
};

function getReferenceSolution(slug) {
    return REFERENCE_SOLUTIONS[slug] || null;
}

module.exports = { getReferenceSolution };
