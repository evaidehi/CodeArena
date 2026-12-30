// Static sample problem definitions for the CodeArena Workspace.
// IDs match links from Practice, Dashboard, and Profile pages.
// Replace with API/Judge0/OpenAI integration during backend development.

export const LANGUAGES = [
  { id: "javascript", label: "JavaScript", fileExt: "solution.js" },
  { id: "python", label: "Python", fileExt: "solution.py" },
  { id: "cpp", label: "C++", fileExt: "solution.cpp" },
  { id: "java", label: "Java", fileExt: "Solution.java" },
];

export const WORKSPACE_PROBLEMS = [
  {
    id: "two-sum",
    title: "Two Sum",
    difficulty: "Easy",
    topic: "Arrays",
    acceptance: "53.8%",
    description:
      "Given an array of integers `nums` and an integer `target`, return the indices of the two numbers such that they add up to `target`. You may assume that each input has exactly one solution, and you may not use the same element twice.",
    examples: [
      {
        input: "nums = [2, 7, 11, 15], target = 9",
        output: "[0, 1]",
        explanation: "Because nums[0] + nums[1] == 2 + 7 == 9, we return [0, 1].",
      },
      {
        input: "nums = [3, 2, 4], target = 6",
        output: "[1, 2]",
        explanation: "nums[1] + nums[2] == 2 + 4 == 6.",
      },
    ],
    constraints: [
      "2 <= nums.length <= 10^4",
      "-10^9 <= nums[i] <= 10^9",
      "-10^9 <= target <= 10^9",
      "Only one valid answer exists.",
    ],
    hints: [
      "A brute-force nested loop checks every pair in O(n^2) time. Can you look up the complement faster?",
      "Store each visited number and its index inside a hash map as you iterate once through the array.",
    ],
    aiHint:
      "Mock AI Hint: Track previously seen numbers in a Map (`value -> index`). For each element `x`, compute `need = target - x`. If `need` is already in the map, return `[map.get(need), i]` in O(n) time and O(n) space.",
    aiExplanation:
      "Mock AI Explanation: Instead of scanning the array twice for every element, a hash map turns the complement lookup into an O(1) average-time check. Insert the current element only after checking so you never pair an index with itself.",
    testCases: [
      {
        id: "case-1",
        label: "Case 1",
        input: "nums = [2, 7, 11, 15], target = 9",
        expected: "[0, 1]",
      },
      {
        id: "case-2",
        label: "Case 2",
        input: "nums = [3, 2, 4], target = 6",
        expected: "[1, 2]",
      },
      {
        id: "case-3",
        label: "Case 3",
        input: "nums = [3, 3], target = 6",
        expected: "[0, 1]",
      },
    ],
    starterCode: {
      javascript: `/**
 * @param {number[]} nums
 * @param {number} target
 * @return {number[]}
 */
function twoSum(nums, target) {
  const seen = new Map();

  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) {
      return [seen.get(need), i];
    }
    seen.set(nums[i], i);
  }

  return [];
}
`,
      python: `def two_sum(nums, target):
    seen = {}
    for i, num in enumerate(nums):
        need = target - num
        if need in seen:
            return [seen[need], i]
        seen[num] = i
    return []
`,
      cpp: `#include <unordered_map>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        unordered_map<int, int> seen;
        for (int i = 0; i < nums.size(); i++) {
            int need = target - nums[i];
            if (seen.count(need)) {
                return {seen[need], i};
            }
            seen[nums[i]] = i;
        }
        return {};
    }
};
`,
      java: `import java.util.HashMap;
import java.util.Map;

class Solution {
    public int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int need = target - nums[i];
            if (seen.containsKey(need)) {
                return new int[] { seen.get(need), i };
            }
            seen.put(nums[i], i);
        }
        return new int[] {};
    }
}
`,
    },
  },
  {
    id: "valid-parentheses",
    title: "Valid Parentheses",
    difficulty: "Easy",
    topic: "Stack & Queue",
    acceptance: "41.2%",
    description:
      "Given a string `s` containing only the characters `(`, `)`, `{`, `}`, `[` and `]`, determine if the input string is valid. Brackets must be closed by the same type and in the correct nested order.",
    examples: [
      {
        input: 's = "()[]{}"',
        output: "true",
        explanation: "Every opening bracket is closed by its matching pair in order.",
      },
      {
        input: 's = "(]"',
        output: "false",
        explanation: "Opening `(` does not match closing `]`.",
      },
    ],
    constraints: [
      "1 <= s.length <= 10^4",
      "s consists of parentheses only: '()[]{}'.",
    ],
    hints: [
      "The most recently opened bracket must always be the first one to close.",
      "Push opening brackets onto a stack and pop to compare when you see a closing bracket.",
    ],
    aiHint:
      "Mock AI Hint: Use a stack plus a closing-to-opening lookup map (`')': '('`, etc.). If a closing bracket arrives when the stack is empty or doesn't match the top element, return `false`.",
    aiExplanation:
      "Mock AI Explanation: Stacks follow Last-In, First-Out (LIFO), which mirrors nested brackets naturally. At the end of the scan, verify `stack.length === 0` so unclosed openers fail.",
    testCases: [
      { id: "case-1", label: "Case 1", input: 's = "()"', expected: "true" },
      { id: "case-2", label: "Case 2", input: 's = "()[]{}"', expected: "true" },
      { id: "case-3", label: "Case 3", input: 's = "(]"', expected: "false" },
    ],
    starterCode: {
      javascript: `function isValid(s) {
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
      python: `def is_valid(s: str) -> bool:
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in s:
        if ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
        else:
            stack.append(ch)
    return len(stack) == 0
`,
      cpp: `#include <stack>
#include <string>
using namespace std;

class Solution {
public:
    bool isValid(string s) {
        stack<char> st;
        for (char c : s) {
            if (c == '(' || c == '[' || c == '{') st.push(c);
            else {
                if (st.empty()) return false;
                char top = st.top(); st.pop();
                if ((c == ')' && top != '(') ||
                    (c == ']' && top != '[') ||
                    (c == '}' && top != '{')) return false;
            }
        }
        return st.empty();
    }
};
`,
      java: `import java.util.ArrayDeque;
import java.util.Deque;

class Solution {
    public boolean isValid(String s) {
        Deque<Character> stack = new ArrayDeque<>();
        for (char c : s.toCharArray()) {
            if (c == '(') stack.push(')');
            else if (c == '[') stack.push(']');
            else if (c == '{') stack.push('}');
            else if (stack.isEmpty() || stack.pop() != c) return false;
        }
        return stack.isEmpty();
    }
}
`,
    },
  },
  {
    id: "shortest-path-grid",
    title: "Weighted Grid Shortest Path",
    difficulty: "Medium",
    topic: "Graphs",
    acceptance: "64.0%",
    description:
      "Given an `N x M` grid of non-negative terrain weights, find the minimum total cost to travel from the top-left cell `(0, 0)` to the bottom-right cell `(N - 1, M - 1)`. You may move up, down, left, or right.",
    examples: [
      {
        input: "grid = [[1,3,1],[1,5,1],[4,2,1]]",
        output: "7",
        explanation: "Path 1 -> 3 -> 1 -> 1 -> 1 minimizes total energy cost to 7.",
      },
      {
        input: "grid = [[1,2],[1,1]]",
        output: "3",
        explanation: "Move down then right: 1 + 1 + 1 = 3.",
      },
    ],
    constraints: [
      "1 <= N, M <= 200",
      "0 <= grid[r][c] <= 1000",
      "All edge weights are non-negative.",
    ],
    hints: [
      "Because all cell weights are non-negative and movement works in 4 directions, Dijkstra's algorithm applies.",
      "Store `(cost, row, col)` in a min-heap and skip stale entries whose cost exceeds `dist[row][col]`.",
    ],
    aiHint:
      "Mock AI Hint: Initialize `dist[r][c] = Infinity` and `dist[0][0] = grid[0][0]`. Pop the lowest-cost cell from a priority queue and relax its 4 neighbors until reaching `(N - 1, M - 1)`.",
    aiExplanation:
      "Mock AI Explanation: Plain BFS finds the fewest steps, not the lowest weight. A min-heap ensures the first time we pop the destination cell, we have guaranteed the global minimum path cost in O(N*M log(N*M)).",
    testCases: [
      {
        id: "case-1",
        label: "Case 1",
        input: "grid = [[1,3,1],[1,5,1],[4,2,1]]",
        expected: "7",
      },
      {
        id: "case-2",
        label: "Case 2",
        input: "grid = [[1,2],[1,1]]",
        expected: "3",
      },
    ],
    starterCode: {
      javascript: `function minPathCost(grid) {
  const rows = grid.length;
  const cols = grid[0].length;
  const dist = Array.from({ length: rows }, () => Array(cols).fill(Infinity));
  dist[0][0] = grid[0][0];

  // TODO: Implement min-heap Dijkstra traversal
  return dist[rows - 1][cols - 1];
}
`,
      python: `import heapq

def min_path_cost(grid):
    rows, cols = len(grid), len(grid[0])
    dist = [[float("inf")] * cols for _ in range(rows)]
    dist[0][0] = grid[0][0]
    pq = [(grid[0][0], 0, 0)]

    # TODO: Relax 4-direction neighbors until reaching bottom-right
    return dist[rows - 1][cols - 1]
`,
      cpp: `#include <queue>
#include <vector>
using namespace std;

class Solution {
public:
    int minPathCost(vector<vector<int>>& grid) {
        int rows = grid.size(), cols = grid[0].size();
        // TODO: Use priority_queue for Dijkstra on grid
        return 0;
    }
};
`,
      java: `import java.util.PriorityQueue;

class Solution {
    public int minPathCost(int[][] grid) {
        int rows = grid.length, cols = grid[0].length;
        // TODO: Use PriorityQueue<int[]> for Dijkstra on grid
        return 0;
    }
}
`,
    },
  },
  {
    id: "coin-change",
    title: "Coin Change",
    difficulty: "Medium",
    topic: "Dynamic Programming",
    acceptance: "44.6%",
    description:
      "You are given an integer array `coins` representing coin denominations and an integer `amount`. Return the fewest number of coins needed to make up that amount, or `-1` if it cannot be made.",
    examples: [
      {
        input: "coins = [1, 2, 5], amount = 11",
        output: "3",
        explanation: "11 = 5 + 5 + 1 uses 3 coins.",
      },
      {
        input: "coins = [2], amount = 3",
        output: "-1",
        explanation: "No combination of 2s sums to 3.",
      },
    ],
    constraints: [
      "1 <= coins.length <= 12",
      "1 <= coins[i] <= 2^31 - 1",
      "0 <= amount <= 10^4",
    ],
    hints: [
      "Greedy (picking the largest coin) fails for cases like `coins = [1, 3, 4], amount = 6`.",
      "Build a 1D DP array where `dp[x]` is the minimum coins needed to form amount `x`.",
    ],
    aiHint:
      "Mock AI Hint: Create `dp` of size `amount + 1` filled with `Infinity`, with `dp[0] = 0`. For every `x` from `1` to `amount`, update `dp[x] = Math.min(dp[x], dp[x - coin] + 1)`.",
    aiExplanation:
      "Mock AI Explanation: Bottom-up DP avoids deep recursion overhead and evaluates every sub-amount once, achieving O(amount * coins.length) time and O(amount) memory.",
    testCases: [
      {
        id: "case-1",
        label: "Case 1",
        input: "coins = [1, 2, 5], amount = 11",
        expected: "3",
      },
      {
        id: "case-2",
        label: "Case 2",
        input: "coins = [2], amount = 3",
        expected: "-1",
      },
    ],
    starterCode: {
      javascript: `function coinChange(coins, amount) {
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
      python: `def coin_change(coins, amount):
    dp = [float("inf")] * (amount + 1)
    dp[0] = 0
    for x in range(1, amount + 1):
        for coin in coins:
            if x - coin >= 0:
                dp[x] = min(dp[x], dp[x - coin] + 1)
    return -1 if dp[amount] == float("inf") else dp[amount]
`,
      cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int coinChange(vector<int>& coins, int amount) {
        vector<int> dp(amount + 1, amount + 1);
        dp[0] = 0;
        for (int x = 1; x <= amount; x++) {
            for (int coin : coins) {
                if (x - coin >= 0) {
                    dp[x] = min(dp[x], dp[x - coin] + 1);
                }
            }
        }
        return dp[amount] > amount ? -1 : dp[amount];
    }
};
`,
      java: `import java.util.Arrays;

class Solution {
    public int coinChange(int[] coins, int amount) {
        int[] dp = new int[amount + 1];
        Arrays.fill(dp, amount + 1);
        dp[0] = 0;
        for (int x = 1; x <= amount; x++) {
            for (int coin : coins) {
                if (x - coin >= 0) {
                    dp[x] = Math.min(dp[x], dp[x - coin] + 1);
                }
            }
        }
        return dp[amount] > amount ? -1 : dp[amount];
    }
}
`,
    },
  },
  {
    id: "merge-k-sorted-lists",
    title: "Merge K Sorted Lists",
    difficulty: "Hard",
    topic: "Linked Lists",
    acceptance: "53.2%",
    description:
      "You are given an array of `k` sorted linked lists. Merge all the linked lists into one sorted linked list and return its head in optimal time complexity.",
    examples: [
      {
        input: "lists = [[1,4,5],[1,3,4],[2,6]]",
        output: "[1,1,2,3,4,4,5,6]",
        explanation: "All three sorted chains merge into a single ascending list.",
      },
      {
        input: "lists = []",
        output: "[]",
        explanation: "Merging zero lists returns an empty list.",
      },
    ],
    constraints: [
      "k == lists.length",
      "0 <= k <= 10^4",
      "Each lists[i] is sorted in ascending order.",
    ],
    hints: [
      "Merging lists one by one takes O(kN) time. Pairwise divide-and-conquer cuts it to O(N log k).",
      "Alternatively, maintain a min-heap holding the current head node of each non-empty list.",
    ],
    aiHint:
      "Mock AI Hint: Pair up lists iteratively (merge 0 with 1, 2 with 3, etc.) and repeat until one list remains. This needs O(1) extra heap space with O(N log k) runtime.",
    aiExplanation:
      "Mock AI Explanation: Both min-heap and divide-and-conquer achieve O(N log k). Divide-and-conquer is especially concise in JavaScript because it reuses a standard mergeTwoLists helper.",
    testCases: [
      {
        id: "case-1",
        label: "Case 1",
        input: "lists = [[1,4,5],[1,3,4],[2,6]]",
        expected: "[1,1,2,3,4,4,5,6]",
      },
      { id: "case-2", label: "Case 2", input: "lists = []", expected: "[]" },
    ],
    starterCode: {
      javascript: `function mergeKLists(lists) {
  if (!lists.length) return null;

  // TODO: Implement pairwise merge or min-heap
  return lists[0];
}
`,
      python: `def merge_k_lists(lists):
    if not lists:
        return None

    # TODO: Implement heapq merge or divide-and-conquer
    return lists[0]
`,
      cpp: `#include <vector>
using namespace std;

class Solution {
public:
    ListNode* mergeKLists(vector<ListNode*>& lists) {
        // TODO: Implement min-heap or divide-and-conquer merge
        return nullptr;
    }
};
`,
      java: `class Solution {
    public ListNode mergeKLists(ListNode[] lists) {
        // TODO: Implement PriorityQueue or divide-and-conquer merge
        return null;
    }
}
`,
    },
  },
];

export function findProblemIndex(problemId) {
  if (!problemId) return 0;
  const idx = WORKSPACE_PROBLEMS.findIndex((p) => p.id === problemId);
  return idx >= 0 ? idx : 0;
}
