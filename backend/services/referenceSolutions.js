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
`
};

function getReferenceSolution(slug) {
    return REFERENCE_SOLUTIONS[slug] || null;
}

module.exports = { getReferenceSolution };
