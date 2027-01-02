-- 14 additional original problems for CodeArena (total 20 problems).
-- Safe to run without deleting users or submissions.

BEGIN;

INSERT INTO problems (slug, title, description, difficulty, topic, input_format, output_format, constraints, xp_reward, starter_code, hints)
VALUES
(
    'equilibrium-index',
    'Balance Pivot Index',
    'Given an integer array nums, find the leftmost 0-based index i such that the sum of all elements strictly to the left of i equals the sum of all elements strictly to the right of i. An empty side has sum 0. Return -1 if no such index exists.',
    'Easy',
    'Arrays',
    'Line 1: integer n. Line 2: n space-separated integers nums.',
    'A single integer: the leftmost balance index, or -1.',
    '1 <= n <= 10000. -10000 <= nums[i] <= 10000.',
    10,
    jsonb_build_object(
        'javascript', $js$function balanceIndex(nums) {
  // Write your solution here
  return -1;
}
$js$,
        'python', $py$def balance_index(nums):
    # Write your solution here
    return -1
$py$,
        'cpp', $cpp$#include <vector>
using namespace std;

class Solution {
public:
    int balanceIndex(vector<int>& nums) {
        // Write your solution here
        return -1;
    }
};
$cpp$,
        'java', $java$class Solution {
    public int balanceIndex(int[] nums) {
        // Write your solution here
        return -1;
    }
}
$java$
    ),
    jsonb_build_array(
        'Compute the total sum of the array first.',
        'Track the running left sum as you scan left to right; right sum is total - leftSum - nums[i].'
    )
),
(
    'overlapping-shift-merger',
    'Overlapping Shift Merger',
    'You are given n work shifts, each represented as [start, end] with start <= end. Merge all overlapping or touching shifts (for example [1, 4] and [4, 6] merge into [1, 6]), and return the total covered duration across all merged shifts.',
    'Medium',
    'Arrays',
    'Line 1: integer n. Next n lines: two integers start and end.',
    'A single integer: total covered duration after merging.',
    '1 <= n <= 10000. 0 <= start <= end <= 1000000.',
    25,
    jsonb_build_object(
        'javascript', $js$function totalCoveredTime(intervals) {
  // Write your solution here
  return 0;
}
$js$,
        'python', $py$def total_covered_time(intervals):
    # Write your solution here
    return 0
$py$,
        'cpp', $cpp$#include <vector>
using namespace std;

class Solution {
public:
    long long totalCoveredTime(vector<vector<int>>& intervals) {
        // Write your solution here
        return 0;
    }
};
$cpp$,
        'java', $java$class Solution {
    public long totalCoveredTime(int[][] intervals) {
        // Write your solution here
        return 0L;
    }
}
$java$
    ),
    jsonb_build_array(
        'Sort the shifts by their start time.',
        'Maintain the current merged interval [curStart, curEnd] and extend curEnd whenever the next shift starts at or before curEnd.'
    )
),
(
    'first-solo-char',
    'First Solo Character',
    'Given a non-empty string s of lowercase English letters, find the 0-based index of the first character that appears exactly once in s. If every character appears more than once, return -1.',
    'Easy',
    'Strings',
    'Line 1: string s.',
    'A single integer: the 0-based index or -1.',
    '1 <= s.length <= 20000. s contains only ''a''-''z''.',
    10,
    jsonb_build_object(
        'javascript', $js$function firstSoloChar(s) {
  // Write your solution here
  return -1;
}
$js$,
        'python', $py$def first_solo_char(s: str) -> int:
    # Write your solution here
    return -1
$py$,
        'cpp', $cpp$#include <string>
using namespace std;

class Solution {
public:
    int firstSoloChar(string s) {
        // Write your solution here
        return -1;
    }
};
$cpp$,
        'java', $java$class Solution {
    public int firstSoloChar(String s) {
        // Write your solution here
        return -1;
    }
}
$java$
    ),
    jsonb_build_array(
        'Count the frequency of each of the 26 letters.',
        'Scan s from left to right and return the first index whose letter has frequency 1.'
    )
),
(
    'compact-run-encoder',
    'Compact Run Encoder',
    'Given a string s of lowercase English letters, compress consecutive identical characters: if a character repeats k >= 2 times in a row, replace that run with the character followed by k. Single characters (k = 1) stay unchanged.',
    'Medium',
    'Strings',
    'Line 1: string s.',
    'The compressed string.',
    '1 <= s.length <= 20000. s contains only ''a''-''z''.',
    25,
    jsonb_build_object(
        'javascript', $js$function compressRuns(s) {
  // Write your solution here
  return "";
}
$js$,
        'python', $py$def compress_runs(s: str) -> str:
    # Write your solution here
    return ""
$py$,
        'cpp', $cpp$#include <string>
using namespace std;

class Solution {
public:
    string compressRuns(string s) {
        // Write your solution here
        return "";
    }
};
$cpp$,
        'java', $java$class Solution {
    public String compressRuns(String s) {
        // Write your solution here
        return "";
    }
}
$java$
    ),
    jsonb_build_array(
        'Walk through the string while tracking the start index of the current run of identical letters.',
        'When the character changes or the string ends, append the character and (if length >= 2) its count.'
    )
),
(
    'next-taller-tower',
    'Next Taller Tower',
    'You are given heights of n towers standing in a line from left to right. For each tower i, compute how many steps to the right you must move to reach the first tower strictly taller than tower i. If no taller tower exists to the right, output 0 for that position.',
    'Medium',
    'Stack & Queue',
    'Line 1: integer n. Line 2: n space-separated integers heights.',
    'n space-separated integers.',
    '1 <= n <= 10000. 1 <= heights[i] <= 100000.',
    25,
    jsonb_build_object(
        'javascript', $js$function nextTaller(heights) {
  // Write your solution here
  return [];
}
$js$,
        'python', $py$def next_taller(heights):
    # Write your solution here
    return []
$py$,
        'cpp', $cpp$#include <vector>
using namespace std;

class Solution {
public:
    vector<int> nextTaller(vector<int>& heights) {
        // Write your solution here
        return {};
    }
};
$cpp$,
        'java', $java$class Solution {
    public int[] nextTaller(int[] heights) {
        // Write your solution here
        return new int[] {};
    }
}
$java$
    ),
    jsonb_build_array(
        'A nested loop works for small n, but a monotonic decreasing stack solves it in O(n).',
        'Store tower indices on the stack; whenever the current tower is taller than the stack top, pop and record the index difference.'
    )
),
(
    'skyline-banner-area',
    'Skyline Banner Area',
    'Given n vertical bars of width 1 placed side by side with non-negative integer heights, find the maximum area of an axis-aligned rectangular banner that can be placed completely inside the bars.',
    'Hard',
    'Stack & Queue',
    'Line 1: integer n. Line 2: n space-separated integers heights.',
    'A single integer: the maximum rectangular area.',
    '1 <= n <= 10000. 0 <= heights[i] <= 100000.',
    50,
    jsonb_build_object(
        'javascript', $js$function maxBannerArea(heights) {
  // Write your solution here
  return 0;
}
$js$,
        'python', $py$def max_banner_area(heights):
    # Write your solution here
    return 0
$py$,
        'cpp', $cpp$#include <vector>
using namespace std;

class Solution {
public:
    long long maxBannerArea(vector<int>& heights) {
        // Write your solution here
        return 0;
    }
};
$cpp$,
        'java', $java$class Solution {
    public long maxBannerArea(int[] heights) {
        // Write your solution here
        return 0L;
    }
}
$java$
    ),
    jsonb_build_array(
        'For any bar i, the widest rectangle of height heights[i] extends to the nearest shorter bar on the left and right.',
        'Use a monotonic increasing stack of indices to compute all widths in O(n) time.'
    )
),
(
    'summit-index',
    'Summit Index',
    'An array arr of length n >= 3 is a mountain array if its values strictly increase up to a single peak index p (0 < p < n - 1) and then strictly decrease afterward. Return the peak index p.',
    'Easy',
    'Binary Search',
    'Line 1: integer n. Line 2: n space-separated integers arr.',
    'A single integer: the peak index p.',
    '3 <= n <= 10000. -100000 <= arr[i] <= 100000.',
    10,
    jsonb_build_object(
        'javascript', $js$function summitIndex(arr) {
  // Write your solution here
  return 0;
}
$js$,
        'python', $py$def summit_index(arr):
    # Write your solution here
    return 0
$py$,
        'cpp', $cpp$#include <vector>
using namespace std;

class Solution {
public:
    int summitIndex(vector<int>& arr) {
        // Write your solution here
        return 0;
    }
};
$cpp$,
        'java', $java$class Solution {
    public int summitIndex(int[] arr) {
        // Write your solution here
        return 0;
    }
}
$java$
    ),
    jsonb_build_array(
        'Compare arr[mid] with arr[mid + 1].',
        'If arr[mid] < arr[mid + 1], the summit lies to the right; otherwise it is at mid or to the left.'
    )
),
(
    'cargo-ferry-capacity',
    'Cargo Ferry Capacity',
    'You have n crates with positive weights that must be loaded onto a ferry in the exact given order. Each trip can carry at most C total weight. Find the minimum ferry capacity C needed to ship all crates in at most days trips.',
    'Medium',
    'Binary Search',
    'Line 1: n and days. Line 2: n space-separated integers weights.',
    'A single integer: the minimum capacity C.',
    '1 <= days <= n <= 10000. 1 <= weights[i] <= 10000.',
    25,
    jsonb_build_object(
        'javascript', $js$function minFerryCapacity(weights, days) {
  // Write your solution here
  return 0;
}
$js$,
        'python', $py$def min_ferry_capacity(weights, days):
    # Write your solution here
    return 0
$py$,
        'cpp', $cpp$#include <vector>
using namespace std;

class Solution {
public:
    int minFerryCapacity(vector<int>& weights, int days) {
        // Write your solution here
        return 0;
    }
};
$cpp$,
        'java', $java$class Solution {
    public int minFerryCapacity(int[] weights, int days) {
        // Write your solution here
        return 0;
    }
}
$java$
    ),
    jsonb_build_array(
        'The minimum possible capacity is max(weights), and the maximum needed is sum(weights).',
        'Binary search on capacity C; check greedily how many trips are needed for a candidate C.'
    )
),
(
    'list-middle-value',
    'Linked List Middle Node',
    'Given the head of a singly linked list, return the value stored in the middle node. If the list has an even number of nodes, return the value of the second middle node.',
    'Easy',
    'Linked List',
    'Line 1: integer n. Line 2: n space-separated node values.',
    'A single integer: the value of the middle node.',
    '1 <= n <= 10000. -100000 <= node.val <= 100000.',
    10,
    jsonb_build_object(
        'javascript', $js$function middleValue(head) {
  // head has .val and .next
  return 0;
}
$js$,
        'python', $py$def middle_value(head):
    # head has .val and .next
    return 0
$py$,
        'cpp', $cpp$class Solution {
public:
    int middleValue(ListNode* head) {
        // Write your solution here
        return 0;
    }
};
$cpp$,
        'java', $java$class Solution {
    public int middleValue(ListNode head) {
        // Write your solution here
        return 0;
    }
}
$java$
    ),
    jsonb_build_array(
        'Use two pointers: slow moves 1 step at a time, fast moves 2 steps at a time.',
        'When fast reaches the end (or null), slow points to the middle node.'
    )
),
(
    'reverse-list-segment',
    'Reverse List Between Positions',
    'Given the head of a singly linked list and two 1-based integers left and right (1 <= left <= right <= n), reverse the nodes of the list from position left to position right, and return the modified list.',
    'Medium',
    'Linked List',
    'Line 1: n, left, right. Line 2: n space-separated node values.',
    'n space-separated integers of the resulting linked list.',
    '1 <= left <= right <= n <= 5000. -10000 <= node.val <= 10000.',
    25,
    jsonb_build_object(
        'javascript', $js$function reverseBetween(head, left, right) {
  // head has .val and .next; return new head
  return head;
}
$js$,
        'python', $py$def reverse_between(head, left, right):
    # head has .val and .next; return new head
    return head
$py$,
        'cpp', $cpp$class Solution {
public:
    ListNode* reverseBetween(ListNode* head, int left, int right) {
        // Write your solution here
        return head;
    }
};
$cpp$,
        'java', $java$class Solution {
    public ListNode reverseBetween(ListNode head, int left, int right) {
        // Write your solution here
        return head;
    }
}
$java$
    ),
    jsonb_build_array(
        'Create a dummy node before head so reversing from position 1 works the same as any other position.',
        'Move a pointer prev to position left - 1, then repeatedly move the node after cur to right after prev.'
    )
),
(
    'tree-max-depth',
    'Binary Tree Height',
    'Given the root of a binary tree, return its maximum depth — the number of nodes along the longest path from the root down to any leaf node. In the input format, -100001 represents a missing (null) child.',
    'Easy',
    'Trees',
    'Line 1: integer m (number of level-order tokens). Line 2: m space-separated integers (-100001 for null).',
    'A single integer: the maximum depth of the tree.',
    '0 <= number of nodes <= 5000. -100000 <= node.val <= 100000.',
    10,
    jsonb_build_object(
        'javascript', $js$function maxDepth(root) {
  // root has .val, .left, .right
  return 0;
}
$js$,
        'python', $py$def max_depth(root):
    # root has .val, .left, .right
    return 0
$py$,
        'cpp', $cpp$class Solution {
public:
    int maxDepth(TreeNode* root) {
        // Write your solution here
        return 0;
    }
};
$cpp$,
        'java', $java$class Solution {
    public int maxDepth(TreeNode root) {
        // Write your solution here
        return 0;
    }
}
$java$
    ),
    jsonb_build_array(
        'An empty tree has depth 0.',
        'For any node, its depth is 1 + max(depth(left), depth(right)).'
    )
),
(
    'tree-max-path-sum',
    'Maximum Tree Path Sum',
    'Given a non-empty binary tree where each node holds an integer (possibly negative), find the maximum sum of any non-empty simple path between any two nodes in the tree. A path does not need to pass through the root. -100001 marks a null child in input.',
    'Hard',
    'Trees',
    'Line 1: integer m (level-order token count). Line 2: m space-separated integers (-100001 for null).',
    'A single integer: the maximum path sum.',
    '1 <= number of nodes <= 5000. -10000 <= node.val <= 10000.',
    50,
    jsonb_build_object(
        'javascript', $js$function maxPathSum(root) {
  // root has .val, .left, .right
  return 0;
}
$js$,
        'python', $py$def max_path_sum(root):
    # root has .val, .left, .right
    return 0
$py$,
        'cpp', $cpp$class Solution {
public:
    int maxPathSum(TreeNode* root) {
        // Write your solution here
        return 0;
    }
};
$cpp$,
        'java', $java$class Solution {
    public int maxPathSum(TreeNode root) {
        // Write your solution here
        return 0;
    }
}
$java$
    ),
    jsonb_build_array(
        'At each node, compute the best single-branch gain downward (ignore negative branches by taking max(0, gain)).',
        'Update the global answer with node.val + leftGain + rightGain, while returning node.val + max(leftGain, rightGain) to the parent.'
    )
),
(
    'island-cluster-count',
    'Connected Island Count',
    'Given an r x c grid of 0s (water) and 1s (land), count the number of distinct islands. Two land cells belong to the same island if they are connected horizontally or vertically.',
    'Medium',
    'Graphs',
    'Line 1: two integers r and c. Next r lines: c space-separated integers (0 or 1).',
    'A single integer: the number of islands.',
    '1 <= r, c <= 100.',
    25,
    jsonb_build_object(
        'javascript', $js$function countIslands(grid) {
  // grid is number[][] of 0s and 1s
  return 0;
}
$js$,
        'python', $py$def count_islands(grid):
    # grid is list[list[int]] of 0s and 1s
    return 0
$py$,
        'cpp', $cpp$#include <vector>
using namespace std;

class Solution {
public:
    int countIslands(vector<vector<int>>& grid) {
        // Write your solution here
        return 0;
    }
};
$cpp$,
        'java', $java$class Solution {
    public int countIslands(int[][] grid) {
        // Write your solution here
        return 0;
    }
}
$java$
    ),
    jsonb_build_array(
        'Iterate over every cell in the grid; when you find an unvisited 1, increment your island count.',
        'Run DFS or BFS from that cell to mark all connected 1s as visited.'
    )
),
(
    'minimum-word-transform',
    'Minimum Word Transform',
    'Given two strings a and b of lowercase English letters, return the minimum number of operations needed to transform a into b. In one operation you can insert one character, delete one character, or replace one character.',
    'Hard',
    'Dynamic Programming',
    'Line 1: string a. Line 2: string b.',
    'A single integer: the minimum edit distance.',
    '1 <= a.length, b.length <= 500. Both strings contain only ''a''-''z''.',
    50,
    jsonb_build_object(
        'javascript', $js$function minWordTransform(a, b) {
  // Write your solution here
  return 0;
}
$js$,
        'python', $py$def min_word_transform(a: str, b: str) -> int:
    # Write your solution here
    return 0
$py$,
        'cpp', $cpp$#include <string>
using namespace std;

class Solution {
public:
    int minWordTransform(string a, string b) {
        // Write your solution here
        return 0;
    }
};
$cpp$,
        'java', $java$class Solution {
    public int minWordTransform(String a, String b) {
        // Write your solution here
        return 0;
    }
}
$java$
    ),
    jsonb_build_array(
        'Define dp[i][j] as the minimum operations to convert the first i characters of a into the first j characters of b.',
        'If a[i-1] == b[j-1], dp[i][j] = dp[i-1][j-1]; otherwise take 1 + min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1]).'
    )
)
ON CONFLICT (slug) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    difficulty = EXCLUDED.difficulty,
    topic = EXCLUDED.topic,
    input_format = EXCLUDED.input_format,
    output_format = EXCLUDED.output_format,
    constraints = EXCLUDED.constraints,
    xp_reward = EXCLUDED.xp_reward,
    starter_code = EXCLUDED.starter_code,
    hints = EXCLUDED.hints;

DELETE FROM test_cases
WHERE problem_id IN (SELECT id FROM problems WHERE slug IN ('equilibrium-index', 'overlapping-shift-merger', 'first-solo-char', 'compact-run-encoder', 'next-taller-tower', 'skyline-banner-area', 'summit-index', 'cargo-ferry-capacity', 'list-middle-value', 'reverse-list-segment', 'tree-max-depth', 'tree-max-path-sum', 'island-cluster-count', 'minimum-word-transform'));

INSERT INTO test_cases (problem_id, input, expected_output, explanation, is_hidden, order_index)
VALUES
(
    (SELECT id FROM problems WHERE slug = 'equilibrium-index'),
    '5
2 3 -1 8 4',
    '3',
    'At index 3 (value 8), left sum = 2+3-1 = 4 and right sum = 4.',
    FALSE,
    1
),
(
    (SELECT id FROM problems WHERE slug = 'equilibrium-index'),
    '3
2 5 -1',
    '-1',
    'No index has equal left and right sums.',
    FALSE,
    2
),
(
    (SELECT id FROM problems WHERE slug = 'equilibrium-index'),
    '1
42',
    '0',
    NULL,
    TRUE,
    3
),
(
    (SELECT id FROM problems WHERE slug = 'equilibrium-index'),
    '4
0 0 0 0',
    '0',
    NULL,
    TRUE,
    4
),
(
    (SELECT id FROM problems WHERE slug = 'equilibrium-index'),
    '4
1 -1 0 5',
    '3',
    NULL,
    TRUE,
    5
),
(
    (SELECT id FROM problems WHERE slug = 'equilibrium-index'),
    '5
-5 5 0 1 -1',
    '2',
    NULL,
    TRUE,
    6
),
(
    (SELECT id FROM problems WHERE slug = 'equilibrium-index'),
    '6
10 -3 4 -1 2 8',
    '-1',
    NULL,
    TRUE,
    7
),
(
    (SELECT id FROM problems WHERE slug = 'equilibrium-index'),
    '3
1 2 3',
    '-1',
    NULL,
    TRUE,
    8
),
(
    (SELECT id FROM problems WHERE slug = 'equilibrium-index'),
    '200
19 11 6 -15 10 -3 1 8 6 -6 1 3 3 -11 15 12 -18 -14 1 3 0 17 11 -5 7 5 9 18 -12 10 20 17 -3 6 8 20 17 12 -13 -7 2 10 19 6 11 -9 14 7 11 -12 20 -13 -7 -18 18 -2 12 -9 20 0 -2 -18 0 -3 -18 0 9 -19 1 18 16 -18 15 19 16 -14 19 6 -17 -7 11 12 -2 -14 -20 -18 0 -3 -4 7 15 13 19 16 14 8 -8 -14 13 -2 -3 -7 5 -5 2 3 -15 7 -7 -17 8 9 -12 -3 -10 4 10 -14 -8 14 -6 -12 7 5 -1 20 -11 20 -1 -10 20 11 5 -4 4 -3 18 -2 -19 7 7 15 -1 19 19 -9 5 -19 11 2 -4 17 16 7 -13 5 -6 6 5 8 6 -16 -13 19 -14 6 -12 19 5 9 -7 1 -4 13 19 -9 15 -4 10 -8 -4 -1 -19 -1 3 -18 7 -7 -1 7 4 -3 11 17 -7 -5 -16 3 -17 -5',
    '-1',
    NULL,
    TRUE,
    9
),
(
    (SELECT id FROM problems WHERE slug = 'equilibrium-index'),
    '4000
1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 99 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1',
    '-1',
    NULL,
    TRUE,
    10
),
(
    (SELECT id FROM problems WHERE slug = 'overlapping-shift-merger'),
    '3
1 4
4 6
8 10',
    '7',
    '[1,4] and [4,6] merge to [1,6] (length 5), plus [8,10] (length 2) = 7.',
    FALSE,
    1
),
(
    (SELECT id FROM problems WHERE slug = 'overlapping-shift-merger'),
    '2
2 9
3 5',
    '7',
    '[3,5] lies inside [2,9], so total length is 7.',
    FALSE,
    2
),
(
    (SELECT id FROM problems WHERE slug = 'overlapping-shift-merger'),
    '1
5 5',
    '0',
    NULL,
    TRUE,
    3
),
(
    (SELECT id FROM problems WHERE slug = 'overlapping-shift-merger'),
    '3
10 12
1 3
4 6',
    '6',
    NULL,
    TRUE,
    4
),
(
    (SELECT id FROM problems WHERE slug = 'overlapping-shift-merger'),
    '4
0 2
2 4
4 6
6 8',
    '8',
    NULL,
    TRUE,
    5
),
(
    (SELECT id FROM problems WHERE slug = 'overlapping-shift-merger'),
    '4
1 10
2 3
4 5
6 7',
    '9',
    NULL,
    TRUE,
    6
),
(
    (SELECT id FROM problems WHERE slug = 'overlapping-shift-merger'),
    '5
100 200
50 120
190 250
300 350
320 400',
    '300',
    NULL,
    TRUE,
    7
),
(
    (SELECT id FROM problems WHERE slug = 'overlapping-shift-merger'),
    '2
0 1000000
500 1000',
    '1000000',
    NULL,
    TRUE,
    8
),
(
    (SELECT id FROM problems WHERE slug = 'overlapping-shift-merger'),
    '50
234 265
105 123
165 174
147 148
205 227
294 324
28 36
280 320
93 119
324 333
148 163
210 243
249 269
117 147
279 305
20 50
40 49
193 218
110 147
258 289
125 134
287 288
100 140
19 42
39 77
296 323
31 55
163 194
314 337
360 367
80 97
41 70
315 316
48 50
33 42
164 169
214 245
293 301
205 210
382 382
275 306
28 61
101 129
395 403
273 296
368 375
390 408
190 216
235 250
300 328',
    '347',
    NULL,
    TRUE,
    9
),
(
    (SELECT id FROM problems WHERE slug = 'overlapping-shift-merger'),
    '3000
26219 26230
274 459
13283 13328
39082 39229
24923 25103
24557 24689
42881 42919
42433 42602
6052 6161
34977 35037
28353 28483
4028 4161
22285 22338
29529 29629
38390 38526
19920 19987
43209 43354
23341 23358
20941 21023
41031 41125
46431 46557
46813 46929
39648 39754
29116 29263
24323 24422
34387 34442
25889 26050
3343 3529
6381 6472
3944 4119
46463 46598
27501 27636
47216 47245
26826 26965
36879 37065
37829 37960
30159 30287
38471 38560
293 372
11473 11553
36511 36602
39694 39803
22053 22202
25575 25707
30400 30520
38573 38578
49875 49944
6969 7034
9267 9411
32975 33171
39644 39672
22525 22708
19986 20043
33693 33809
16840 16969
10094 10218
40598 40766
28223 28354
3593 3788
99 283
27671 27732
35155 35324
11352 11538
27741 27893
29297 29371
49192 49252
49187 49220
35824 35878
13698 13883
26795 26982
47719 47801
18221 18237
13467 13582
12455 12511
48668 48816
3950 3988
35433 35471
5584 5756
10026 10214
31886 31958
36143 36248
18037 18068
26868 27048
16086 16112
12983 13170
22253 22277
17762 17779
1753 1824
10913 10935
40030 40080
26835 26850
11815 11878
44829 45007
21915 21964
41438 41470
34132 34210
37551 37580
17226 17265
25451 25650
49328 49388
23440 23582
34696 34770
18213 18278
49248 49429
17634 17714
43741 43846
49065 49217
46040 46150
909 920
16355 16516
17528 17654
21864 21866
20173 20311
9633 9674
39109 39285
19222 19417
4571 4702
38911 39026
6719 6732
21915 21931
47234 47417
41538 41580
17731 17802
26625 26730
2631 2702
31268 31467
16650 16781
5122 5176
49566 49595
43285 43305
3417 3564
7099 7246
19786 19825
19839 19889
7334 7432
3625 3650
42224 42354
36527 36638
26615 26651
21228 21284
2855 2948
19175 19358
33560 33722
16603 16624
20195 20196
1365 1556
45360 45464
41945 42055
36401 36555
22581 22693
10517 10529
902 936
24022 24045
16972 17160
10902 10966
45164 45208
8353 8371
42753 42811
29422 29610
11659 11727
5429 5488
2217 2411
33328 33518
399 558
25637 25804
2391 2453
23137 23236
42928 42978
42950 43015
6293 6472
47186 47312
11400 11433
29797 29984
24835 24934
31804 31834
18300 18441
7546 7652
49339 49439
27116 27218
6762 6804
12622 12795
24681 24870
18464 18622
31537 31591
28239 28403
13064 13081
3466 3610
30565 30628
31770 31917
48412 48521
34684 34845
37190 37351
7729 7882
31381 31386
27927 28017
32988 33179
26392 26460
15017 15126
36179 36217
41225 41233
38026 38156
31018 31082
39149 39345
10940 10991
32759 32805
6627 6647
48443 48553
41651 41679
16067 16178
22155 22189
28370 28527
48686 48797
49886 50039
9125 9294
32366 32410
19141 19192
9350 9428
39042 39151
5043 5155
8464 8658
5157 5193
2784 2875
49869 49925
27661 27681
21554 21750
30627 30770
12459 12519
21123 21312
19951 20082
2884 2925
29517 29649
35091 35192
8162 8185
1180 1350
43371 43444
26734 26901
25266 25339
341 449
32156 32190
13854 14049
42093 42219
919 1031
5617 5724
15223 15311
27342 27452
2331 2457
16529 16643
31537 31590
29317 29404
16633 16726
37753 37769
16997 17118
23290 23405
22913 23101
4906 5035
41520 41706
24491 24613
12309 12461
24669 24831
43566 43716
16716 16914
23658 23813
48708 48760
23598 23779
46575 46666
19758 19911
13221 13251
28165 28253
33344 33466
4269 4442
44127 44210
24606 24613
44463 44573
29234 29335
27851 27891
16385 16578
36641 36751
43214 43398
47761 47824
49048 49184
12602 12765
30067 30118
36213 36370
6798 6975
43445 43505
38339 38376
42231 42318
49715 49763
6627 6744
1282 1306
14801 14910
41576 41693
39587 39747
47504 47704
1806 1922
18317 18465
8974 9105
2229 2347
14570 14764
47119 47293
45519 45616
29203 29280
8036 8225
26105 26183
44514 44587
13203 13220
26566 26659
24682 24779
31934 32003
33190 33306
15367 15401
14494 14520
46170 46299
26071 26182
47544 47631
41002 41146
35396 35398
41102 41226
16771 16857
35692 35736
20552 20566
34899 34901
45599 45664
18912 19099
23964 24122
7088 7263
9371 9464
43322 43478
13575 13765
26574 26592
25787 25926
27980 28011
12815 12964
48432 48563
10066 10199
33048 33120
26084 26159
21430 21559
45757 45811
25124 25244
29870 30022
36174 36321
21155 21177
33200 33302
29482 29537
13875 13929
31364 31368
45242 45298
31419 31536
35744 35929
45961 46094
45399 45464
31354 31452
13012 13189
42305 42346
41835 41941
17747 17928
47578 47707
4458 4460
35184 35190
41090 41256
33269 33330
37740 37830
27633 27751
48759 48843
47747 47843
48899 49045
22631 22735
35512 35538
35019 35173
41916 42077
15218 15251
9600 9776
28584 28733
29431 29501
22986 23175
24501 24567
15206 15315
9791 9950
7654 7849
26289 26323
39306 39312
9731 9814
37284 37333
16618 16722
47977 48070
42666 42767
39105 39173
31338 31410
26637 26797
32625 32737
42975 43124
34730 34734
25294 25393
3798 3922
15463 15606
29375 29528
25440 25623
35715 35825
34553 34691
31636 31720
47572 47631
34039 34140
4977 5033
12775 12781
49335 49381
17001 17073
14175 14339
5691 5822
14294 14451
17448 17500
28873 28969
27283 27315
31328 31352
513 558
32292 32478
16434 16451
14644 14785
46925 47081
1979 2098
37635 37755
14433 14450
1926 2068
28268 28356
209 311
18127 18165
39832 39996
23355 23419
43189 43250
42302 42356
44196 44353
21010 21198
35792 35851
15193 15254
3619 3632
16909 16969
43545 43703
49843 49855
23174 23346
49591 49745
10014 10089
7867 7993
1450 1484
22034 22174
4173 4211
3851 3976
23239 23412
13872 13987
33391 33461
370 535
17826 17996
34221 34377
22040 22107
43632 43730
32921 32982
15135 15309
5741 5849
39747 39780
24209 24396
45694 45783
41226 41387
21623 21641
10524 10592
46701 46819
31820 31831
6486 6514
44652 44735
36025 36190
18560 18758
44025 44095
49754 49918
34553 34689
36934 37101
5153 5351
21419 21523
12771 12931
39239 39271
11418 11462
45341 45415
27972 28097
32575 32723
5007 5062
30613 30769
2088 2210
32453 32557
9399 9451
8664 8752
40150 40158
32039 32158
30632 30721
47799 47816
39363 39439
37013 37069
49196 49235
33381 33455
38821 38864
16056 16106
2555 2633
13630 13780
9833 9975
16971 17113
8294 8389
11048 11140
36886 37022
48413 48545
27882 27884
49473 49586
39220 39261
27253 27294
21069 21237
46749 46754
33038 33194
41574 41761
40910 41066
23031 23207
34341 34355
29274 29345
19402 19580
24712 24803
2381 2424
22314 22394
43761 43822
13971 14101
23748 23881
6572 6771
23310 23435
23949 24006
37069 37195
47340 47474
47004 47181
29549 29650
48346 48357
30428 30483
31570 31579
33865 33916
36912 36943
18912 19052
10280 10298
20231 20392
2013 2127
25491 25635
12344 12477
19895 19968
16 212
475 645
32930 32988
45324 45467
22238 22316
35405 35464
43805 43829
39123 39313
13405 13586
32280 32471
44612 44665
38595 38646
30735 30753
38433 38527
4756 4896
5907 6055
43641 43824
47008 47083
45934 46078
23901 23975
24069 24111
13082 13135
15267 15453
7509 7692
27451 27600
35398 35412
49079 49254
30812 31010
14288 14451
3728 3797
27286 27311
19712 19745
12356 12441
11869 12002
18421 18426
10234 10253
19541 19549
36244 36254
15274 15463
22452 22606
47292 47464
30150 30247
11163 11183
38 193
4706 4845
33618 33712
16827 17021
15440 15569
23235 23312
48899 49029
17950 17994
40682 40739
22015 22173
31582 31685
23301 23352
33788 33871
13827 13892
47331 47357
3503 3557
40836 40861
1678 1698
44242 44437
20434 20614
13631 13723
16004 16117
40842 41001
47238 47327
43009 43027
42509 42660
29693 29806
28976 29098
7757 7758
40614 40634
46637 46732
33894 34062
39172 39239
2548 2702
5652 5654
45313 45360
1228 1259
3048 3171
49351 49362
44157 44354
36386 36473
39694 39821
15080 15100
32088 32165
27008 27203
13863 13870
16674 16772
45285 45369
22421 22512
2318 2487
41806 41955
8829 9014
31584 31691
19407 19425
14981 15164
31734 31786
31390 31391
19900 20001
26152 26161
42578 42699
40595 40596
42444 42619
24953 25087
15782 15933
9364 9426
43646 43817
30564 30636
38505 38617
24454 24590
22778 22863
7199 7274
18155 18324
30005 30057
37114 37284
5225 5294
30544 30730
13976 13988
7880 7931
17891 17893
8650 8796
10187 10284
16843 16986
3695 3705
22014 22089
16001 16185
43513 43702
24376 24566
46762 46849
25622 25704
42977 43082
48522 48712
26243 26377
29020 29092
14354 14494
20811 20820
22307 22381
26484 26550
9882 10030
46876 46882
7192 7242
8797 8971
34622 34798
43786 43920
46051 46228
3036 3126
36786 36944
6169 6336
20086 20240
33999 34078
38701 38825
37944 38104
40329 40498
1253 1446
8388 8513
49686 49793
2029 2166
21816 21896
21768 21835
21613 21628
29675 29711
38450 38474
15496 15554
32202 32399
12639 12801
43591 43775
30416 30481
2425 2593
31447 31539
18901 18955
45644 45737
5613 5773
24669 24839
40441 40569
3275 3338
42947 42993
46446 46536
49472 49660
23719 23730
34561 34641
14628 14631
38883 39073
11647 11650
26297 26342
49549 49682
5238 5417
2587 2735
12053 12070
3414 3521
16459 16659
121 261
21781 21923
30328 30520
45117 45155
3720 3825
25093 25112
46933 46984
17364 17519
27202 27356
507 615
33680 33690
27484 27534
7814 7878
20304 20438
26724 26759
18066 18095
5938 5995
1018 1139
444 468
25806 25990
45424 45525
19552 19574
40589 40596
42934 43123
44543 44657
44912 45089
8039 8108
44262 44367
37576 37670
35573 35742
43212 43383
29862 29864
37018 37166
2467 2572
11074 11170
33368 33556
36408 36449
37597 37696
36789 36890
45896 45950
3785 3842
8270 8446
31984 32067
5602 5733
15779 15948
16972 17156
11649 11705
2854 3013
32307 32432
26841 26959
1650 1796
1034 1200
11908 11954
2792 2853
36882 36972
22960 23129
17707 17842
18252 18382
27 82
2942 3014
13988 14085
27520 27562
962 1126
4457 4649
3406 3485
3759 3848
46767 46908
3445 3632
4818 4931
42612 42738
2373 2433
37243 37244
21738 21815
31428 31597
41840 41855
19125 19147
1423 1589
34142 34154
40235 40329
18489 18537
34578 34658
41751 41799
6167 6242
6649 6721
45685 45804
38432 38544
4924 4950
18267 18341
23965 24156
33280 33405
22244 22266
28400 28429
44960 45100
7669 7832
18706 18880
45176 45302
32734 32908
28247 28376
24758 24928
18096 18292
12712 12728
25539 25580
26353 26481
11961 12125
5132 5297
38193 38327
41223 41385
46422 46519
9130 9193
22840 23011
35773 35833
1149 1227
27448 27634
29587 29757
32598 32675
36646 36735
31761 31800
43122 43262
8632 8669
30662 30761
18638 18699
39459 39494
33915 34064
30252 30430
6124 6180
8298 8410
985 1121
19449 19459
20948 21069
41017 41127
44904 44979
2562 2592
26348 26444
34279 34315
3893 4045
3109 3271
40540 40663
9276 9445
20614 20742
28360 28541
45787 45905
46593 46658
34054 34169
49519 49600
38117 38276
36687 36880
12046 12116
47518 47572
17647 17823
46012 46174
24422 24621
24451 24538
19548 19718
48751 48932
6771 6839
30620 30788
35618 35745
24180 24295
14841 14878
7208 7310
26495 26554
19656 19821
19556 19754
44589 44739
24488 24635
29232 29384
42661 42693
6241 6305
27033 27035
37893 37913
32992 33160
18311 18462
30776 30815
31423 31571
33368 33438
24777 24915
6279 6440
21888 21964
38116 38138
8259 8316
13354 13506
38753 38796
41209 41242
26441 26574
7017 7212
35620 35756
25039 25095
14121 14220
34074 34162
12590 12642
39813 39925
886 994
20322 20500
4253 4333
23568 23700
44420 44489
48390 48405
33298 33376
12821 12936
29416 29605
26184 26289
29756 29840
43833 44020
32143 32274
45983 46168
15857 15979
44508 44694
607 788
34134 34141
6528 6559
16910 17059
365 398
41391 41428
25495 25595
10409 10524
25939 26119
23869 23933
37029 37150
35449 35494
27875 27996
14628 14748
43306 43358
17943 17990
5415 5598
35878 35996
47397 47485
44295 44414
14799 14949
1812 2009
31879 32035
47040 47041
43190 43296
12065 12248
3076 3084
31118 31259
48225 48321
35792 35954
922 1063
40764 40940
13191 13382
36377 36538
24446 24561
17032 17151
17829 18001
36767 36918
22889 22986
45939 46006
24752 24774
25424 25576
2439 2448
47228 47242
31502 31537
2914 2971
48601 48692
3772 3952
38225 38360
19109 19275
14173 14248
31589 31641
30971 30976
1018 1055
22873 23050
40484 40622
30618 30652
21250 21288
38569 38660
35324 35357
7425 7497
7089 7118
141 149
7926 8124
11210 11409
40207 40346
21979 22018
19586 19636
17145 17255
46992 47058
10084 10135
24213 24377
37185 37288
29506 29593
43817 43939
32105 32299
47120 47211
37069 37251
23251 23450
14341 14437
29248 29268
28462 28526
32172 32348
47804 47876
30679 30777
24766 24896
16683 16864
818 843
37258 37300
2809 2931
29445 29522
9429 9548
13115 13248
29259 29354
39542 39718
44288 44354
5845 5933
35321 35424
7965 8127
18175 18283
17307 17442
32076 32276
28733 28761
34150 34278
40046 40163
16436 16581
35621 35653
24309 24372
9348 9538
17724 17751
24532 24586
29192 29222
20916 21061
34885 35084
41480 41654
17793 17966
14168 14309
14314 14437
36207 36266
48211 48221
21166 21215
18316 18453
31418 31584
18913 19017
31162 31168
34185 34301
7647 7797
10637 10676
20779 20966
23915 23984
3742 3835
18903 19015
49810 49996
14529 14555
32984 33127
27163 27297
22641 22650
29037 29091
14816 14977
20568 20720
15306 15386
8017 8194
22219 22403
40364 40434
18160 18225
21825 21836
44686 44790
28910 29106
44183 44279
23424 23536
16847 17000
15325 15418
2899 2922
41842 41875
12702 12705
41755 41898
39936 40000
16253 16355
5483 5564
30267 30297
42193 42273
20688 20788
43149 43242
40374 40502
8646 8695
29361 29424
39488 39651
17170 17175
36777 36948
22631 22820
30866 31047
30111 30152
24612 24775
33582 33645
48587 48755
2399 2550
38413 38600
35230 35420
6876 6927
31009 31044
45967 46144
18355 18395
6502 6554
47329 47450
15514 15698
9959 9973
4008 4094
18431 18470
30305 30439
32348 32458
46578 46752
38969 39167
18767 18963
2835 2946
22522 22593
13689 13763
312 475
24081 24163
27395 27498
30587 30602
46760 46808
15040 15218
45733 45747
24666 24825
9387 9476
32553 32722
48412 48445
32339 32399
11605 11773
33546 33620
5641 5791
36443 36473
7263 7309
27867 27971
15575 15774
1887 2080
4567 4568
21741 21871
48551 48713
1922 1971
5639 5730
1853 1901
6952 7034
35032 35188
11685 11704
10056 10122
699 886
32455 32572
43802 43817
8698 8801
38357 38385
6329 6416
29398 29532
36587 36684
33879 33911
38462 38649
4248 4406
5564 5593
28969 29028
9723 9756
30169 30284
37720 37773
31066 31251
20065 20241
28317 28332
43219 43369
16963 17046
49168 49227
28116 28308
38759 38843
2041 2069
7705 7783
31808 31867
6655 6729
25135 25243
29248 29413
44628 44706
44547 44726
49020 49069
2772 2848
20607 20750
5724 5921
26523 26579
45813 46009
23996 24169
30094 30168
32268 32325
18227 18281
6316 6435
15753 15777
10033 10206
26594 26749
49037 49220
31201 31367
35741 35931
19229 19343
21873 21921
18171 18244
46070 46115
21834 21950
6716 6843
35085 35112
32695 32825
13759 13838
37179 37193
41139 41335
2150 2155
44909 45043
3776 3932
21004 21119
1319 1437
43247 43263
24724 24859
168 253
8543 8693
12954 13118
32362 32521
882 966
40363 40525
23190 23331
25209 25383
38752 38939
23881 24035
37492 37655
35638 35817
9935 10038
34752 34802
33789 33925
13174 13332
18983 19001
792 868
15053 15066
23424 23449
47293 47455
21221 21388
10563 10621
12623 12805
12187 12259
1524 1701
17803 17830
37814 37898
16626 16813
3938 4041
34981 35037
12646 12673
39539 39676
13569 13698
34169 34234
18801 18936
16776 16931
20126 20193
25080 25157
33046 33219
12695 12698
15287 15317
9458 9501
19906 20065
32370 32372
5687 5787
26098 26283
39966 39972
24415 24597
41533 41551
36492 36541
23797 23951
24452 24591
10836 10921
1095 1165
11508 11544
39186 39197
49282 49359
46226 46280
7920 8064
21111 21272
15713 15877
21578 21740
3367 3476
33848 34021
33250 33306
48373 48396
10122 10318
8096 8260
46020 46167
8123 8265
14447 14462
38220 38224
41527 41607
22033 22064
44272 44303
19452 19505
38637 38761
21010 21064
2491 2596
25727 25735
41192 41352
6315 6488
15892 15925
28138 28198
7250 7332
833 853
49705 49808
4019 4188
33948 33956
40965 41040
37779 37845
36654 36704
7982 8093
9141 9294
28383 28500
5602 5666
21737 21786
6982 6994
45630 45716
17665 17701
5008 5030
19051 19116
16531 16582
28460 28633
22375 22406
17258 17272
13667 13817
4629 4725
36186 36343
5877 6061
13494 13513
26678 26872
35170 35214
7190 7372
20265 20297
32421 32499
28679 28682
37758 37821
5580 5738
1073 1229
6547 6671
25311 25314
13570 13603
27953 28071
14584 14586
16276 16372
31686 31725
39815 39945
45681 45753
23914 23969
27132 27330
805 955
46554 46718
17090 17118
48917 48998
9049 9191
40109 40172
49675 49802
45525 45648
33850 33869
13423 13507
30555 30623
48221 48380
43528 43612
21366 21427
34282 34409
19972 20140
23874 24068
5832 5979
2344 2347
20006 20032
37232 37261
30608 30636
35058 35256
33976 34052
22205 22285
31855 32002
24085 24192
19770 19884
33993 34136
34231 34373
25583 25609
18934 19111
25339 25470
32620 32716
23970 24029
33723 33878
18122 18318
39502 39505
36324 36480
19774 19780
15559 15720
47938 47976
7395 7444
44413 44603
5037 5111
10182 10232
45258 45363
10571 10683
1568 1628
31926 31986
47574 47669
46349 46531
31880 31976
32153 32327
18494 18565
10177 10253
9109 9209
18634 18741
26170 26325
11630 11658
48148 48270
29038 29162
904 952
47845 47961
21588 21645
37668 37858
23919 23958
5569 5742
6315 6381
27830 27960
6745 6883
28849 28954
20706 20819
29816 29821
11252 11370
2314 2336
2464 2474
24518 24622
10281 10346
118 301
27078 27255
12670 12810
38924 38969
478 629
16901 17017
49709 49773
36412 36496
15857 16022
40861 41054
46259 46349
28637 28694
38762 38882
4787 4925
34252 34387
1297 1392
3168 3328
32376 32430
48663 48731
13665 13762
11575 11662
36763 36899
24869 25040
2981 3140
27679 27857
32737 32850
11646 11665
29479 29598
34672 34692
39571 39758
49774 49937
12020 12026
9170 9318
24474 24572
16280 16314
4373 4380
10765 10873
36683 36778
34300 34352
12101 12248
37197 37321
32158 32180
48567 48723
87 167
45157 45333
38924 39036
16524 16664
40675 40866
36713 36815
13023 13122
15065 15066
2436 2449
11360 11455
35099 35139
12894 13001
29573 29728
33698 33729
47600 47650
8516 8681
11929 12073
16728 16923
32615 32765
33850 33868
45641 45817
20784 20811
30329 30353
23467 23505
34400 34585
18077 18157
48107 48200
49453 49594
31355 31377
22877 23061
10197 10299
21896 21911
21627 21769
37310 37346
48066 48080
5005 5160
45455 45465
12784 12970
31354 31372
48840 48953
11963 11981
27042 27090
39459 39518
36681 36844
3561 3674
26836 26956
23741 23805
48015 48192
20958 21092
36228 36239
10356 10451
37148 37257
18808 18882
30516 30606
43716 43722
27445 27544
31983 32019
25784 25924
20560 20577
21192 21377
42463 42583
34081 34109
14676 14874
25085 25111
36857 36866
34216 34402
42223 42287
41344 41389
4551 4625
8189 8295
17689 17778
24449 24623
26472 26663
43241 43288
476 603
3504 3524
4486 4553
49525 49676
32108 32252
20229 20269
31417 31500
43414 43594
14056 14124
32566 32694
1688 1736
46422 46476
26205 26352
33926 33942
12600 12664
49755 49769
35927 35952
38043 38130
6215 6317
44489 44675
47793 47915
29472 29672
1882 1982
17368 17532
43905 44038
29692 29819
19382 19541
12235 12242
14851 14890
28855 28863
42693 42755
7075 7115
31287 31314
33140 33146
24390 24495
6696 6777
6147 6276
27747 27936
30659 30692
1031 1095
47474 47637
5506 5521
26949 27047
39059 39148
1869 2068
11123 11158
4231 4254
18358 18436
38591 38717
1032 1232
45905 45985
40282 40322
24244 24384
18893 19087
35307 35389
30762 30920
38122 38264
36700 36867
3862 3948
26728 26809
28162 28205
11521 11606
19854 19865
28164 28194
7526 7718
7863 7960
17812 17974
15783 15900
41809 41918
35656 35763
18540 18615
34324 34401
26868 26996
3869 4030
39754 39825
41484 41498
7283 7446
39750 39802
47355 47473
22463 22619
35438 35615
23684 23812
47321 47334
20144 20165
21226 21392
39687 39807
18232 18303
30890 30896
22383 22443
41518 41698
34409 34539
15974 16148
25445 25574
34411 34540
29683 29750
28628 28693
17328 17434
22449 22573
1795 1819
6715 6829
47538 47560
21545 21675
7411 7565
31037 31118
30999 31155
38054 38061
47770 47837
49254 49352
41517 41607
13018 13033
44947 44953
15439 15562
45853 45938
32024 32147
8755 8869
45255 45266
28438 28602
692 828
44264 44300
36748 36943
6699 6809
35795 35826
49937 49952
6781 6960
37022 37196
21987 22098
6409 6520
43085 43132
11327 11427
34174 34338
5879 6008
21925 22105
44281 44340
25501 25543
22128 22188
41413 41602
1127 1221
30962 31006
21163 21198
20425 20485
16142 16226
36642 36764
12488 12677
13156 13262
1719 1730
14577 14667
41000 41044
39297 39438
48076 48225
23247 23299
19504 19698
29828 29890
13579 13739
23683 23721
1862 1976
38456 38495
5715 5819
11211 11265
46761 46834
18654 18778
2658 2816
12812 12958
22106 22267
16344 16414
15487 15544
112 189
43 79
28197 28361
41012 41049
17993 18005
42600 42771
25554 25622
5233 5327
28833 28851
27958 27982
43983 44061
47425 47585
22369 22551
17344 17457
38451 38645
44837 45021
41188 41316
12557 12569
4126 4323
28034 28166
21832 21997
4101 4152
12803 12953
36847 36942
1547 1576
9966 10098
14955 15053
16956 17069
40641 40689
5016 5074
7404 7596
7102 7210
10467 10588
41010 41186
16632 16650
16912 17043
47048 47150
7246 7373
47698 47840
45361 45485
20305 20307
31832 31946
48788 48854
39850 40042
18926 18927
23581 23664
41400 41599
45919 46103
852 926
4525 4533
16136 16172
47572 47768
9392 9421
33071 33170
44132 44286
48239 48415
4958 5116
17755 17873
4106 4124
42357 42405
12432 12530
21651 21655
25038 25039
27575 27724
34153 34261
7382 7402
44465 44479
7589 7759
28526 28682
22767 22966
32412 32562
35598 35623
4270 4290
27091 27207
30941 31085
48383 48397
30273 30274
7999 8164
9324 9363
41018 41132
11080 11128
39015 39164
34852 34919
32202 32375
28015 28110
27686 27869
9247 9393
20213 20235
45908 45922
4354 4465
20727 20913
29493 29590
35465 35640
1551 1588
11674 11679
47852 48022
11257 11279
24013 24174
11936 12000
4301 4303
35330 35393
9330 9467
37754 37766
37516 37614
36443 36512
29213 29347
6310 6348
4906 5090
44935 45021
31391 31412
15907 15952
32333 32519
43209 43270
22126 22178
41767 41795
4436 4569
31849 31929
39362 39437
47456 47526
45594 45755
11356 11375
16493 16535
11937 12087
41501 41542
29513 29519
36758 36801
22248 22406
1379 1389
44369 44467
28256 28299
31793 31925
10810 10930
2857 3023
49600 49739
34281 34377
25189 25285
35035 35232
16176 16298
3265 3388
3806 3917
13936 13945
17047 17207
47329 47527
34561 34628
31075 31246
22464 22649
30876 30982
49284 49480
37546 37694
32017 32216
10564 10684
29701 29870
768 812
13400 13489
37356 37467
4014 4128
26851 27022
31812 31969
24188 24257
34106 34265
48575 48596
19965 20122
29278 29308
43374 43445
29011 29065
38743 38797
5048 5070
35187 35207
30758 30859
28460 28546
12676 12700
1967 2019
804 977
758 903
2271 2402
24898 24967
21018 21107
21132 21197
8672 8811
14253 14387
24256 24372
32065 32094
12880 13019
40359 40431
26107 26119
16804 16887
19102 19222
5168 5368
22255 22352
3753 3918
47428 47622
4478 4634
1463 1587
11493 11538
42136 42157
30753 30803
24190 24358
34426 34606
45615 45673
16584 16706
16827 16953
19041 19121
37912 37928
18774 18889
31565 31596
30817 31003
41916 42039
43043 43201
21874 22049
11734 11794
44153 44168
9356 9522
33629 33678
28423 28512
31210 31231
7887 8035
11835 11930
10933 11037
41794 41871
45599 45629
23001 23064
32126 32230
34399 34437
33444 33634
43123 43317
27695 27795
20611 20628
14206 14309
11294 11494
6813 6880
14034 14157
30951 31055
48955 49027
3399 3409
44841 44865
36111 36169
44741 44828
18012 18157
39945 40053
41191 41338
4983 5020
373 559
18808 18880
7100 7263
19815 19879
22507 22659
4859 4971
25111 25234
44915 45030
42516 42598
2551 2682
38439 38628
48865 49063
8967 9028
40032 40190
4449 4549
26140 26203
5922 6087
27446 27627
47495 47620
25726 25816
38573 38685
30865 31052
2361 2478
45353 45537
9513 9543
11831 11855
48364 48454
41359 41453
35637 35770
32540 32606
34042 34142
4181 4316
5653 5765
26634 26731
42498 42544
49467 49594
28234 28276
35636 35639
47352 47527
24810 24954
20780 20976
10993 11076
9324 9432
32120 32199
38822 38992
31759 31920
13443 13619
15603 15621
46031 46162
37887 38013
46877 46938
15384 15413
24870 25035
29164 29232
17387 17551
36735 36895
27861 28007
29755 29796
12415 12483
34945 35001
19480 19590
18382 18411
48791 48924
15807 15986
8677 8832
24125 24253
13055 13240
1731 1783
22017 22050
37846 37986
42431 42560
13482 13585
17456 17532
39240 39423
46390 46462
17542 17676
38728 38747
39512 39616
18872 19029
39102 39294
10371 10513
39677 39791
41114 41222
40670 40727
23370 23494
4486 4521
25100 25195
16313 16460
11421 11432
1978 2128
47653 47754
1523 1548
17835 17924
8653 8730
25136 25145
48700 48829
3048 3129
30275 30327
28786 28787
18262 18368
42776 42823
38296 38313
40670 40733
35396 35562
16770 16772
21908 22040
269 282
12408 12451
38228 38271
5721 5813
41684 41715
36722 36891
23800 23989
33060 33119
21464 21574
24482 24548
4239 4377
14890 14897
37072 37085
39802 39944
25672 25803
44373 44449
35959 36105
29621 29727
41491 41621
27035 27179
15274 15417
24194 24388
44872 44981
26577 26585
12197 12361
3207 3212
41923 41983
26292 26469
34893 34996
27513 27668
15452 15557
6119 6198
34099 34213
36493 36626
29362 29490
35321 35403
15324 15364
11051 11237
23668 23783
30780 30903
41689 41853
2222 2418
144 149
30931 31084
27377 27447
25413 25604
48593 48654
35305 35499
21720 21731
20262 20312
13739 13883
9709 9718
33904 34102
26131 26164
2749 2855
7027 7209
48300 48494
23219 23334
33377 33471
3642 3656
30422 30449
39296 39436
22731 22895
1491 1516
23512 23520
22071 22254
16672 16683
45741 45822
35741 35811
27179 27304
9830 9842
8082 8200
18046 18060
21792 21831
6250 6424
35667 35758
32586 32653
3859 4052
20661 20667
15646 15776
11819 11973
36972 37035
20371 20463
5358 5463
8220 8309
846 1002
7785 7974
28118 28132
34603 34666
7445 7495
43553 43575
34652 34824
45079 45139
32709 32754
10334 10342
30144 30164
6644 6822
13919 13941
17199 17277
16912 17056
11382 11445
12692 12814
44641 44664
2710 2818
29297 29354
43590 43624
30225 30369
24653 24745
1770 1825
18354 18448
44857 44877
38766 38925
25643 25727
5776 5972
9677 9863
25162 25275
27923 28103
7180 7303
3582 3708
8844 9034
31116 31306
47540 47618
11366 11536
46129 46274
9185 9265
32214 32255
12491 12609
26696 26860
34130 34287
19311 19437
10483 10648
41269 41448
13195 13202
7679 7840
2951 3090
14908 14912
16701 16838
40517 40591
42232 42294
5946 6020
46505 46643
24610 24701
36657 36665
20531 20536
45076 45235
15200 15354
42450 42537
42803 42967
45208 45294
16468 16611
46246 46379
30700 30748
10350 10397
47650 47764
38234 38344
27379 27456
15564 15577
24774 24925
25929 25953
38268 38275
19105 19234
8023 8049
38566 38723
23740 23882
24626 24767
14728 14805
22117 22122
7420 7590
34018 34168
47974 48072
24939 25068
104 109
40860 40926
40840 40871
24040 24166
39312 39357
14500 14685
16269 16359
41979 42085
44463 44504
24772 24843
12549 12625
4376 4455
37680 37855
7315 7468
24427 24551
38071 38136
30209 30372
19538 19575
9851 9897
9877 9982
24476 24626
37202 37327
12331 12429
5988 6180
31759 31799
41624 41779
48927 49082
1990 2101
5491 5510
47508 47550
13859 13956
23511 23703
40183 40289
21408 21450
47758 47770
47486 47665
35978 36082
40805 40828
22509 22515
44055 44058
28824 28997
43814 43863
41761 41793
9081 9162
36277 36288
19519 19599
7022 7145
37295 37406
18925 18970
38929 39106
49411 49460
36065 36257
7441 7484
26558 26588
27010 27182
29792 29847
45257 45385
22633 22821
37862 37990
4925 5125
46864 46877
35929 35937
48577 48690
45615 45765
21739 21783
37222 37338
38574 38754
9972 9992
13897 13953
43371 43549
9945 10102
46970 47161
7066 7109
42030 42214
12941 13110
3960 4066
45486 45527
6973 7020
37086 37264
24821 24990
20335 20353
4059 4170
17914 18045
38720 38884
21783 21968
37806 37982
9335 9461
39517 39700
6665 6778
38604 38633
21622 21804
5776 5841
31783 31847
40543 40637
25024 25060
11416 11568
2829 2967
49873 50064
19004 19136
26978 27133
38941 38967
4084 4094
17103 17148
11514 11644
2873 3056
21616 21707
47429 47527
45120 45291
46801 46805
42187 42312
18767 18771
2064 2078
23744 23770
7750 7916
2323 2439
14570 14721
14620 14748
34082 34228
29081 29168
27204 27265
20916 21068
22982 23099
2795 2946
41895 42043
22992 23128
15108 15303
28602 28608
3581 3778
4009 4167
33435 33454
7259 7376
26480 26619
39476 39667
17331 17457
45008 45033
10980 11111
2425 2598
47273 47306
29061 29140
1161 1306
34216 34304
10169 10204
18718 18885
32942 33012
30961 31024
5325 5442
2102 2176
22845 22979
45571 45642
41020 41193
18525 18560
47396 47422
5439 5490
21715 21857
46470 46590
13136 13277
45737 45778
25885 25942
7212 7228
17276 17408
8337 8460
24478 24480
34053 34082
48960 49137
6373 6548
39995 40180
7183 7281
31157 31313
4404 4449
46195 46321
4174 4193
3189 3332
14226 14356
8430 8578
16087 16171
43870 43880
6289 6462
14606 14799
29214 29342
35273 35414
36756 36820
46756 46896
22440 22638
17131 17194
40170 40236
43250 43293
30233 30256
31852 32039
37761 37803
1633 1708
21254 21359
10166 10223
11369 11470
22077 22267
42599 42617
47394 47518
43001 43054
41460 41554
29658 29778
20337 20352
19992 20072
8079 8211
31609 31690
44808 44942
5824 5842
46981 47064
2526 2544
23764 23921
26539 26588
15915 15984
8121 8171
36082 36135
22793 22801
1922 2103
48105 48158
15953 15963
17536 17641
8534 8543
44173 44218
22898 22976
49307 49359
33614 33709
43628 43793
2418 2539
21162 21173
37803 37889
38608 38687
37260 37344
15227 15377
3612 3624
954 1146
39311 39482
22870 22881
35125 35193
32702 32774
32120 32256
40505 40595
48330 48441
32186 32274
24040 24126
31014 31050
2075 2148
25787 25849
22001 22201
802 855
19656 19734
15291 15421
35901 36052
42472 42595
1016 1096
40878 40898
23626 23682
43121 43154
25584 25596
9734 9869
26698 26819
8272 8295
45727 45769
40295 40355
46539 46551
1423 1466
20836 20982
22100 22168
11369 11502
49221 49239
42029 42225
41291 41343
33728 33742
12262 12395
47487 47641
21715 21772
8614 8634
21522 21649
28408 28589
31674 31710
2258 2419
30402 30601
25591 25654
6276 6283
31517 31541
32407 32533
16641 16785
35435 35468
33891 33905
44446 44643
43805 43977
17474 17482
28171 28278
5755 5910
32423 32482
28372 28430
15707 15821
42458 42613
15 170
6619 6771
22303 22366
47725 47857
5987 6018
3713 3844
30737 30825
27591 27776
41962 42142
265 408
3902 3934
12370 12537
12735 12755
37744 37838
48584 48751
33713 33810
7861 7883
15835 15946
19842 19856
17275 17448
13857 13999
5432 5450
16045 16140
41026 41035
17036 17206
27248 27271
14503 14680
9170 9247
46963 47152
46052 46071
47745 47789
41699 41862
10536 10682
30538 30635
20404 20576
29564 29601
16698 16836
28807 28876
16750 16873
5484 5618
41765 41776
9486 9497
48822 48869
30365 30415
35380 35447
18462 18471
45204 45301
45352 45397
17103 17188
1244 1366
30417 30575
39506 39673
13612 13673
40959 41120
44943 45033
33106 33285
36538 36590
11954 12027
5862 5942
26571 26677
918 1052
49048 49190
8129 8235
15015 15205
34283 34360
32381 32387
16463 16584
18420 18481
26359 26489
37912 37987
47871 48010
27437 27554
19405 19523
3529 3706
44787 44825
14812 14931
39165 39213
10789 10791
38847 38928
12439 12635
16451 16488
32278 32446
5282 5423
4032 4100
49354 49497
44601 44696
7936 7978
33430 33502
6069 6182
6995 7091
34912 34926
28517 28530
18362 18407
5572 5645
24839 24896
40779 40793
15640 15797
13173 13205
33771 33793
475 663
49667 49740
14863 14872
42702 42703
37443 37566
9892 9912
49044 49050
5713 5741
17519 17687
29411 29551
14189 14334
38744 38843
44595 44743
31539 31648
41211 41237
48980 49080
28286 28365
17027 17101
31447 31553
4881 4925
17241 17341
41891 41990
10271 10356
46820 46848
48063 48079
35866 35991
46339 46448
38354 38455
9855 9913
11492 11535
36441 36620
8118 8154
24410 24459
13818 13897
6000 6180
32347 32374
41997 42185
10737 10826
25181 25296
8018 8109
2792 2833
23941 24112
40625 40786
16620 16802
13936 14089
501 688
22820 22946
28550 28571
42198 42257
25081 25277
29085 29212
48130 48167
22285 22410
22762 22768
32182 32263
49252 49273
30765 30949
2503 2528
14559 14757
1650 1742
25617 25815
41225 41269
28210 28311
37797 37970
1407 1532
8511 8625
20162 20310
10411 10597
10091 10092
31949 32093
23591 23760
40618 40769
47439 47472
3077 3093
14559 14580
6707 6715
5083 5192
23974 23975
34380 34525
23534 23674
38201 38315
44463 44560
27603 27747
12534 12548
48805 48865
39942 40020
45629 45802
12372 12514
34681 34716
29845 29892
15948 16083
30209 30345
3930 4089
36722 36840
27005 27105
33597 33692
5147 5294
35944 36135
28684 28806
32997 33090
23222 23321
46038 46095
48424 48509
4927 5109
40765 40852
9643 9646
22955 23103
5732 5840
15156 15325
15092 15227
45667 45679
25973 26116
21224 21423
8619 8636
29588 29778
35451 35470
9545 9612
47191 47202
36010 36112
18850 19038
30368 30508
41965 42108
18716 18885
2007 2194
23166 23282
42369 42441
33851 33980
18809 18922
21813 21910
10811 10986
15405 15567
18707 18724
25383 25452
38013 38161
16329 16356
14863 14869
34577 34774
48960 49068
15275 15289
22924 22986
3772 3902
49490 49513
38954 39059
40408 40574
8701 8823
13497 13541
129 281
16731 16873
29750 29911
10768 10919
1228 1289
13848 13857
881 998
25433 25547
3578 3775
7524 7575
24193 24288
15049 15213
12274 12467
29226 29414
85 92
10312 10493
26663 26841
48646 48721
23067 23218
5383 5569
6459 6471
46842 46941
43182 43190
38849 39007
3482 3622
30010 30109
43052 43097
15300 15447
9019 9071
33880 34075
30564 30703
17545 17664
16814 16976
18729 18855
47164 47166
9435 9529
1682 1771
5035 5139
41780 41814
29324 29336
13746 13911
49738 49920
10380 10550
24150 24253
38300 38444
13138 13269
1146 1303
24144 24316
21297 21425
16416 16450
35271 35302
8160 8354
10464 10569
39778 39960
43386 43398
9633 9663
12039 12138
11220 11320
17614 17627
13160 13201
13136 13269
35929 35997
29244 29400
41710 41740
19731 19736
16299 16463
12029 12134
34450 34535
10274 10351
12575 12595
11117 11128
15208 15347
4933 5004
44127 44212
47597 47665
1553 1600
453 539
31336 31340
48677 48757
4503 4665
20643 20667
28123 28234
43486 43533
18852 18893
32493 32516
45089 45120
24496 24650
4135 4185
27910 28023
13282 13476
24577 24761
6204 6291
21082 21157
38598 38666
9671 9800
19438 19454
11466 11584
46794 46892
37092 37123
39573 39591
12403 12569
19135 19291
29452 29469
7159 7206
45353 45514
18669 18784
14212 14374
41647 41650
49760 49932
7110 7227
28860 29016
16087 16104
8540 8664
2368 2543
41708 41894
22470 22518
39197 39328
26690 26758
38319 38347
27678 27874
555 609
45425 45586
23561 23719
20067 20185
15130 15186
46427 46561
39280 39347
46678 46845
7109 7291
10066 10086
47596 47789
41063 41104
5969 6116
19882 20044
29840 29910
41749 41887
15716 15849
13844 13920
1094 1173
1312 1342
49745 49751
26253 26285
40376 40394
36094 36143
31326 31463
20257 20399
36430 36517
16523 16709
9726 9771
10997 11164
49162 49240
48083 48177
41941 41985
29377 29408
36685 36871
42883 42900
40058 40163
26456 26507
47999 48022
31876 31898
34247 34381
18471 18545
31285 31340
17681 17829
1374 1435
22479 22615
7838 7879
18049 18111
9238 9372
32630 32655
11614 11707
49937 49972
26433 26473
37055 37214
44407 44554
4219 4243
47838 47862
25392 25572
46647 46684
11021 11095
35731 35762
36927 36979
33830 34028
45672 45692
26527 26582
49367 49451
48568 48736
25287 25404
3138 3238
8227 8281
28262 28368
45980 46151
32968 33127
46861 46911
38404 38532
10687 10872
21518 21716
47096 47122
21503 21549
47633 47756
31630 31791
40505 40570
11639 11769
19404 19581
18350 18528
306 467
14634 14707
22663 22819
29414 29608
23876 23982
3852 4026
28475 28658
21362 21367
5895 5992
31631 31763
13267 13369',
    '49964',
    NULL,
    TRUE,
    10
),
(
    (SELECT id FROM problems WHERE slug = 'first-solo-char'),
    'codearena',
    '0',
    '''c'' at index 0 appears only once.',
    FALSE,
    1
),
(
    (SELECT id FROM problems WHERE slug = 'first-solo-char'),
    'aabbcc',
    '-1',
    'Every letter appears twice, so return -1.',
    FALSE,
    2
),
(
    (SELECT id FROM problems WHERE slug = 'first-solo-char'),
    'z',
    '0',
    NULL,
    TRUE,
    3
),
(
    (SELECT id FROM problems WHERE slug = 'first-solo-char'),
    'aabbc',
    '4',
    NULL,
    TRUE,
    4
),
(
    (SELECT id FROM problems WHERE slug = 'first-solo-char'),
    'abacaba',
    '3',
    NULL,
    TRUE,
    5
),
(
    (SELECT id FROM problems WHERE slug = 'first-solo-char'),
    'xyzzxy',
    '-1',
    NULL,
    TRUE,
    6
),
(
    (SELECT id FROM problems WHERE slug = 'first-solo-char'),
    'mississippi',
    '0',
    NULL,
    TRUE,
    7
),
(
    (SELECT id FROM problems WHERE slug = 'first-solo-char'),
    'abcdefghijklmnopqrstuvwxyz',
    '0',
    NULL,
    TRUE,
    8
),
(
    (SELECT id FROM problems WHERE slug = 'first-solo-char'),
    'vobgdgpamvrdsjlgdlqyqwmgamndvhcjahitpvcinwuttxdofnrybkcerrqqxjdpskyokfrnsldpsqdujbnysbmkuuczalnozqyldcfthdukfmqzsjtsybszadvbsivlllclfymnqmymfqecyhtzum',
    '-1',
    NULL,
    TRUE,
    9
),
(
    (SELECT id FROM problems WHERE slug = 'first-solo-char'),
    'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
    '9999',
    NULL,
    TRUE,
    10
),
(
    (SELECT id FROM problems WHERE slug = 'compact-run-encoder'),
    'aaabcc',
    'a3bc2',
    'aaa -> a3, b -> b, cc -> c2, giving a3bc2.',
    FALSE,
    1
),
(
    (SELECT id FROM problems WHERE slug = 'compact-run-encoder'),
    'abcd',
    'abcd',
    'No character repeats consecutively, so the output is abcd.',
    FALSE,
    2
),
(
    (SELECT id FROM problems WHERE slug = 'compact-run-encoder'),
    'x',
    'x',
    NULL,
    TRUE,
    3
),
(
    (SELECT id FROM problems WHERE slug = 'compact-run-encoder'),
    'zzzzzz',
    'z6',
    NULL,
    TRUE,
    4
),
(
    (SELECT id FROM problems WHERE slug = 'compact-run-encoder'),
    'aabbcca',
    'a2b2c2a',
    NULL,
    TRUE,
    5
),
(
    (SELECT id FROM problems WHERE slug = 'compact-run-encoder'),
    'ppppqqqrrrrrss',
    'p4q3r5s2',
    NULL,
    TRUE,
    6
),
(
    (SELECT id FROM problems WHERE slug = 'compact-run-encoder'),
    'abababab',
    'abababab',
    NULL,
    TRUE,
    7
),
(
    (SELECT id FROM problems WHERE slug = 'compact-run-encoder'),
    'aaaaaaaaaaa',
    'a11',
    NULL,
    TRUE,
    8
),
(
    (SELECT id FROM problems WHERE slug = 'compact-run-encoder'),
    'dbdadadaabbcdcddadadaddcddbaccaacbbdbbcaabbcabbdacbbcaaddacadddcabdcabcdbcaaadadcaddcbbccbbaadbbbdcacbcacbccbdcdcdbcacba',
    'dbdadada2b2cdcd2adadad2cd2bac2a2cb2db2ca2b2cab2dacb2ca2d2acad3cabdcabcdbca3dadcad2cb2c2b2a2db3dcacbcacbc2bdcdcdbcacba',
    NULL,
    TRUE,
    9
),
(
    (SELECT id FROM problems WHERE slug = 'compact-run-encoder'),
    'mmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmnpppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppp',
    'm5000np5000',
    NULL,
    TRUE,
    10
),
(
    (SELECT id FROM problems WHERE slug = 'next-taller-tower'),
    '6
30 40 35 32 45 20',
    '1 3 2 1 0 0',
    '30->40 (+1), 40->45 (+3), 35->45 (+2), 32->45 (+1), 45->0, 20->0.',
    FALSE,
    1
),
(
    (SELECT id FROM problems WHERE slug = 'next-taller-tower'),
    '4
50 40 30 20',
    '0 0 0 0',
    'Strictly decreasing heights have no taller tower to the right.',
    FALSE,
    2
),
(
    (SELECT id FROM problems WHERE slug = 'next-taller-tower'),
    '1
10',
    '0',
    NULL,
    TRUE,
    3
),
(
    (SELECT id FROM problems WHERE slug = 'next-taller-tower'),
    '4
10 10 10 10',
    '0 0 0 0',
    NULL,
    TRUE,
    4
),
(
    (SELECT id FROM problems WHERE slug = 'next-taller-tower'),
    '5
1 2 3 4 5',
    '1 1 1 1 0',
    NULL,
    TRUE,
    5
),
(
    (SELECT id FROM problems WHERE slug = 'next-taller-tower'),
    '5
5 4 3 2 10',
    '4 3 2 1 0',
    NULL,
    TRUE,
    6
),
(
    (SELECT id FROM problems WHERE slug = 'next-taller-tower'),
    '6
7 3 3 8 2 9',
    '3 2 1 2 1 0',
    NULL,
    TRUE,
    7
),
(
    (SELECT id FROM problems WHERE slug = 'next-taller-tower'),
    '3
100 50 100',
    '0 1 0',
    NULL,
    TRUE,
    8
),
(
    (SELECT id FROM problems WHERE slug = 'next-taller-tower'),
    '150
9 10 29 30 34 4 9 28 41 3 20 29 32 32 32 18 25 32 2 20 33 3 35 35 21 41 30 37 6 29 13 45 22 42 36 31 6 42 23 45 23 5 15 11 21 23 19 36 26 46 37 25 18 5 8 50 32 25 16 7 15 7 14 28 36 31 49 13 4 43 12 6 49 46 20 26 12 9 29 47 18 35 18 1 1 1 6 35 35 11 23 20 11 11 28 13 39 34 6 48 42 47 23 32 1 35 45 44 28 35 21 46 13 16 9 20 49 48 31 16 49 33 50 9 36 14 33 15 39 6 21 37 18 50 40 33 12 1 4 37 5 26 18 43 44 50 2 32 16 6',
    '1 1 1 1 4 1 1 1 23 1 1 1 8 7 6 1 1 3 1 1 2 1 3 2 1 6 1 4 1 2 1 18 1 6 3 2 1 2 1 10 7 1 2 1 1 2 1 2 1 6 5 4 3 1 1 0 8 6 5 1 3 1 1 1 2 1 56 2 1 3 2 1 50 6 1 3 2 1 1 20 1 15 5 3 2 1 1 9 8 1 4 3 2 1 2 1 3 2 1 17 1 15 1 2 1 1 5 4 1 2 1 5 1 2 1 1 6 3 2 1 2 1 0 1 4 1 2 1 5 1 1 2 1 0 9 4 3 1 1 4 1 2 1 1 1 0 1 0 0 0',
    NULL,
    TRUE,
    9
),
(
    (SELECT id FROM problems WHERE slug = 'next-taller-tower'),
    '5000
5000 4999 4998 4997 4996 4995 4994 4993 4992 4991 4990 4989 4988 4987 4986 4985 4984 4983 4982 4981 4980 4979 4978 4977 4976 4975 4974 4973 4972 4971 4970 4969 4968 4967 4966 4965 4964 4963 4962 4961 4960 4959 4958 4957 4956 4955 4954 4953 4952 4951 4950 4949 4948 4947 4946 4945 4944 4943 4942 4941 4940 4939 4938 4937 4936 4935 4934 4933 4932 4931 4930 4929 4928 4927 4926 4925 4924 4923 4922 4921 4920 4919 4918 4917 4916 4915 4914 4913 4912 4911 4910 4909 4908 4907 4906 4905 4904 4903 4902 4901 4900 4899 4898 4897 4896 4895 4894 4893 4892 4891 4890 4889 4888 4887 4886 4885 4884 4883 4882 4881 4880 4879 4878 4877 4876 4875 4874 4873 4872 4871 4870 4869 4868 4867 4866 4865 4864 4863 4862 4861 4860 4859 4858 4857 4856 4855 4854 4853 4852 4851 4850 4849 4848 4847 4846 4845 4844 4843 4842 4841 4840 4839 4838 4837 4836 4835 4834 4833 4832 4831 4830 4829 4828 4827 4826 4825 4824 4823 4822 4821 4820 4819 4818 4817 4816 4815 4814 4813 4812 4811 4810 4809 4808 4807 4806 4805 4804 4803 4802 4801 4800 4799 4798 4797 4796 4795 4794 4793 4792 4791 4790 4789 4788 4787 4786 4785 4784 4783 4782 4781 4780 4779 4778 4777 4776 4775 4774 4773 4772 4771 4770 4769 4768 4767 4766 4765 4764 4763 4762 4761 4760 4759 4758 4757 4756 4755 4754 4753 4752 4751 4750 4749 4748 4747 4746 4745 4744 4743 4742 4741 4740 4739 4738 4737 4736 4735 4734 4733 4732 4731 4730 4729 4728 4727 4726 4725 4724 4723 4722 4721 4720 4719 4718 4717 4716 4715 4714 4713 4712 4711 4710 4709 4708 4707 4706 4705 4704 4703 4702 4701 4700 4699 4698 4697 4696 4695 4694 4693 4692 4691 4690 4689 4688 4687 4686 4685 4684 4683 4682 4681 4680 4679 4678 4677 4676 4675 4674 4673 4672 4671 4670 4669 4668 4667 4666 4665 4664 4663 4662 4661 4660 4659 4658 4657 4656 4655 4654 4653 4652 4651 4650 4649 4648 4647 4646 4645 4644 4643 4642 4641 4640 4639 4638 4637 4636 4635 4634 4633 4632 4631 4630 4629 4628 4627 4626 4625 4624 4623 4622 4621 4620 4619 4618 4617 4616 4615 4614 4613 4612 4611 4610 4609 4608 4607 4606 4605 4604 4603 4602 4601 4600 4599 4598 4597 4596 4595 4594 4593 4592 4591 4590 4589 4588 4587 4586 4585 4584 4583 4582 4581 4580 4579 4578 4577 4576 4575 4574 4573 4572 4571 4570 4569 4568 4567 4566 4565 4564 4563 4562 4561 4560 4559 4558 4557 4556 4555 4554 4553 4552 4551 4550 4549 4548 4547 4546 4545 4544 4543 4542 4541 4540 4539 4538 4537 4536 4535 4534 4533 4532 4531 4530 4529 4528 4527 4526 4525 4524 4523 4522 4521 4520 4519 4518 4517 4516 4515 4514 4513 4512 4511 4510 4509 4508 4507 4506 4505 4504 4503 4502 4501 4500 4499 4498 4497 4496 4495 4494 4493 4492 4491 4490 4489 4488 4487 4486 4485 4484 4483 4482 4481 4480 4479 4478 4477 4476 4475 4474 4473 4472 4471 4470 4469 4468 4467 4466 4465 4464 4463 4462 4461 4460 4459 4458 4457 4456 4455 4454 4453 4452 4451 4450 4449 4448 4447 4446 4445 4444 4443 4442 4441 4440 4439 4438 4437 4436 4435 4434 4433 4432 4431 4430 4429 4428 4427 4426 4425 4424 4423 4422 4421 4420 4419 4418 4417 4416 4415 4414 4413 4412 4411 4410 4409 4408 4407 4406 4405 4404 4403 4402 4401 4400 4399 4398 4397 4396 4395 4394 4393 4392 4391 4390 4389 4388 4387 4386 4385 4384 4383 4382 4381 4380 4379 4378 4377 4376 4375 4374 4373 4372 4371 4370 4369 4368 4367 4366 4365 4364 4363 4362 4361 4360 4359 4358 4357 4356 4355 4354 4353 4352 4351 4350 4349 4348 4347 4346 4345 4344 4343 4342 4341 4340 4339 4338 4337 4336 4335 4334 4333 4332 4331 4330 4329 4328 4327 4326 4325 4324 4323 4322 4321 4320 4319 4318 4317 4316 4315 4314 4313 4312 4311 4310 4309 4308 4307 4306 4305 4304 4303 4302 4301 4300 4299 4298 4297 4296 4295 4294 4293 4292 4291 4290 4289 4288 4287 4286 4285 4284 4283 4282 4281 4280 4279 4278 4277 4276 4275 4274 4273 4272 4271 4270 4269 4268 4267 4266 4265 4264 4263 4262 4261 4260 4259 4258 4257 4256 4255 4254 4253 4252 4251 4250 4249 4248 4247 4246 4245 4244 4243 4242 4241 4240 4239 4238 4237 4236 4235 4234 4233 4232 4231 4230 4229 4228 4227 4226 4225 4224 4223 4222 4221 4220 4219 4218 4217 4216 4215 4214 4213 4212 4211 4210 4209 4208 4207 4206 4205 4204 4203 4202 4201 4200 4199 4198 4197 4196 4195 4194 4193 4192 4191 4190 4189 4188 4187 4186 4185 4184 4183 4182 4181 4180 4179 4178 4177 4176 4175 4174 4173 4172 4171 4170 4169 4168 4167 4166 4165 4164 4163 4162 4161 4160 4159 4158 4157 4156 4155 4154 4153 4152 4151 4150 4149 4148 4147 4146 4145 4144 4143 4142 4141 4140 4139 4138 4137 4136 4135 4134 4133 4132 4131 4130 4129 4128 4127 4126 4125 4124 4123 4122 4121 4120 4119 4118 4117 4116 4115 4114 4113 4112 4111 4110 4109 4108 4107 4106 4105 4104 4103 4102 4101 4100 4099 4098 4097 4096 4095 4094 4093 4092 4091 4090 4089 4088 4087 4086 4085 4084 4083 4082 4081 4080 4079 4078 4077 4076 4075 4074 4073 4072 4071 4070 4069 4068 4067 4066 4065 4064 4063 4062 4061 4060 4059 4058 4057 4056 4055 4054 4053 4052 4051 4050 4049 4048 4047 4046 4045 4044 4043 4042 4041 4040 4039 4038 4037 4036 4035 4034 4033 4032 4031 4030 4029 4028 4027 4026 4025 4024 4023 4022 4021 4020 4019 4018 4017 4016 4015 4014 4013 4012 4011 4010 4009 4008 4007 4006 4005 4004 4003 4002 4001 4000 3999 3998 3997 3996 3995 3994 3993 3992 3991 3990 3989 3988 3987 3986 3985 3984 3983 3982 3981 3980 3979 3978 3977 3976 3975 3974 3973 3972 3971 3970 3969 3968 3967 3966 3965 3964 3963 3962 3961 3960 3959 3958 3957 3956 3955 3954 3953 3952 3951 3950 3949 3948 3947 3946 3945 3944 3943 3942 3941 3940 3939 3938 3937 3936 3935 3934 3933 3932 3931 3930 3929 3928 3927 3926 3925 3924 3923 3922 3921 3920 3919 3918 3917 3916 3915 3914 3913 3912 3911 3910 3909 3908 3907 3906 3905 3904 3903 3902 3901 3900 3899 3898 3897 3896 3895 3894 3893 3892 3891 3890 3889 3888 3887 3886 3885 3884 3883 3882 3881 3880 3879 3878 3877 3876 3875 3874 3873 3872 3871 3870 3869 3868 3867 3866 3865 3864 3863 3862 3861 3860 3859 3858 3857 3856 3855 3854 3853 3852 3851 3850 3849 3848 3847 3846 3845 3844 3843 3842 3841 3840 3839 3838 3837 3836 3835 3834 3833 3832 3831 3830 3829 3828 3827 3826 3825 3824 3823 3822 3821 3820 3819 3818 3817 3816 3815 3814 3813 3812 3811 3810 3809 3808 3807 3806 3805 3804 3803 3802 3801 3800 3799 3798 3797 3796 3795 3794 3793 3792 3791 3790 3789 3788 3787 3786 3785 3784 3783 3782 3781 3780 3779 3778 3777 3776 3775 3774 3773 3772 3771 3770 3769 3768 3767 3766 3765 3764 3763 3762 3761 3760 3759 3758 3757 3756 3755 3754 3753 3752 3751 3750 3749 3748 3747 3746 3745 3744 3743 3742 3741 3740 3739 3738 3737 3736 3735 3734 3733 3732 3731 3730 3729 3728 3727 3726 3725 3724 3723 3722 3721 3720 3719 3718 3717 3716 3715 3714 3713 3712 3711 3710 3709 3708 3707 3706 3705 3704 3703 3702 3701 3700 3699 3698 3697 3696 3695 3694 3693 3692 3691 3690 3689 3688 3687 3686 3685 3684 3683 3682 3681 3680 3679 3678 3677 3676 3675 3674 3673 3672 3671 3670 3669 3668 3667 3666 3665 3664 3663 3662 3661 3660 3659 3658 3657 3656 3655 3654 3653 3652 3651 3650 3649 3648 3647 3646 3645 3644 3643 3642 3641 3640 3639 3638 3637 3636 3635 3634 3633 3632 3631 3630 3629 3628 3627 3626 3625 3624 3623 3622 3621 3620 3619 3618 3617 3616 3615 3614 3613 3612 3611 3610 3609 3608 3607 3606 3605 3604 3603 3602 3601 3600 3599 3598 3597 3596 3595 3594 3593 3592 3591 3590 3589 3588 3587 3586 3585 3584 3583 3582 3581 3580 3579 3578 3577 3576 3575 3574 3573 3572 3571 3570 3569 3568 3567 3566 3565 3564 3563 3562 3561 3560 3559 3558 3557 3556 3555 3554 3553 3552 3551 3550 3549 3548 3547 3546 3545 3544 3543 3542 3541 3540 3539 3538 3537 3536 3535 3534 3533 3532 3531 3530 3529 3528 3527 3526 3525 3524 3523 3522 3521 3520 3519 3518 3517 3516 3515 3514 3513 3512 3511 3510 3509 3508 3507 3506 3505 3504 3503 3502 3501 3500 3499 3498 3497 3496 3495 3494 3493 3492 3491 3490 3489 3488 3487 3486 3485 3484 3483 3482 3481 3480 3479 3478 3477 3476 3475 3474 3473 3472 3471 3470 3469 3468 3467 3466 3465 3464 3463 3462 3461 3460 3459 3458 3457 3456 3455 3454 3453 3452 3451 3450 3449 3448 3447 3446 3445 3444 3443 3442 3441 3440 3439 3438 3437 3436 3435 3434 3433 3432 3431 3430 3429 3428 3427 3426 3425 3424 3423 3422 3421 3420 3419 3418 3417 3416 3415 3414 3413 3412 3411 3410 3409 3408 3407 3406 3405 3404 3403 3402 3401 3400 3399 3398 3397 3396 3395 3394 3393 3392 3391 3390 3389 3388 3387 3386 3385 3384 3383 3382 3381 3380 3379 3378 3377 3376 3375 3374 3373 3372 3371 3370 3369 3368 3367 3366 3365 3364 3363 3362 3361 3360 3359 3358 3357 3356 3355 3354 3353 3352 3351 3350 3349 3348 3347 3346 3345 3344 3343 3342 3341 3340 3339 3338 3337 3336 3335 3334 3333 3332 3331 3330 3329 3328 3327 3326 3325 3324 3323 3322 3321 3320 3319 3318 3317 3316 3315 3314 3313 3312 3311 3310 3309 3308 3307 3306 3305 3304 3303 3302 3301 3300 3299 3298 3297 3296 3295 3294 3293 3292 3291 3290 3289 3288 3287 3286 3285 3284 3283 3282 3281 3280 3279 3278 3277 3276 3275 3274 3273 3272 3271 3270 3269 3268 3267 3266 3265 3264 3263 3262 3261 3260 3259 3258 3257 3256 3255 3254 3253 3252 3251 3250 3249 3248 3247 3246 3245 3244 3243 3242 3241 3240 3239 3238 3237 3236 3235 3234 3233 3232 3231 3230 3229 3228 3227 3226 3225 3224 3223 3222 3221 3220 3219 3218 3217 3216 3215 3214 3213 3212 3211 3210 3209 3208 3207 3206 3205 3204 3203 3202 3201 3200 3199 3198 3197 3196 3195 3194 3193 3192 3191 3190 3189 3188 3187 3186 3185 3184 3183 3182 3181 3180 3179 3178 3177 3176 3175 3174 3173 3172 3171 3170 3169 3168 3167 3166 3165 3164 3163 3162 3161 3160 3159 3158 3157 3156 3155 3154 3153 3152 3151 3150 3149 3148 3147 3146 3145 3144 3143 3142 3141 3140 3139 3138 3137 3136 3135 3134 3133 3132 3131 3130 3129 3128 3127 3126 3125 3124 3123 3122 3121 3120 3119 3118 3117 3116 3115 3114 3113 3112 3111 3110 3109 3108 3107 3106 3105 3104 3103 3102 3101 3100 3099 3098 3097 3096 3095 3094 3093 3092 3091 3090 3089 3088 3087 3086 3085 3084 3083 3082 3081 3080 3079 3078 3077 3076 3075 3074 3073 3072 3071 3070 3069 3068 3067 3066 3065 3064 3063 3062 3061 3060 3059 3058 3057 3056 3055 3054 3053 3052 3051 3050 3049 3048 3047 3046 3045 3044 3043 3042 3041 3040 3039 3038 3037 3036 3035 3034 3033 3032 3031 3030 3029 3028 3027 3026 3025 3024 3023 3022 3021 3020 3019 3018 3017 3016 3015 3014 3013 3012 3011 3010 3009 3008 3007 3006 3005 3004 3003 3002 3001 3000 2999 2998 2997 2996 2995 2994 2993 2992 2991 2990 2989 2988 2987 2986 2985 2984 2983 2982 2981 2980 2979 2978 2977 2976 2975 2974 2973 2972 2971 2970 2969 2968 2967 2966 2965 2964 2963 2962 2961 2960 2959 2958 2957 2956 2955 2954 2953 2952 2951 2950 2949 2948 2947 2946 2945 2944 2943 2942 2941 2940 2939 2938 2937 2936 2935 2934 2933 2932 2931 2930 2929 2928 2927 2926 2925 2924 2923 2922 2921 2920 2919 2918 2917 2916 2915 2914 2913 2912 2911 2910 2909 2908 2907 2906 2905 2904 2903 2902 2901 2900 2899 2898 2897 2896 2895 2894 2893 2892 2891 2890 2889 2888 2887 2886 2885 2884 2883 2882 2881 2880 2879 2878 2877 2876 2875 2874 2873 2872 2871 2870 2869 2868 2867 2866 2865 2864 2863 2862 2861 2860 2859 2858 2857 2856 2855 2854 2853 2852 2851 2850 2849 2848 2847 2846 2845 2844 2843 2842 2841 2840 2839 2838 2837 2836 2835 2834 2833 2832 2831 2830 2829 2828 2827 2826 2825 2824 2823 2822 2821 2820 2819 2818 2817 2816 2815 2814 2813 2812 2811 2810 2809 2808 2807 2806 2805 2804 2803 2802 2801 2800 2799 2798 2797 2796 2795 2794 2793 2792 2791 2790 2789 2788 2787 2786 2785 2784 2783 2782 2781 2780 2779 2778 2777 2776 2775 2774 2773 2772 2771 2770 2769 2768 2767 2766 2765 2764 2763 2762 2761 2760 2759 2758 2757 2756 2755 2754 2753 2752 2751 2750 2749 2748 2747 2746 2745 2744 2743 2742 2741 2740 2739 2738 2737 2736 2735 2734 2733 2732 2731 2730 2729 2728 2727 2726 2725 2724 2723 2722 2721 2720 2719 2718 2717 2716 2715 2714 2713 2712 2711 2710 2709 2708 2707 2706 2705 2704 2703 2702 2701 2700 2699 2698 2697 2696 2695 2694 2693 2692 2691 2690 2689 2688 2687 2686 2685 2684 2683 2682 2681 2680 2679 2678 2677 2676 2675 2674 2673 2672 2671 2670 2669 2668 2667 2666 2665 2664 2663 2662 2661 2660 2659 2658 2657 2656 2655 2654 2653 2652 2651 2650 2649 2648 2647 2646 2645 2644 2643 2642 2641 2640 2639 2638 2637 2636 2635 2634 2633 2632 2631 2630 2629 2628 2627 2626 2625 2624 2623 2622 2621 2620 2619 2618 2617 2616 2615 2614 2613 2612 2611 2610 2609 2608 2607 2606 2605 2604 2603 2602 2601 2600 2599 2598 2597 2596 2595 2594 2593 2592 2591 2590 2589 2588 2587 2586 2585 2584 2583 2582 2581 2580 2579 2578 2577 2576 2575 2574 2573 2572 2571 2570 2569 2568 2567 2566 2565 2564 2563 2562 2561 2560 2559 2558 2557 2556 2555 2554 2553 2552 2551 2550 2549 2548 2547 2546 2545 2544 2543 2542 2541 2540 2539 2538 2537 2536 2535 2534 2533 2532 2531 2530 2529 2528 2527 2526 2525 2524 2523 2522 2521 2520 2519 2518 2517 2516 2515 2514 2513 2512 2511 2510 2509 2508 2507 2506 2505 2504 2503 2502 2501 2500 2499 2498 2497 2496 2495 2494 2493 2492 2491 2490 2489 2488 2487 2486 2485 2484 2483 2482 2481 2480 2479 2478 2477 2476 2475 2474 2473 2472 2471 2470 2469 2468 2467 2466 2465 2464 2463 2462 2461 2460 2459 2458 2457 2456 2455 2454 2453 2452 2451 2450 2449 2448 2447 2446 2445 2444 2443 2442 2441 2440 2439 2438 2437 2436 2435 2434 2433 2432 2431 2430 2429 2428 2427 2426 2425 2424 2423 2422 2421 2420 2419 2418 2417 2416 2415 2414 2413 2412 2411 2410 2409 2408 2407 2406 2405 2404 2403 2402 2401 2400 2399 2398 2397 2396 2395 2394 2393 2392 2391 2390 2389 2388 2387 2386 2385 2384 2383 2382 2381 2380 2379 2378 2377 2376 2375 2374 2373 2372 2371 2370 2369 2368 2367 2366 2365 2364 2363 2362 2361 2360 2359 2358 2357 2356 2355 2354 2353 2352 2351 2350 2349 2348 2347 2346 2345 2344 2343 2342 2341 2340 2339 2338 2337 2336 2335 2334 2333 2332 2331 2330 2329 2328 2327 2326 2325 2324 2323 2322 2321 2320 2319 2318 2317 2316 2315 2314 2313 2312 2311 2310 2309 2308 2307 2306 2305 2304 2303 2302 2301 2300 2299 2298 2297 2296 2295 2294 2293 2292 2291 2290 2289 2288 2287 2286 2285 2284 2283 2282 2281 2280 2279 2278 2277 2276 2275 2274 2273 2272 2271 2270 2269 2268 2267 2266 2265 2264 2263 2262 2261 2260 2259 2258 2257 2256 2255 2254 2253 2252 2251 2250 2249 2248 2247 2246 2245 2244 2243 2242 2241 2240 2239 2238 2237 2236 2235 2234 2233 2232 2231 2230 2229 2228 2227 2226 2225 2224 2223 2222 2221 2220 2219 2218 2217 2216 2215 2214 2213 2212 2211 2210 2209 2208 2207 2206 2205 2204 2203 2202 2201 2200 2199 2198 2197 2196 2195 2194 2193 2192 2191 2190 2189 2188 2187 2186 2185 2184 2183 2182 2181 2180 2179 2178 2177 2176 2175 2174 2173 2172 2171 2170 2169 2168 2167 2166 2165 2164 2163 2162 2161 2160 2159 2158 2157 2156 2155 2154 2153 2152 2151 2150 2149 2148 2147 2146 2145 2144 2143 2142 2141 2140 2139 2138 2137 2136 2135 2134 2133 2132 2131 2130 2129 2128 2127 2126 2125 2124 2123 2122 2121 2120 2119 2118 2117 2116 2115 2114 2113 2112 2111 2110 2109 2108 2107 2106 2105 2104 2103 2102 2101 2100 2099 2098 2097 2096 2095 2094 2093 2092 2091 2090 2089 2088 2087 2086 2085 2084 2083 2082 2081 2080 2079 2078 2077 2076 2075 2074 2073 2072 2071 2070 2069 2068 2067 2066 2065 2064 2063 2062 2061 2060 2059 2058 2057 2056 2055 2054 2053 2052 2051 2050 2049 2048 2047 2046 2045 2044 2043 2042 2041 2040 2039 2038 2037 2036 2035 2034 2033 2032 2031 2030 2029 2028 2027 2026 2025 2024 2023 2022 2021 2020 2019 2018 2017 2016 2015 2014 2013 2012 2011 2010 2009 2008 2007 2006 2005 2004 2003 2002 2001 2000 1999 1998 1997 1996 1995 1994 1993 1992 1991 1990 1989 1988 1987 1986 1985 1984 1983 1982 1981 1980 1979 1978 1977 1976 1975 1974 1973 1972 1971 1970 1969 1968 1967 1966 1965 1964 1963 1962 1961 1960 1959 1958 1957 1956 1955 1954 1953 1952 1951 1950 1949 1948 1947 1946 1945 1944 1943 1942 1941 1940 1939 1938 1937 1936 1935 1934 1933 1932 1931 1930 1929 1928 1927 1926 1925 1924 1923 1922 1921 1920 1919 1918 1917 1916 1915 1914 1913 1912 1911 1910 1909 1908 1907 1906 1905 1904 1903 1902 1901 1900 1899 1898 1897 1896 1895 1894 1893 1892 1891 1890 1889 1888 1887 1886 1885 1884 1883 1882 1881 1880 1879 1878 1877 1876 1875 1874 1873 1872 1871 1870 1869 1868 1867 1866 1865 1864 1863 1862 1861 1860 1859 1858 1857 1856 1855 1854 1853 1852 1851 1850 1849 1848 1847 1846 1845 1844 1843 1842 1841 1840 1839 1838 1837 1836 1835 1834 1833 1832 1831 1830 1829 1828 1827 1826 1825 1824 1823 1822 1821 1820 1819 1818 1817 1816 1815 1814 1813 1812 1811 1810 1809 1808 1807 1806 1805 1804 1803 1802 1801 1800 1799 1798 1797 1796 1795 1794 1793 1792 1791 1790 1789 1788 1787 1786 1785 1784 1783 1782 1781 1780 1779 1778 1777 1776 1775 1774 1773 1772 1771 1770 1769 1768 1767 1766 1765 1764 1763 1762 1761 1760 1759 1758 1757 1756 1755 1754 1753 1752 1751 1750 1749 1748 1747 1746 1745 1744 1743 1742 1741 1740 1739 1738 1737 1736 1735 1734 1733 1732 1731 1730 1729 1728 1727 1726 1725 1724 1723 1722 1721 1720 1719 1718 1717 1716 1715 1714 1713 1712 1711 1710 1709 1708 1707 1706 1705 1704 1703 1702 1701 1700 1699 1698 1697 1696 1695 1694 1693 1692 1691 1690 1689 1688 1687 1686 1685 1684 1683 1682 1681 1680 1679 1678 1677 1676 1675 1674 1673 1672 1671 1670 1669 1668 1667 1666 1665 1664 1663 1662 1661 1660 1659 1658 1657 1656 1655 1654 1653 1652 1651 1650 1649 1648 1647 1646 1645 1644 1643 1642 1641 1640 1639 1638 1637 1636 1635 1634 1633 1632 1631 1630 1629 1628 1627 1626 1625 1624 1623 1622 1621 1620 1619 1618 1617 1616 1615 1614 1613 1612 1611 1610 1609 1608 1607 1606 1605 1604 1603 1602 1601 1600 1599 1598 1597 1596 1595 1594 1593 1592 1591 1590 1589 1588 1587 1586 1585 1584 1583 1582 1581 1580 1579 1578 1577 1576 1575 1574 1573 1572 1571 1570 1569 1568 1567 1566 1565 1564 1563 1562 1561 1560 1559 1558 1557 1556 1555 1554 1553 1552 1551 1550 1549 1548 1547 1546 1545 1544 1543 1542 1541 1540 1539 1538 1537 1536 1535 1534 1533 1532 1531 1530 1529 1528 1527 1526 1525 1524 1523 1522 1521 1520 1519 1518 1517 1516 1515 1514 1513 1512 1511 1510 1509 1508 1507 1506 1505 1504 1503 1502 1501 1500 1499 1498 1497 1496 1495 1494 1493 1492 1491 1490 1489 1488 1487 1486 1485 1484 1483 1482 1481 1480 1479 1478 1477 1476 1475 1474 1473 1472 1471 1470 1469 1468 1467 1466 1465 1464 1463 1462 1461 1460 1459 1458 1457 1456 1455 1454 1453 1452 1451 1450 1449 1448 1447 1446 1445 1444 1443 1442 1441 1440 1439 1438 1437 1436 1435 1434 1433 1432 1431 1430 1429 1428 1427 1426 1425 1424 1423 1422 1421 1420 1419 1418 1417 1416 1415 1414 1413 1412 1411 1410 1409 1408 1407 1406 1405 1404 1403 1402 1401 1400 1399 1398 1397 1396 1395 1394 1393 1392 1391 1390 1389 1388 1387 1386 1385 1384 1383 1382 1381 1380 1379 1378 1377 1376 1375 1374 1373 1372 1371 1370 1369 1368 1367 1366 1365 1364 1363 1362 1361 1360 1359 1358 1357 1356 1355 1354 1353 1352 1351 1350 1349 1348 1347 1346 1345 1344 1343 1342 1341 1340 1339 1338 1337 1336 1335 1334 1333 1332 1331 1330 1329 1328 1327 1326 1325 1324 1323 1322 1321 1320 1319 1318 1317 1316 1315 1314 1313 1312 1311 1310 1309 1308 1307 1306 1305 1304 1303 1302 1301 1300 1299 1298 1297 1296 1295 1294 1293 1292 1291 1290 1289 1288 1287 1286 1285 1284 1283 1282 1281 1280 1279 1278 1277 1276 1275 1274 1273 1272 1271 1270 1269 1268 1267 1266 1265 1264 1263 1262 1261 1260 1259 1258 1257 1256 1255 1254 1253 1252 1251 1250 1249 1248 1247 1246 1245 1244 1243 1242 1241 1240 1239 1238 1237 1236 1235 1234 1233 1232 1231 1230 1229 1228 1227 1226 1225 1224 1223 1222 1221 1220 1219 1218 1217 1216 1215 1214 1213 1212 1211 1210 1209 1208 1207 1206 1205 1204 1203 1202 1201 1200 1199 1198 1197 1196 1195 1194 1193 1192 1191 1190 1189 1188 1187 1186 1185 1184 1183 1182 1181 1180 1179 1178 1177 1176 1175 1174 1173 1172 1171 1170 1169 1168 1167 1166 1165 1164 1163 1162 1161 1160 1159 1158 1157 1156 1155 1154 1153 1152 1151 1150 1149 1148 1147 1146 1145 1144 1143 1142 1141 1140 1139 1138 1137 1136 1135 1134 1133 1132 1131 1130 1129 1128 1127 1126 1125 1124 1123 1122 1121 1120 1119 1118 1117 1116 1115 1114 1113 1112 1111 1110 1109 1108 1107 1106 1105 1104 1103 1102 1101 1100 1099 1098 1097 1096 1095 1094 1093 1092 1091 1090 1089 1088 1087 1086 1085 1084 1083 1082 1081 1080 1079 1078 1077 1076 1075 1074 1073 1072 1071 1070 1069 1068 1067 1066 1065 1064 1063 1062 1061 1060 1059 1058 1057 1056 1055 1054 1053 1052 1051 1050 1049 1048 1047 1046 1045 1044 1043 1042 1041 1040 1039 1038 1037 1036 1035 1034 1033 1032 1031 1030 1029 1028 1027 1026 1025 1024 1023 1022 1021 1020 1019 1018 1017 1016 1015 1014 1013 1012 1011 1010 1009 1008 1007 1006 1005 1004 1003 1002 1001 1000 999 998 997 996 995 994 993 992 991 990 989 988 987 986 985 984 983 982 981 980 979 978 977 976 975 974 973 972 971 970 969 968 967 966 965 964 963 962 961 960 959 958 957 956 955 954 953 952 951 950 949 948 947 946 945 944 943 942 941 940 939 938 937 936 935 934 933 932 931 930 929 928 927 926 925 924 923 922 921 920 919 918 917 916 915 914 913 912 911 910 909 908 907 906 905 904 903 902 901 900 899 898 897 896 895 894 893 892 891 890 889 888 887 886 885 884 883 882 881 880 879 878 877 876 875 874 873 872 871 870 869 868 867 866 865 864 863 862 861 860 859 858 857 856 855 854 853 852 851 850 849 848 847 846 845 844 843 842 841 840 839 838 837 836 835 834 833 832 831 830 829 828 827 826 825 824 823 822 821 820 819 818 817 816 815 814 813 812 811 810 809 808 807 806 805 804 803 802 801 800 799 798 797 796 795 794 793 792 791 790 789 788 787 786 785 784 783 782 781 780 779 778 777 776 775 774 773 772 771 770 769 768 767 766 765 764 763 762 761 760 759 758 757 756 755 754 753 752 751 750 749 748 747 746 745 744 743 742 741 740 739 738 737 736 735 734 733 732 731 730 729 728 727 726 725 724 723 722 721 720 719 718 717 716 715 714 713 712 711 710 709 708 707 706 705 704 703 702 701 700 699 698 697 696 695 694 693 692 691 690 689 688 687 686 685 684 683 682 681 680 679 678 677 676 675 674 673 672 671 670 669 668 667 666 665 664 663 662 661 660 659 658 657 656 655 654 653 652 651 650 649 648 647 646 645 644 643 642 641 640 639 638 637 636 635 634 633 632 631 630 629 628 627 626 625 624 623 622 621 620 619 618 617 616 615 614 613 612 611 610 609 608 607 606 605 604 603 602 601 600 599 598 597 596 595 594 593 592 591 590 589 588 587 586 585 584 583 582 581 580 579 578 577 576 575 574 573 572 571 570 569 568 567 566 565 564 563 562 561 560 559 558 557 556 555 554 553 552 551 550 549 548 547 546 545 544 543 542 541 540 539 538 537 536 535 534 533 532 531 530 529 528 527 526 525 524 523 522 521 520 519 518 517 516 515 514 513 512 511 510 509 508 507 506 505 504 503 502 501 500 499 498 497 496 495 494 493 492 491 490 489 488 487 486 485 484 483 482 481 480 479 478 477 476 475 474 473 472 471 470 469 468 467 466 465 464 463 462 461 460 459 458 457 456 455 454 453 452 451 450 449 448 447 446 445 444 443 442 441 440 439 438 437 436 435 434 433 432 431 430 429 428 427 426 425 424 423 422 421 420 419 418 417 416 415 414 413 412 411 410 409 408 407 406 405 404 403 402 401 400 399 398 397 396 395 394 393 392 391 390 389 388 387 386 385 384 383 382 381 380 379 378 377 376 375 374 373 372 371 370 369 368 367 366 365 364 363 362 361 360 359 358 357 356 355 354 353 352 351 350 349 348 347 346 345 344 343 342 341 340 339 338 337 336 335 334 333 332 331 330 329 328 327 326 325 324 323 322 321 320 319 318 317 316 315 314 313 312 311 310 309 308 307 306 305 304 303 302 301 300 299 298 297 296 295 294 293 292 291 290 289 288 287 286 285 284 283 282 281 280 279 278 277 276 275 274 273 272 271 270 269 268 267 266 265 264 263 262 261 260 259 258 257 256 255 254 253 252 251 250 249 248 247 246 245 244 243 242 241 240 239 238 237 236 235 234 233 232 231 230 229 228 227 226 225 224 223 222 221 220 219 218 217 216 215 214 213 212 211 210 209 208 207 206 205 204 203 202 201 200 199 198 197 196 195 194 193 192 191 190 189 188 187 186 185 184 183 182 181 180 179 178 177 176 175 174 173 172 171 170 169 168 167 166 165 164 163 162 161 160 159 158 157 156 155 154 153 152 151 150 149 148 147 146 145 144 143 142 141 140 139 138 137 136 135 134 133 132 131 130 129 128 127 126 125 124 123 122 121 120 119 118 117 116 115 114 113 112 111 110 109 108 107 106 105 104 103 102 101 100 99 98 97 96 95 94 93 92 91 90 89 88 87 86 85 84 83 82 81 80 79 78 77 76 75 74 73 72 71 70 69 68 67 66 65 64 63 62 61 60 59 58 57 56 55 54 53 52 51 50 49 48 47 46 45 44 43 42 41 40 39 38 37 36 35 34 33 32 31 30 29 28 27 26 25 24 23 22 21 20 19 18 17 16 15 14 13 12 11 10 9 8 7 6 5 4 3 2 99999',
    '4999 4998 4997 4996 4995 4994 4993 4992 4991 4990 4989 4988 4987 4986 4985 4984 4983 4982 4981 4980 4979 4978 4977 4976 4975 4974 4973 4972 4971 4970 4969 4968 4967 4966 4965 4964 4963 4962 4961 4960 4959 4958 4957 4956 4955 4954 4953 4952 4951 4950 4949 4948 4947 4946 4945 4944 4943 4942 4941 4940 4939 4938 4937 4936 4935 4934 4933 4932 4931 4930 4929 4928 4927 4926 4925 4924 4923 4922 4921 4920 4919 4918 4917 4916 4915 4914 4913 4912 4911 4910 4909 4908 4907 4906 4905 4904 4903 4902 4901 4900 4899 4898 4897 4896 4895 4894 4893 4892 4891 4890 4889 4888 4887 4886 4885 4884 4883 4882 4881 4880 4879 4878 4877 4876 4875 4874 4873 4872 4871 4870 4869 4868 4867 4866 4865 4864 4863 4862 4861 4860 4859 4858 4857 4856 4855 4854 4853 4852 4851 4850 4849 4848 4847 4846 4845 4844 4843 4842 4841 4840 4839 4838 4837 4836 4835 4834 4833 4832 4831 4830 4829 4828 4827 4826 4825 4824 4823 4822 4821 4820 4819 4818 4817 4816 4815 4814 4813 4812 4811 4810 4809 4808 4807 4806 4805 4804 4803 4802 4801 4800 4799 4798 4797 4796 4795 4794 4793 4792 4791 4790 4789 4788 4787 4786 4785 4784 4783 4782 4781 4780 4779 4778 4777 4776 4775 4774 4773 4772 4771 4770 4769 4768 4767 4766 4765 4764 4763 4762 4761 4760 4759 4758 4757 4756 4755 4754 4753 4752 4751 4750 4749 4748 4747 4746 4745 4744 4743 4742 4741 4740 4739 4738 4737 4736 4735 4734 4733 4732 4731 4730 4729 4728 4727 4726 4725 4724 4723 4722 4721 4720 4719 4718 4717 4716 4715 4714 4713 4712 4711 4710 4709 4708 4707 4706 4705 4704 4703 4702 4701 4700 4699 4698 4697 4696 4695 4694 4693 4692 4691 4690 4689 4688 4687 4686 4685 4684 4683 4682 4681 4680 4679 4678 4677 4676 4675 4674 4673 4672 4671 4670 4669 4668 4667 4666 4665 4664 4663 4662 4661 4660 4659 4658 4657 4656 4655 4654 4653 4652 4651 4650 4649 4648 4647 4646 4645 4644 4643 4642 4641 4640 4639 4638 4637 4636 4635 4634 4633 4632 4631 4630 4629 4628 4627 4626 4625 4624 4623 4622 4621 4620 4619 4618 4617 4616 4615 4614 4613 4612 4611 4610 4609 4608 4607 4606 4605 4604 4603 4602 4601 4600 4599 4598 4597 4596 4595 4594 4593 4592 4591 4590 4589 4588 4587 4586 4585 4584 4583 4582 4581 4580 4579 4578 4577 4576 4575 4574 4573 4572 4571 4570 4569 4568 4567 4566 4565 4564 4563 4562 4561 4560 4559 4558 4557 4556 4555 4554 4553 4552 4551 4550 4549 4548 4547 4546 4545 4544 4543 4542 4541 4540 4539 4538 4537 4536 4535 4534 4533 4532 4531 4530 4529 4528 4527 4526 4525 4524 4523 4522 4521 4520 4519 4518 4517 4516 4515 4514 4513 4512 4511 4510 4509 4508 4507 4506 4505 4504 4503 4502 4501 4500 4499 4498 4497 4496 4495 4494 4493 4492 4491 4490 4489 4488 4487 4486 4485 4484 4483 4482 4481 4480 4479 4478 4477 4476 4475 4474 4473 4472 4471 4470 4469 4468 4467 4466 4465 4464 4463 4462 4461 4460 4459 4458 4457 4456 4455 4454 4453 4452 4451 4450 4449 4448 4447 4446 4445 4444 4443 4442 4441 4440 4439 4438 4437 4436 4435 4434 4433 4432 4431 4430 4429 4428 4427 4426 4425 4424 4423 4422 4421 4420 4419 4418 4417 4416 4415 4414 4413 4412 4411 4410 4409 4408 4407 4406 4405 4404 4403 4402 4401 4400 4399 4398 4397 4396 4395 4394 4393 4392 4391 4390 4389 4388 4387 4386 4385 4384 4383 4382 4381 4380 4379 4378 4377 4376 4375 4374 4373 4372 4371 4370 4369 4368 4367 4366 4365 4364 4363 4362 4361 4360 4359 4358 4357 4356 4355 4354 4353 4352 4351 4350 4349 4348 4347 4346 4345 4344 4343 4342 4341 4340 4339 4338 4337 4336 4335 4334 4333 4332 4331 4330 4329 4328 4327 4326 4325 4324 4323 4322 4321 4320 4319 4318 4317 4316 4315 4314 4313 4312 4311 4310 4309 4308 4307 4306 4305 4304 4303 4302 4301 4300 4299 4298 4297 4296 4295 4294 4293 4292 4291 4290 4289 4288 4287 4286 4285 4284 4283 4282 4281 4280 4279 4278 4277 4276 4275 4274 4273 4272 4271 4270 4269 4268 4267 4266 4265 4264 4263 4262 4261 4260 4259 4258 4257 4256 4255 4254 4253 4252 4251 4250 4249 4248 4247 4246 4245 4244 4243 4242 4241 4240 4239 4238 4237 4236 4235 4234 4233 4232 4231 4230 4229 4228 4227 4226 4225 4224 4223 4222 4221 4220 4219 4218 4217 4216 4215 4214 4213 4212 4211 4210 4209 4208 4207 4206 4205 4204 4203 4202 4201 4200 4199 4198 4197 4196 4195 4194 4193 4192 4191 4190 4189 4188 4187 4186 4185 4184 4183 4182 4181 4180 4179 4178 4177 4176 4175 4174 4173 4172 4171 4170 4169 4168 4167 4166 4165 4164 4163 4162 4161 4160 4159 4158 4157 4156 4155 4154 4153 4152 4151 4150 4149 4148 4147 4146 4145 4144 4143 4142 4141 4140 4139 4138 4137 4136 4135 4134 4133 4132 4131 4130 4129 4128 4127 4126 4125 4124 4123 4122 4121 4120 4119 4118 4117 4116 4115 4114 4113 4112 4111 4110 4109 4108 4107 4106 4105 4104 4103 4102 4101 4100 4099 4098 4097 4096 4095 4094 4093 4092 4091 4090 4089 4088 4087 4086 4085 4084 4083 4082 4081 4080 4079 4078 4077 4076 4075 4074 4073 4072 4071 4070 4069 4068 4067 4066 4065 4064 4063 4062 4061 4060 4059 4058 4057 4056 4055 4054 4053 4052 4051 4050 4049 4048 4047 4046 4045 4044 4043 4042 4041 4040 4039 4038 4037 4036 4035 4034 4033 4032 4031 4030 4029 4028 4027 4026 4025 4024 4023 4022 4021 4020 4019 4018 4017 4016 4015 4014 4013 4012 4011 4010 4009 4008 4007 4006 4005 4004 4003 4002 4001 4000 3999 3998 3997 3996 3995 3994 3993 3992 3991 3990 3989 3988 3987 3986 3985 3984 3983 3982 3981 3980 3979 3978 3977 3976 3975 3974 3973 3972 3971 3970 3969 3968 3967 3966 3965 3964 3963 3962 3961 3960 3959 3958 3957 3956 3955 3954 3953 3952 3951 3950 3949 3948 3947 3946 3945 3944 3943 3942 3941 3940 3939 3938 3937 3936 3935 3934 3933 3932 3931 3930 3929 3928 3927 3926 3925 3924 3923 3922 3921 3920 3919 3918 3917 3916 3915 3914 3913 3912 3911 3910 3909 3908 3907 3906 3905 3904 3903 3902 3901 3900 3899 3898 3897 3896 3895 3894 3893 3892 3891 3890 3889 3888 3887 3886 3885 3884 3883 3882 3881 3880 3879 3878 3877 3876 3875 3874 3873 3872 3871 3870 3869 3868 3867 3866 3865 3864 3863 3862 3861 3860 3859 3858 3857 3856 3855 3854 3853 3852 3851 3850 3849 3848 3847 3846 3845 3844 3843 3842 3841 3840 3839 3838 3837 3836 3835 3834 3833 3832 3831 3830 3829 3828 3827 3826 3825 3824 3823 3822 3821 3820 3819 3818 3817 3816 3815 3814 3813 3812 3811 3810 3809 3808 3807 3806 3805 3804 3803 3802 3801 3800 3799 3798 3797 3796 3795 3794 3793 3792 3791 3790 3789 3788 3787 3786 3785 3784 3783 3782 3781 3780 3779 3778 3777 3776 3775 3774 3773 3772 3771 3770 3769 3768 3767 3766 3765 3764 3763 3762 3761 3760 3759 3758 3757 3756 3755 3754 3753 3752 3751 3750 3749 3748 3747 3746 3745 3744 3743 3742 3741 3740 3739 3738 3737 3736 3735 3734 3733 3732 3731 3730 3729 3728 3727 3726 3725 3724 3723 3722 3721 3720 3719 3718 3717 3716 3715 3714 3713 3712 3711 3710 3709 3708 3707 3706 3705 3704 3703 3702 3701 3700 3699 3698 3697 3696 3695 3694 3693 3692 3691 3690 3689 3688 3687 3686 3685 3684 3683 3682 3681 3680 3679 3678 3677 3676 3675 3674 3673 3672 3671 3670 3669 3668 3667 3666 3665 3664 3663 3662 3661 3660 3659 3658 3657 3656 3655 3654 3653 3652 3651 3650 3649 3648 3647 3646 3645 3644 3643 3642 3641 3640 3639 3638 3637 3636 3635 3634 3633 3632 3631 3630 3629 3628 3627 3626 3625 3624 3623 3622 3621 3620 3619 3618 3617 3616 3615 3614 3613 3612 3611 3610 3609 3608 3607 3606 3605 3604 3603 3602 3601 3600 3599 3598 3597 3596 3595 3594 3593 3592 3591 3590 3589 3588 3587 3586 3585 3584 3583 3582 3581 3580 3579 3578 3577 3576 3575 3574 3573 3572 3571 3570 3569 3568 3567 3566 3565 3564 3563 3562 3561 3560 3559 3558 3557 3556 3555 3554 3553 3552 3551 3550 3549 3548 3547 3546 3545 3544 3543 3542 3541 3540 3539 3538 3537 3536 3535 3534 3533 3532 3531 3530 3529 3528 3527 3526 3525 3524 3523 3522 3521 3520 3519 3518 3517 3516 3515 3514 3513 3512 3511 3510 3509 3508 3507 3506 3505 3504 3503 3502 3501 3500 3499 3498 3497 3496 3495 3494 3493 3492 3491 3490 3489 3488 3487 3486 3485 3484 3483 3482 3481 3480 3479 3478 3477 3476 3475 3474 3473 3472 3471 3470 3469 3468 3467 3466 3465 3464 3463 3462 3461 3460 3459 3458 3457 3456 3455 3454 3453 3452 3451 3450 3449 3448 3447 3446 3445 3444 3443 3442 3441 3440 3439 3438 3437 3436 3435 3434 3433 3432 3431 3430 3429 3428 3427 3426 3425 3424 3423 3422 3421 3420 3419 3418 3417 3416 3415 3414 3413 3412 3411 3410 3409 3408 3407 3406 3405 3404 3403 3402 3401 3400 3399 3398 3397 3396 3395 3394 3393 3392 3391 3390 3389 3388 3387 3386 3385 3384 3383 3382 3381 3380 3379 3378 3377 3376 3375 3374 3373 3372 3371 3370 3369 3368 3367 3366 3365 3364 3363 3362 3361 3360 3359 3358 3357 3356 3355 3354 3353 3352 3351 3350 3349 3348 3347 3346 3345 3344 3343 3342 3341 3340 3339 3338 3337 3336 3335 3334 3333 3332 3331 3330 3329 3328 3327 3326 3325 3324 3323 3322 3321 3320 3319 3318 3317 3316 3315 3314 3313 3312 3311 3310 3309 3308 3307 3306 3305 3304 3303 3302 3301 3300 3299 3298 3297 3296 3295 3294 3293 3292 3291 3290 3289 3288 3287 3286 3285 3284 3283 3282 3281 3280 3279 3278 3277 3276 3275 3274 3273 3272 3271 3270 3269 3268 3267 3266 3265 3264 3263 3262 3261 3260 3259 3258 3257 3256 3255 3254 3253 3252 3251 3250 3249 3248 3247 3246 3245 3244 3243 3242 3241 3240 3239 3238 3237 3236 3235 3234 3233 3232 3231 3230 3229 3228 3227 3226 3225 3224 3223 3222 3221 3220 3219 3218 3217 3216 3215 3214 3213 3212 3211 3210 3209 3208 3207 3206 3205 3204 3203 3202 3201 3200 3199 3198 3197 3196 3195 3194 3193 3192 3191 3190 3189 3188 3187 3186 3185 3184 3183 3182 3181 3180 3179 3178 3177 3176 3175 3174 3173 3172 3171 3170 3169 3168 3167 3166 3165 3164 3163 3162 3161 3160 3159 3158 3157 3156 3155 3154 3153 3152 3151 3150 3149 3148 3147 3146 3145 3144 3143 3142 3141 3140 3139 3138 3137 3136 3135 3134 3133 3132 3131 3130 3129 3128 3127 3126 3125 3124 3123 3122 3121 3120 3119 3118 3117 3116 3115 3114 3113 3112 3111 3110 3109 3108 3107 3106 3105 3104 3103 3102 3101 3100 3099 3098 3097 3096 3095 3094 3093 3092 3091 3090 3089 3088 3087 3086 3085 3084 3083 3082 3081 3080 3079 3078 3077 3076 3075 3074 3073 3072 3071 3070 3069 3068 3067 3066 3065 3064 3063 3062 3061 3060 3059 3058 3057 3056 3055 3054 3053 3052 3051 3050 3049 3048 3047 3046 3045 3044 3043 3042 3041 3040 3039 3038 3037 3036 3035 3034 3033 3032 3031 3030 3029 3028 3027 3026 3025 3024 3023 3022 3021 3020 3019 3018 3017 3016 3015 3014 3013 3012 3011 3010 3009 3008 3007 3006 3005 3004 3003 3002 3001 3000 2999 2998 2997 2996 2995 2994 2993 2992 2991 2990 2989 2988 2987 2986 2985 2984 2983 2982 2981 2980 2979 2978 2977 2976 2975 2974 2973 2972 2971 2970 2969 2968 2967 2966 2965 2964 2963 2962 2961 2960 2959 2958 2957 2956 2955 2954 2953 2952 2951 2950 2949 2948 2947 2946 2945 2944 2943 2942 2941 2940 2939 2938 2937 2936 2935 2934 2933 2932 2931 2930 2929 2928 2927 2926 2925 2924 2923 2922 2921 2920 2919 2918 2917 2916 2915 2914 2913 2912 2911 2910 2909 2908 2907 2906 2905 2904 2903 2902 2901 2900 2899 2898 2897 2896 2895 2894 2893 2892 2891 2890 2889 2888 2887 2886 2885 2884 2883 2882 2881 2880 2879 2878 2877 2876 2875 2874 2873 2872 2871 2870 2869 2868 2867 2866 2865 2864 2863 2862 2861 2860 2859 2858 2857 2856 2855 2854 2853 2852 2851 2850 2849 2848 2847 2846 2845 2844 2843 2842 2841 2840 2839 2838 2837 2836 2835 2834 2833 2832 2831 2830 2829 2828 2827 2826 2825 2824 2823 2822 2821 2820 2819 2818 2817 2816 2815 2814 2813 2812 2811 2810 2809 2808 2807 2806 2805 2804 2803 2802 2801 2800 2799 2798 2797 2796 2795 2794 2793 2792 2791 2790 2789 2788 2787 2786 2785 2784 2783 2782 2781 2780 2779 2778 2777 2776 2775 2774 2773 2772 2771 2770 2769 2768 2767 2766 2765 2764 2763 2762 2761 2760 2759 2758 2757 2756 2755 2754 2753 2752 2751 2750 2749 2748 2747 2746 2745 2744 2743 2742 2741 2740 2739 2738 2737 2736 2735 2734 2733 2732 2731 2730 2729 2728 2727 2726 2725 2724 2723 2722 2721 2720 2719 2718 2717 2716 2715 2714 2713 2712 2711 2710 2709 2708 2707 2706 2705 2704 2703 2702 2701 2700 2699 2698 2697 2696 2695 2694 2693 2692 2691 2690 2689 2688 2687 2686 2685 2684 2683 2682 2681 2680 2679 2678 2677 2676 2675 2674 2673 2672 2671 2670 2669 2668 2667 2666 2665 2664 2663 2662 2661 2660 2659 2658 2657 2656 2655 2654 2653 2652 2651 2650 2649 2648 2647 2646 2645 2644 2643 2642 2641 2640 2639 2638 2637 2636 2635 2634 2633 2632 2631 2630 2629 2628 2627 2626 2625 2624 2623 2622 2621 2620 2619 2618 2617 2616 2615 2614 2613 2612 2611 2610 2609 2608 2607 2606 2605 2604 2603 2602 2601 2600 2599 2598 2597 2596 2595 2594 2593 2592 2591 2590 2589 2588 2587 2586 2585 2584 2583 2582 2581 2580 2579 2578 2577 2576 2575 2574 2573 2572 2571 2570 2569 2568 2567 2566 2565 2564 2563 2562 2561 2560 2559 2558 2557 2556 2555 2554 2553 2552 2551 2550 2549 2548 2547 2546 2545 2544 2543 2542 2541 2540 2539 2538 2537 2536 2535 2534 2533 2532 2531 2530 2529 2528 2527 2526 2525 2524 2523 2522 2521 2520 2519 2518 2517 2516 2515 2514 2513 2512 2511 2510 2509 2508 2507 2506 2505 2504 2503 2502 2501 2500 2499 2498 2497 2496 2495 2494 2493 2492 2491 2490 2489 2488 2487 2486 2485 2484 2483 2482 2481 2480 2479 2478 2477 2476 2475 2474 2473 2472 2471 2470 2469 2468 2467 2466 2465 2464 2463 2462 2461 2460 2459 2458 2457 2456 2455 2454 2453 2452 2451 2450 2449 2448 2447 2446 2445 2444 2443 2442 2441 2440 2439 2438 2437 2436 2435 2434 2433 2432 2431 2430 2429 2428 2427 2426 2425 2424 2423 2422 2421 2420 2419 2418 2417 2416 2415 2414 2413 2412 2411 2410 2409 2408 2407 2406 2405 2404 2403 2402 2401 2400 2399 2398 2397 2396 2395 2394 2393 2392 2391 2390 2389 2388 2387 2386 2385 2384 2383 2382 2381 2380 2379 2378 2377 2376 2375 2374 2373 2372 2371 2370 2369 2368 2367 2366 2365 2364 2363 2362 2361 2360 2359 2358 2357 2356 2355 2354 2353 2352 2351 2350 2349 2348 2347 2346 2345 2344 2343 2342 2341 2340 2339 2338 2337 2336 2335 2334 2333 2332 2331 2330 2329 2328 2327 2326 2325 2324 2323 2322 2321 2320 2319 2318 2317 2316 2315 2314 2313 2312 2311 2310 2309 2308 2307 2306 2305 2304 2303 2302 2301 2300 2299 2298 2297 2296 2295 2294 2293 2292 2291 2290 2289 2288 2287 2286 2285 2284 2283 2282 2281 2280 2279 2278 2277 2276 2275 2274 2273 2272 2271 2270 2269 2268 2267 2266 2265 2264 2263 2262 2261 2260 2259 2258 2257 2256 2255 2254 2253 2252 2251 2250 2249 2248 2247 2246 2245 2244 2243 2242 2241 2240 2239 2238 2237 2236 2235 2234 2233 2232 2231 2230 2229 2228 2227 2226 2225 2224 2223 2222 2221 2220 2219 2218 2217 2216 2215 2214 2213 2212 2211 2210 2209 2208 2207 2206 2205 2204 2203 2202 2201 2200 2199 2198 2197 2196 2195 2194 2193 2192 2191 2190 2189 2188 2187 2186 2185 2184 2183 2182 2181 2180 2179 2178 2177 2176 2175 2174 2173 2172 2171 2170 2169 2168 2167 2166 2165 2164 2163 2162 2161 2160 2159 2158 2157 2156 2155 2154 2153 2152 2151 2150 2149 2148 2147 2146 2145 2144 2143 2142 2141 2140 2139 2138 2137 2136 2135 2134 2133 2132 2131 2130 2129 2128 2127 2126 2125 2124 2123 2122 2121 2120 2119 2118 2117 2116 2115 2114 2113 2112 2111 2110 2109 2108 2107 2106 2105 2104 2103 2102 2101 2100 2099 2098 2097 2096 2095 2094 2093 2092 2091 2090 2089 2088 2087 2086 2085 2084 2083 2082 2081 2080 2079 2078 2077 2076 2075 2074 2073 2072 2071 2070 2069 2068 2067 2066 2065 2064 2063 2062 2061 2060 2059 2058 2057 2056 2055 2054 2053 2052 2051 2050 2049 2048 2047 2046 2045 2044 2043 2042 2041 2040 2039 2038 2037 2036 2035 2034 2033 2032 2031 2030 2029 2028 2027 2026 2025 2024 2023 2022 2021 2020 2019 2018 2017 2016 2015 2014 2013 2012 2011 2010 2009 2008 2007 2006 2005 2004 2003 2002 2001 2000 1999 1998 1997 1996 1995 1994 1993 1992 1991 1990 1989 1988 1987 1986 1985 1984 1983 1982 1981 1980 1979 1978 1977 1976 1975 1974 1973 1972 1971 1970 1969 1968 1967 1966 1965 1964 1963 1962 1961 1960 1959 1958 1957 1956 1955 1954 1953 1952 1951 1950 1949 1948 1947 1946 1945 1944 1943 1942 1941 1940 1939 1938 1937 1936 1935 1934 1933 1932 1931 1930 1929 1928 1927 1926 1925 1924 1923 1922 1921 1920 1919 1918 1917 1916 1915 1914 1913 1912 1911 1910 1909 1908 1907 1906 1905 1904 1903 1902 1901 1900 1899 1898 1897 1896 1895 1894 1893 1892 1891 1890 1889 1888 1887 1886 1885 1884 1883 1882 1881 1880 1879 1878 1877 1876 1875 1874 1873 1872 1871 1870 1869 1868 1867 1866 1865 1864 1863 1862 1861 1860 1859 1858 1857 1856 1855 1854 1853 1852 1851 1850 1849 1848 1847 1846 1845 1844 1843 1842 1841 1840 1839 1838 1837 1836 1835 1834 1833 1832 1831 1830 1829 1828 1827 1826 1825 1824 1823 1822 1821 1820 1819 1818 1817 1816 1815 1814 1813 1812 1811 1810 1809 1808 1807 1806 1805 1804 1803 1802 1801 1800 1799 1798 1797 1796 1795 1794 1793 1792 1791 1790 1789 1788 1787 1786 1785 1784 1783 1782 1781 1780 1779 1778 1777 1776 1775 1774 1773 1772 1771 1770 1769 1768 1767 1766 1765 1764 1763 1762 1761 1760 1759 1758 1757 1756 1755 1754 1753 1752 1751 1750 1749 1748 1747 1746 1745 1744 1743 1742 1741 1740 1739 1738 1737 1736 1735 1734 1733 1732 1731 1730 1729 1728 1727 1726 1725 1724 1723 1722 1721 1720 1719 1718 1717 1716 1715 1714 1713 1712 1711 1710 1709 1708 1707 1706 1705 1704 1703 1702 1701 1700 1699 1698 1697 1696 1695 1694 1693 1692 1691 1690 1689 1688 1687 1686 1685 1684 1683 1682 1681 1680 1679 1678 1677 1676 1675 1674 1673 1672 1671 1670 1669 1668 1667 1666 1665 1664 1663 1662 1661 1660 1659 1658 1657 1656 1655 1654 1653 1652 1651 1650 1649 1648 1647 1646 1645 1644 1643 1642 1641 1640 1639 1638 1637 1636 1635 1634 1633 1632 1631 1630 1629 1628 1627 1626 1625 1624 1623 1622 1621 1620 1619 1618 1617 1616 1615 1614 1613 1612 1611 1610 1609 1608 1607 1606 1605 1604 1603 1602 1601 1600 1599 1598 1597 1596 1595 1594 1593 1592 1591 1590 1589 1588 1587 1586 1585 1584 1583 1582 1581 1580 1579 1578 1577 1576 1575 1574 1573 1572 1571 1570 1569 1568 1567 1566 1565 1564 1563 1562 1561 1560 1559 1558 1557 1556 1555 1554 1553 1552 1551 1550 1549 1548 1547 1546 1545 1544 1543 1542 1541 1540 1539 1538 1537 1536 1535 1534 1533 1532 1531 1530 1529 1528 1527 1526 1525 1524 1523 1522 1521 1520 1519 1518 1517 1516 1515 1514 1513 1512 1511 1510 1509 1508 1507 1506 1505 1504 1503 1502 1501 1500 1499 1498 1497 1496 1495 1494 1493 1492 1491 1490 1489 1488 1487 1486 1485 1484 1483 1482 1481 1480 1479 1478 1477 1476 1475 1474 1473 1472 1471 1470 1469 1468 1467 1466 1465 1464 1463 1462 1461 1460 1459 1458 1457 1456 1455 1454 1453 1452 1451 1450 1449 1448 1447 1446 1445 1444 1443 1442 1441 1440 1439 1438 1437 1436 1435 1434 1433 1432 1431 1430 1429 1428 1427 1426 1425 1424 1423 1422 1421 1420 1419 1418 1417 1416 1415 1414 1413 1412 1411 1410 1409 1408 1407 1406 1405 1404 1403 1402 1401 1400 1399 1398 1397 1396 1395 1394 1393 1392 1391 1390 1389 1388 1387 1386 1385 1384 1383 1382 1381 1380 1379 1378 1377 1376 1375 1374 1373 1372 1371 1370 1369 1368 1367 1366 1365 1364 1363 1362 1361 1360 1359 1358 1357 1356 1355 1354 1353 1352 1351 1350 1349 1348 1347 1346 1345 1344 1343 1342 1341 1340 1339 1338 1337 1336 1335 1334 1333 1332 1331 1330 1329 1328 1327 1326 1325 1324 1323 1322 1321 1320 1319 1318 1317 1316 1315 1314 1313 1312 1311 1310 1309 1308 1307 1306 1305 1304 1303 1302 1301 1300 1299 1298 1297 1296 1295 1294 1293 1292 1291 1290 1289 1288 1287 1286 1285 1284 1283 1282 1281 1280 1279 1278 1277 1276 1275 1274 1273 1272 1271 1270 1269 1268 1267 1266 1265 1264 1263 1262 1261 1260 1259 1258 1257 1256 1255 1254 1253 1252 1251 1250 1249 1248 1247 1246 1245 1244 1243 1242 1241 1240 1239 1238 1237 1236 1235 1234 1233 1232 1231 1230 1229 1228 1227 1226 1225 1224 1223 1222 1221 1220 1219 1218 1217 1216 1215 1214 1213 1212 1211 1210 1209 1208 1207 1206 1205 1204 1203 1202 1201 1200 1199 1198 1197 1196 1195 1194 1193 1192 1191 1190 1189 1188 1187 1186 1185 1184 1183 1182 1181 1180 1179 1178 1177 1176 1175 1174 1173 1172 1171 1170 1169 1168 1167 1166 1165 1164 1163 1162 1161 1160 1159 1158 1157 1156 1155 1154 1153 1152 1151 1150 1149 1148 1147 1146 1145 1144 1143 1142 1141 1140 1139 1138 1137 1136 1135 1134 1133 1132 1131 1130 1129 1128 1127 1126 1125 1124 1123 1122 1121 1120 1119 1118 1117 1116 1115 1114 1113 1112 1111 1110 1109 1108 1107 1106 1105 1104 1103 1102 1101 1100 1099 1098 1097 1096 1095 1094 1093 1092 1091 1090 1089 1088 1087 1086 1085 1084 1083 1082 1081 1080 1079 1078 1077 1076 1075 1074 1073 1072 1071 1070 1069 1068 1067 1066 1065 1064 1063 1062 1061 1060 1059 1058 1057 1056 1055 1054 1053 1052 1051 1050 1049 1048 1047 1046 1045 1044 1043 1042 1041 1040 1039 1038 1037 1036 1035 1034 1033 1032 1031 1030 1029 1028 1027 1026 1025 1024 1023 1022 1021 1020 1019 1018 1017 1016 1015 1014 1013 1012 1011 1010 1009 1008 1007 1006 1005 1004 1003 1002 1001 1000 999 998 997 996 995 994 993 992 991 990 989 988 987 986 985 984 983 982 981 980 979 978 977 976 975 974 973 972 971 970 969 968 967 966 965 964 963 962 961 960 959 958 957 956 955 954 953 952 951 950 949 948 947 946 945 944 943 942 941 940 939 938 937 936 935 934 933 932 931 930 929 928 927 926 925 924 923 922 921 920 919 918 917 916 915 914 913 912 911 910 909 908 907 906 905 904 903 902 901 900 899 898 897 896 895 894 893 892 891 890 889 888 887 886 885 884 883 882 881 880 879 878 877 876 875 874 873 872 871 870 869 868 867 866 865 864 863 862 861 860 859 858 857 856 855 854 853 852 851 850 849 848 847 846 845 844 843 842 841 840 839 838 837 836 835 834 833 832 831 830 829 828 827 826 825 824 823 822 821 820 819 818 817 816 815 814 813 812 811 810 809 808 807 806 805 804 803 802 801 800 799 798 797 796 795 794 793 792 791 790 789 788 787 786 785 784 783 782 781 780 779 778 777 776 775 774 773 772 771 770 769 768 767 766 765 764 763 762 761 760 759 758 757 756 755 754 753 752 751 750 749 748 747 746 745 744 743 742 741 740 739 738 737 736 735 734 733 732 731 730 729 728 727 726 725 724 723 722 721 720 719 718 717 716 715 714 713 712 711 710 709 708 707 706 705 704 703 702 701 700 699 698 697 696 695 694 693 692 691 690 689 688 687 686 685 684 683 682 681 680 679 678 677 676 675 674 673 672 671 670 669 668 667 666 665 664 663 662 661 660 659 658 657 656 655 654 653 652 651 650 649 648 647 646 645 644 643 642 641 640 639 638 637 636 635 634 633 632 631 630 629 628 627 626 625 624 623 622 621 620 619 618 617 616 615 614 613 612 611 610 609 608 607 606 605 604 603 602 601 600 599 598 597 596 595 594 593 592 591 590 589 588 587 586 585 584 583 582 581 580 579 578 577 576 575 574 573 572 571 570 569 568 567 566 565 564 563 562 561 560 559 558 557 556 555 554 553 552 551 550 549 548 547 546 545 544 543 542 541 540 539 538 537 536 535 534 533 532 531 530 529 528 527 526 525 524 523 522 521 520 519 518 517 516 515 514 513 512 511 510 509 508 507 506 505 504 503 502 501 500 499 498 497 496 495 494 493 492 491 490 489 488 487 486 485 484 483 482 481 480 479 478 477 476 475 474 473 472 471 470 469 468 467 466 465 464 463 462 461 460 459 458 457 456 455 454 453 452 451 450 449 448 447 446 445 444 443 442 441 440 439 438 437 436 435 434 433 432 431 430 429 428 427 426 425 424 423 422 421 420 419 418 417 416 415 414 413 412 411 410 409 408 407 406 405 404 403 402 401 400 399 398 397 396 395 394 393 392 391 390 389 388 387 386 385 384 383 382 381 380 379 378 377 376 375 374 373 372 371 370 369 368 367 366 365 364 363 362 361 360 359 358 357 356 355 354 353 352 351 350 349 348 347 346 345 344 343 342 341 340 339 338 337 336 335 334 333 332 331 330 329 328 327 326 325 324 323 322 321 320 319 318 317 316 315 314 313 312 311 310 309 308 307 306 305 304 303 302 301 300 299 298 297 296 295 294 293 292 291 290 289 288 287 286 285 284 283 282 281 280 279 278 277 276 275 274 273 272 271 270 269 268 267 266 265 264 263 262 261 260 259 258 257 256 255 254 253 252 251 250 249 248 247 246 245 244 243 242 241 240 239 238 237 236 235 234 233 232 231 230 229 228 227 226 225 224 223 222 221 220 219 218 217 216 215 214 213 212 211 210 209 208 207 206 205 204 203 202 201 200 199 198 197 196 195 194 193 192 191 190 189 188 187 186 185 184 183 182 181 180 179 178 177 176 175 174 173 172 171 170 169 168 167 166 165 164 163 162 161 160 159 158 157 156 155 154 153 152 151 150 149 148 147 146 145 144 143 142 141 140 139 138 137 136 135 134 133 132 131 130 129 128 127 126 125 124 123 122 121 120 119 118 117 116 115 114 113 112 111 110 109 108 107 106 105 104 103 102 101 100 99 98 97 96 95 94 93 92 91 90 89 88 87 86 85 84 83 82 81 80 79 78 77 76 75 74 73 72 71 70 69 68 67 66 65 64 63 62 61 60 59 58 57 56 55 54 53 52 51 50 49 48 47 46 45 44 43 42 41 40 39 38 37 36 35 34 33 32 31 30 29 28 27 26 25 24 23 22 21 20 19 18 17 16 15 14 13 12 11 10 9 8 7 6 5 4 3 2 1 0',
    NULL,
    TRUE,
    10
),
(
    (SELECT id FROM problems WHERE slug = 'skyline-banner-area'),
    '6
2 1 5 6 2 3',
    '10',
    'Bars of height 5 and 6 form a 5 x 2 = 10 rectangle.',
    FALSE,
    1
),
(
    (SELECT id FROM problems WHERE slug = 'skyline-banner-area'),
    '4
3 3 3 3',
    '12',
    'All 4 bars together give 3 x 4 = 12.',
    FALSE,
    2
),
(
    (SELECT id FROM problems WHERE slug = 'skyline-banner-area'),
    '1
7',
    '7',
    NULL,
    TRUE,
    3
),
(
    (SELECT id FROM problems WHERE slug = 'skyline-banner-area'),
    '3
0 0 0',
    '0',
    NULL,
    TRUE,
    4
),
(
    (SELECT id FROM problems WHERE slug = 'skyline-banner-area'),
    '5
1 2 3 4 5',
    '9',
    NULL,
    TRUE,
    5
),
(
    (SELECT id FROM problems WHERE slug = 'skyline-banner-area'),
    '5
5 4 3 2 1',
    '9',
    NULL,
    TRUE,
    6
),
(
    (SELECT id FROM problems WHERE slug = 'skyline-banner-area'),
    '6
6 2 5 4 5 1',
    '12',
    NULL,
    TRUE,
    7
),
(
    (SELECT id FROM problems WHERE slug = 'skyline-banner-area'),
    '4
100000 100000 0 100000',
    '200000',
    NULL,
    TRUE,
    8
),
(
    (SELECT id FROM problems WHERE slug = 'skyline-banner-area'),
    '120
52 19 86 83 99 18 87 37 48 22 40 82 80 4 29 7 81 13 18 86 28 52 76 80 21 21 37 91 38 25 78 91 57 41 62 15 59 9 90 26 25 91 76 65 71 95 1 42 87 78 42 59 93 70 63 36 13 72 32 5 21 27 87 86 26 83 53 44 100 63 29 33 53 44 40 31 19 94 60 36 14 7 41 96 52 74 3 65 57 34 76 36 11 22 73 63 99 3 82 89 51 52 69 58 17 20 35 42 90 7 80 39 69 27 61 10 64 13 49 75',
    '390',
    NULL,
    TRUE,
    9
),
(
    (SELECT id FROM problems WHERE slug = 'skyline-banner-area'),
    '4000
100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99 100 99',
    '396000',
    NULL,
    TRUE,
    10
),
(
    (SELECT id FROM problems WHERE slug = 'summit-index'),
    '5
1 4 9 6 2',
    '2',
    '9 at index 2 is strictly greater than its neighbors.',
    FALSE,
    1
),
(
    (SELECT id FROM problems WHERE slug = 'summit-index'),
    '3
0 10 5',
    '1',
    '10 at index 1 is the summit.',
    FALSE,
    2
),
(
    (SELECT id FROM problems WHERE slug = 'summit-index'),
    '4
-5 -1 3 0',
    '2',
    NULL,
    TRUE,
    3
),
(
    (SELECT id FROM problems WHERE slug = 'summit-index'),
    '4
1 9 5 2',
    '1',
    NULL,
    TRUE,
    4
),
(
    (SELECT id FROM problems WHERE slug = 'summit-index'),
    '6
1 2 3 4 10 1',
    '4',
    NULL,
    TRUE,
    5
),
(
    (SELECT id FROM problems WHERE slug = 'summit-index'),
    '6
1 10 8 6 4 2',
    '1',
    NULL,
    TRUE,
    6
),
(
    (SELECT id FROM problems WHERE slug = 'summit-index'),
    '25
0 2 4 6 8 10 12 14 16 18 20 22 24 22 20 18 16 14 12 10 8 6 4 2 0',
    '12',
    NULL,
    TRUE,
    7
),
(
    (SELECT id FROM problems WHERE slug = 'summit-index'),
    '100
0 2 4 6 8 10 12 14 16 18 20 22 24 26 28 30 32 34 36 38 40 42 44 46 48 50 52 54 56 58 60 62 64 66 68 70 72 74 76 78 80 82 84 86 88 90 92 94 96 98 100 102 104 106 108 110 112 114 116 118 120 122 124 126 128 130 132 134 136 138 140 142 144 146 144 142 140 138 136 134 132 130 128 126 124 122 120 118 116 114 112 110 108 106 104 102 100 98 96 94',
    '73',
    NULL,
    TRUE,
    8
),
(
    (SELECT id FROM problems WHERE slug = 'summit-index'),
    '500
0 2 0 -2 -4 -6 -8 -10 -12 -14 -16 -18 -20 -22 -24 -26 -28 -30 -32 -34 -36 -38 -40 -42 -44 -46 -48 -50 -52 -54 -56 -58 -60 -62 -64 -66 -68 -70 -72 -74 -76 -78 -80 -82 -84 -86 -88 -90 -92 -94 -96 -98 -100 -102 -104 -106 -108 -110 -112 -114 -116 -118 -120 -122 -124 -126 -128 -130 -132 -134 -136 -138 -140 -142 -144 -146 -148 -150 -152 -154 -156 -158 -160 -162 -164 -166 -168 -170 -172 -174 -176 -178 -180 -182 -184 -186 -188 -190 -192 -194 -196 -198 -200 -202 -204 -206 -208 -210 -212 -214 -216 -218 -220 -222 -224 -226 -228 -230 -232 -234 -236 -238 -240 -242 -244 -246 -248 -250 -252 -254 -256 -258 -260 -262 -264 -266 -268 -270 -272 -274 -276 -278 -280 -282 -284 -286 -288 -290 -292 -294 -296 -298 -300 -302 -304 -306 -308 -310 -312 -314 -316 -318 -320 -322 -324 -326 -328 -330 -332 -334 -336 -338 -340 -342 -344 -346 -348 -350 -352 -354 -356 -358 -360 -362 -364 -366 -368 -370 -372 -374 -376 -378 -380 -382 -384 -386 -388 -390 -392 -394 -396 -398 -400 -402 -404 -406 -408 -410 -412 -414 -416 -418 -420 -422 -424 -426 -428 -430 -432 -434 -436 -438 -440 -442 -444 -446 -448 -450 -452 -454 -456 -458 -460 -462 -464 -466 -468 -470 -472 -474 -476 -478 -480 -482 -484 -486 -488 -490 -492 -494 -496 -498 -500 -502 -504 -506 -508 -510 -512 -514 -516 -518 -520 -522 -524 -526 -528 -530 -532 -534 -536 -538 -540 -542 -544 -546 -548 -550 -552 -554 -556 -558 -560 -562 -564 -566 -568 -570 -572 -574 -576 -578 -580 -582 -584 -586 -588 -590 -592 -594 -596 -598 -600 -602 -604 -606 -608 -610 -612 -614 -616 -618 -620 -622 -624 -626 -628 -630 -632 -634 -636 -638 -640 -642 -644 -646 -648 -650 -652 -654 -656 -658 -660 -662 -664 -666 -668 -670 -672 -674 -676 -678 -680 -682 -684 -686 -688 -690 -692 -694 -696 -698 -700 -702 -704 -706 -708 -710 -712 -714 -716 -718 -720 -722 -724 -726 -728 -730 -732 -734 -736 -738 -740 -742 -744 -746 -748 -750 -752 -754 -756 -758 -760 -762 -764 -766 -768 -770 -772 -774 -776 -778 -780 -782 -784 -786 -788 -790 -792 -794 -796 -798 -800 -802 -804 -806 -808 -810 -812 -814 -816 -818 -820 -822 -824 -826 -828 -830 -832 -834 -836 -838 -840 -842 -844 -846 -848 -850 -852 -854 -856 -858 -860 -862 -864 -866 -868 -870 -872 -874 -876 -878 -880 -882 -884 -886 -888 -890 -892 -894 -896 -898 -900 -902 -904 -906 -908 -910 -912 -914 -916 -918 -920 -922 -924 -926 -928 -930 -932 -934 -936 -938 -940 -942 -944 -946 -948 -950 -952 -954 -956 -958 -960 -962 -964 -966 -968 -970 -972 -974 -976 -978 -980 -982 -984 -986 -988 -990 -992 -994',
    '1',
    NULL,
    TRUE,
    9
),
(
    (SELECT id FROM problems WHERE slug = 'summit-index'),
    '5000
0 2 4 6 8 10 12 14 16 18 20 22 24 26 28 30 32 34 36 38 40 42 44 46 48 50 52 54 56 58 60 62 64 66 68 70 72 74 76 78 80 82 84 86 88 90 92 94 96 98 100 102 104 106 108 110 112 114 116 118 120 122 124 126 128 130 132 134 136 138 140 142 144 146 148 150 152 154 156 158 160 162 164 166 168 170 172 174 176 178 180 182 184 186 188 190 192 194 196 198 200 202 204 206 208 210 212 214 216 218 220 222 224 226 228 230 232 234 236 238 240 242 244 246 248 250 252 254 256 258 260 262 264 266 268 270 272 274 276 278 280 282 284 286 288 290 292 294 296 298 300 302 304 306 308 310 312 314 316 318 320 322 324 326 328 330 332 334 336 338 340 342 344 346 348 350 352 354 356 358 360 362 364 366 368 370 372 374 376 378 380 382 384 386 388 390 392 394 396 398 400 402 404 406 408 410 412 414 416 418 420 422 424 426 428 430 432 434 436 438 440 442 444 446 448 450 452 454 456 458 460 462 464 466 468 470 472 474 476 478 480 482 484 486 488 490 492 494 496 498 500 502 504 506 508 510 512 514 516 518 520 522 524 526 528 530 532 534 536 538 540 542 544 546 548 550 552 554 556 558 560 562 564 566 568 570 572 574 576 578 580 582 584 586 588 590 592 594 596 598 600 602 604 606 608 610 612 614 616 618 620 622 624 626 628 630 632 634 636 638 640 642 644 646 648 650 652 654 656 658 660 662 664 666 668 670 672 674 676 678 680 682 684 686 688 690 692 694 696 698 700 702 704 706 708 710 712 714 716 718 720 722 724 726 728 730 732 734 736 738 740 742 744 746 748 750 752 754 756 758 760 762 764 766 768 770 772 774 776 778 780 782 784 786 788 790 792 794 796 798 800 802 804 806 808 810 812 814 816 818 820 822 824 826 828 830 832 834 836 838 840 842 844 846 848 850 852 854 856 858 860 862 864 866 868 870 872 874 876 878 880 882 884 886 888 890 892 894 896 898 900 902 904 906 908 910 912 914 916 918 920 922 924 926 928 930 932 934 936 938 940 942 944 946 948 950 952 954 956 958 960 962 964 966 968 970 972 974 976 978 980 982 984 986 988 990 992 994 996 998 1000 1002 1004 1006 1008 1010 1012 1014 1016 1018 1020 1022 1024 1026 1028 1030 1032 1034 1036 1038 1040 1042 1044 1046 1048 1050 1052 1054 1056 1058 1060 1062 1064 1066 1068 1070 1072 1074 1076 1078 1080 1082 1084 1086 1088 1090 1092 1094 1096 1098 1100 1102 1104 1106 1108 1110 1112 1114 1116 1118 1120 1122 1124 1126 1128 1130 1132 1134 1136 1138 1140 1142 1144 1146 1148 1150 1152 1154 1156 1158 1160 1162 1164 1166 1168 1170 1172 1174 1176 1178 1180 1182 1184 1186 1188 1190 1192 1194 1196 1198 1200 1202 1204 1206 1208 1210 1212 1214 1216 1218 1220 1222 1224 1226 1228 1230 1232 1234 1236 1238 1240 1242 1244 1246 1248 1250 1252 1254 1256 1258 1260 1262 1264 1266 1268 1270 1272 1274 1276 1278 1280 1282 1284 1286 1288 1290 1292 1294 1296 1298 1300 1302 1304 1306 1308 1310 1312 1314 1316 1318 1320 1322 1324 1326 1328 1330 1332 1334 1336 1338 1340 1342 1344 1346 1348 1350 1352 1354 1356 1358 1360 1362 1364 1366 1368 1370 1372 1374 1376 1378 1380 1382 1384 1386 1388 1390 1392 1394 1396 1398 1400 1402 1404 1406 1408 1410 1412 1414 1416 1418 1420 1422 1424 1426 1428 1430 1432 1434 1436 1438 1440 1442 1444 1446 1448 1450 1452 1454 1456 1458 1460 1462 1464 1466 1468 1470 1472 1474 1476 1478 1480 1482 1484 1486 1488 1490 1492 1494 1496 1498 1500 1502 1504 1506 1508 1510 1512 1514 1516 1518 1520 1522 1524 1526 1528 1530 1532 1534 1536 1538 1540 1542 1544 1546 1548 1550 1552 1554 1556 1558 1560 1562 1564 1566 1568 1570 1572 1574 1576 1578 1580 1582 1584 1586 1588 1590 1592 1594 1596 1598 1600 1602 1604 1606 1608 1610 1612 1614 1616 1618 1620 1622 1624 1626 1628 1630 1632 1634 1636 1638 1640 1642 1644 1646 1648 1650 1652 1654 1656 1658 1660 1662 1664 1666 1668 1670 1672 1674 1676 1678 1680 1682 1684 1686 1688 1690 1692 1694 1696 1698 1700 1702 1704 1706 1708 1710 1712 1714 1716 1718 1720 1722 1724 1726 1728 1730 1732 1734 1736 1738 1740 1742 1744 1746 1748 1750 1752 1754 1756 1758 1760 1762 1764 1766 1768 1770 1772 1774 1776 1778 1780 1782 1784 1786 1788 1790 1792 1794 1796 1798 1800 1802 1804 1806 1808 1810 1812 1814 1816 1818 1820 1822 1824 1826 1828 1830 1832 1834 1836 1838 1840 1842 1844 1846 1848 1850 1852 1854 1856 1858 1860 1862 1864 1866 1868 1870 1872 1874 1876 1878 1880 1882 1884 1886 1888 1890 1892 1894 1896 1898 1900 1902 1904 1906 1908 1910 1912 1914 1916 1918 1920 1922 1924 1926 1928 1930 1932 1934 1936 1938 1940 1942 1944 1946 1948 1950 1952 1954 1956 1958 1960 1962 1964 1966 1968 1970 1972 1974 1976 1978 1980 1982 1984 1986 1988 1990 1992 1994 1996 1998 2000 2002 2004 2006 2008 2010 2012 2014 2016 2018 2020 2022 2024 2026 2028 2030 2032 2034 2036 2038 2040 2042 2044 2046 2048 2050 2052 2054 2056 2058 2060 2062 2064 2066 2068 2070 2072 2074 2076 2078 2080 2082 2084 2086 2088 2090 2092 2094 2096 2098 2100 2102 2104 2106 2108 2110 2112 2114 2116 2118 2120 2122 2124 2126 2128 2130 2132 2134 2136 2138 2140 2142 2144 2146 2148 2150 2152 2154 2156 2158 2160 2162 2164 2166 2168 2170 2172 2174 2176 2178 2180 2182 2184 2186 2188 2190 2192 2194 2196 2198 2200 2202 2204 2206 2208 2210 2212 2214 2216 2218 2220 2222 2224 2226 2228 2230 2232 2234 2236 2238 2240 2242 2244 2246 2248 2250 2252 2254 2256 2258 2260 2262 2264 2266 2268 2270 2272 2274 2276 2278 2280 2282 2284 2286 2288 2290 2292 2294 2296 2298 2300 2302 2304 2306 2308 2310 2312 2314 2316 2318 2320 2322 2324 2326 2328 2330 2332 2334 2336 2338 2340 2342 2344 2346 2348 2350 2352 2354 2356 2358 2360 2362 2364 2366 2368 2370 2372 2374 2376 2378 2380 2382 2384 2386 2388 2390 2392 2394 2396 2398 2400 2402 2404 2406 2408 2410 2412 2414 2416 2418 2420 2422 2424 2426 2428 2430 2432 2434 2436 2438 2440 2442 2444 2446 2448 2450 2452 2454 2456 2458 2460 2462 2464 2466 2468 2470 2472 2474 2476 2478 2480 2482 2484 2486 2488 2490 2492 2494 2496 2498 2500 2502 2504 2506 2508 2510 2512 2514 2516 2518 2520 2522 2524 2526 2528 2530 2532 2534 2536 2538 2540 2542 2544 2546 2548 2550 2552 2554 2556 2558 2560 2562 2564 2566 2568 2570 2572 2574 2576 2578 2580 2582 2584 2586 2588 2590 2592 2594 2596 2598 2600 2602 2604 2606 2608 2610 2612 2614 2616 2618 2620 2622 2624 2626 2628 2630 2632 2634 2636 2638 2640 2642 2644 2646 2648 2650 2652 2654 2656 2658 2660 2662 2664 2666 2668 2670 2672 2674 2676 2678 2680 2682 2684 2686 2688 2690 2692 2694 2696 2698 2700 2702 2704 2706 2708 2710 2712 2714 2716 2718 2720 2722 2724 2726 2728 2730 2732 2734 2736 2738 2740 2742 2744 2746 2748 2750 2752 2754 2756 2758 2760 2762 2764 2766 2768 2770 2772 2774 2776 2778 2780 2782 2784 2786 2788 2790 2792 2794 2796 2798 2800 2802 2804 2806 2808 2810 2812 2814 2816 2818 2820 2822 2824 2826 2828 2830 2832 2834 2836 2838 2840 2842 2844 2846 2848 2850 2852 2854 2856 2858 2860 2862 2864 2866 2868 2870 2872 2874 2876 2878 2880 2882 2884 2886 2888 2890 2892 2894 2896 2898 2900 2902 2904 2906 2908 2910 2912 2914 2916 2918 2920 2922 2924 2926 2928 2930 2932 2934 2936 2938 2940 2942 2944 2946 2948 2950 2952 2954 2956 2958 2960 2962 2964 2966 2968 2970 2972 2974 2976 2978 2980 2982 2984 2986 2988 2990 2992 2994 2996 2998 3000 3002 3004 3006 3008 3010 3012 3014 3016 3018 3020 3022 3024 3026 3028 3030 3032 3034 3036 3038 3040 3042 3044 3046 3048 3050 3052 3054 3056 3058 3060 3062 3064 3066 3068 3070 3072 3074 3076 3078 3080 3082 3084 3086 3088 3090 3092 3094 3096 3098 3100 3102 3104 3106 3108 3110 3112 3114 3116 3118 3120 3122 3124 3126 3128 3130 3132 3134 3136 3138 3140 3142 3144 3146 3148 3150 3152 3154 3156 3158 3160 3162 3164 3166 3168 3170 3172 3174 3176 3178 3180 3182 3184 3186 3188 3190 3192 3194 3196 3198 3200 3202 3204 3206 3208 3210 3212 3214 3216 3218 3220 3222 3224 3226 3228 3230 3232 3234 3236 3238 3240 3242 3244 3246 3248 3250 3252 3254 3256 3258 3260 3262 3264 3266 3268 3270 3272 3274 3276 3278 3280 3282 3284 3286 3288 3290 3292 3294 3296 3298 3300 3302 3304 3306 3308 3310 3312 3314 3316 3318 3320 3322 3324 3326 3328 3330 3332 3334 3336 3338 3340 3342 3344 3346 3348 3350 3352 3354 3356 3358 3360 3362 3364 3366 3368 3370 3372 3374 3376 3378 3380 3382 3384 3386 3388 3390 3392 3394 3396 3398 3400 3402 3404 3406 3408 3410 3412 3414 3416 3418 3420 3422 3424 3426 3428 3430 3432 3434 3436 3438 3440 3442 3444 3446 3448 3450 3452 3454 3456 3458 3460 3462 3464 3466 3468 3470 3472 3474 3476 3478 3480 3482 3484 3486 3488 3490 3492 3494 3496 3498 3500 3502 3504 3506 3508 3510 3512 3514 3516 3518 3520 3522 3524 3526 3528 3530 3532 3534 3536 3538 3540 3542 3544 3546 3548 3550 3552 3554 3556 3558 3560 3562 3564 3566 3568 3570 3572 3574 3576 3578 3580 3582 3584 3586 3588 3590 3592 3594 3596 3598 3600 3602 3604 3606 3608 3610 3612 3614 3616 3618 3620 3622 3624 3626 3628 3630 3632 3634 3636 3638 3640 3642 3644 3646 3648 3650 3652 3654 3656 3658 3660 3662 3664 3666 3668 3670 3672 3674 3676 3678 3680 3682 3684 3686 3688 3690 3692 3694 3696 3698 3700 3702 3704 3706 3708 3710 3712 3714 3716 3718 3720 3722 3724 3726 3728 3730 3732 3734 3736 3738 3740 3742 3744 3746 3748 3750 3752 3754 3756 3758 3760 3762 3764 3766 3768 3770 3772 3774 3776 3778 3780 3782 3784 3786 3788 3790 3792 3794 3796 3798 3800 3802 3804 3806 3808 3810 3812 3814 3816 3818 3820 3822 3824 3826 3828 3830 3832 3834 3836 3838 3840 3842 3844 3846 3848 3850 3852 3854 3856 3858 3860 3862 3864 3866 3868 3870 3872 3874 3876 3878 3880 3882 3884 3886 3888 3890 3892 3894 3896 3898 3900 3902 3904 3906 3908 3910 3912 3914 3916 3918 3920 3922 3924 3926 3928 3930 3932 3934 3936 3938 3940 3942 3944 3946 3948 3950 3952 3954 3956 3958 3960 3962 3964 3966 3968 3970 3972 3974 3976 3978 3980 3982 3984 3986 3988 3990 3992 3994 3996 3998 4000 4002 4004 4006 4008 4010 4012 4014 4016 4018 4020 4022 4024 4026 4028 4030 4032 4034 4036 4038 4040 4042 4044 4046 4048 4050 4052 4054 4056 4058 4060 4062 4064 4066 4068 4070 4072 4074 4076 4078 4080 4082 4084 4086 4088 4090 4092 4094 4096 4098 4100 4102 4104 4106 4108 4110 4112 4114 4116 4118 4120 4122 4124 4126 4128 4130 4132 4134 4136 4138 4140 4142 4144 4146 4148 4150 4152 4154 4156 4158 4160 4162 4164 4166 4168 4170 4172 4174 4176 4178 4180 4182 4184 4186 4188 4190 4192 4194 4196 4198 4200 4202 4204 4206 4208 4210 4212 4214 4216 4218 4220 4222 4224 4226 4228 4230 4232 4234 4236 4238 4240 4242 4244 4246 4248 4250 4252 4254 4256 4258 4260 4262 4264 4266 4268 4270 4272 4274 4276 4278 4280 4282 4284 4286 4288 4290 4292 4294 4296 4298 4300 4302 4304 4306 4308 4310 4312 4314 4316 4318 4320 4322 4324 4326 4328 4330 4332 4334 4336 4338 4340 4342 4344 4346 4348 4350 4352 4354 4356 4358 4360 4362 4364 4366 4368 4370 4372 4374 4376 4378 4380 4382 4384 4386 4388 4390 4392 4394 4396 4398 4400 4402 4404 4406 4408 4410 4412 4414 4416 4418 4420 4422 4424 4426 4428 4430 4432 4434 4436 4438 4440 4442 4444 4446 4448 4450 4452 4454 4456 4458 4460 4462 4464 4466 4468 4470 4472 4474 4476 4478 4480 4482 4484 4486 4488 4490 4492 4494 4496 4498 4500 4502 4504 4506 4508 4510 4512 4514 4516 4518 4520 4522 4524 4526 4528 4530 4532 4534 4536 4538 4540 4542 4544 4546 4548 4550 4552 4554 4556 4558 4560 4562 4564 4566 4568 4570 4572 4574 4576 4578 4580 4582 4584 4586 4588 4590 4592 4594 4596 4598 4600 4602 4604 4606 4608 4610 4612 4614 4616 4618 4620 4622 4624 4626 4628 4630 4632 4634 4636 4638 4640 4642 4644 4646 4648 4650 4652 4654 4656 4658 4660 4662 4664 4666 4668 4670 4672 4674 4676 4678 4680 4682 4684 4686 4688 4690 4692 4694 4696 4698 4700 4702 4704 4706 4708 4710 4712 4714 4716 4718 4720 4722 4724 4726 4728 4730 4732 4734 4736 4738 4740 4742 4744 4746 4748 4750 4752 4754 4756 4758 4760 4762 4764 4766 4768 4770 4772 4774 4776 4778 4780 4782 4784 4786 4788 4790 4792 4794 4796 4798 4800 4802 4804 4806 4808 4810 4812 4814 4816 4818 4820 4822 4824 4826 4828 4830 4832 4834 4836 4838 4840 4842 4844 4846 4848 4850 4852 4854 4856 4858 4860 4862 4864 4866 4868 4870 4872 4874 4876 4878 4880 4882 4884 4886 4888 4890 4892 4894 4896 4898 4900 4902 4904 4906 4908 4910 4912 4914 4916 4918 4920 4922 4924 4926 4928 4930 4932 4934 4936 4938 4940 4942 4944 4946 4948 4950 4952 4954 4956 4958 4960 4962 4964 4966 4968 4970 4972 4974 4976 4978 4980 4982 4984 4986 4988 4990 4992 4994 4996 4998 5000 5002 5004 5006 5008 5010 5012 5014 5016 5018 5020 5022 5024 5026 5028 5030 5032 5034 5036 5038 5040 5042 5044 5046 5048 5050 5052 5054 5056 5058 5060 5062 5064 5066 5068 5070 5072 5074 5076 5078 5080 5082 5084 5086 5088 5090 5092 5094 5096 5098 5100 5102 5104 5106 5108 5110 5112 5114 5116 5118 5120 5122 5124 5126 5128 5130 5132 5134 5136 5138 5140 5142 5144 5146 5148 5150 5152 5154 5156 5158 5160 5162 5164 5166 5168 5170 5172 5174 5176 5178 5180 5182 5184 5186 5188 5190 5192 5194 5196 5198 5200 5202 5204 5206 5208 5210 5212 5214 5216 5218 5220 5222 5224 5226 5228 5230 5232 5234 5236 5238 5240 5242 5244 5246 5248 5250 5252 5254 5256 5258 5260 5262 5264 5266 5268 5270 5272 5274 5276 5278 5280 5282 5284 5286 5288 5290 5292 5294 5296 5298 5300 5302 5304 5306 5308 5310 5312 5314 5316 5318 5320 5322 5324 5326 5328 5330 5332 5334 5336 5338 5340 5342 5344 5346 5348 5350 5352 5354 5356 5358 5360 5362 5364 5366 5368 5370 5372 5374 5376 5378 5380 5382 5384 5386 5388 5390 5392 5394 5396 5398 5400 5402 5404 5406 5408 5410 5412 5414 5416 5418 5420 5422 5424 5426 5428 5430 5432 5434 5436 5438 5440 5442 5444 5446 5448 5450 5452 5454 5456 5458 5460 5462 5464 5466 5468 5470 5472 5474 5476 5478 5480 5482 5484 5486 5488 5490 5492 5494 5496 5498 5500 5502 5504 5506 5508 5510 5512 5514 5516 5518 5520 5522 5524 5526 5528 5530 5532 5534 5536 5538 5540 5542 5544 5546 5548 5550 5552 5554 5556 5558 5560 5562 5564 5566 5568 5570 5572 5574 5576 5578 5580 5582 5584 5586 5588 5590 5592 5594 5596 5598 5600 5602 5604 5606 5608 5610 5612 5614 5616 5618 5620 5622 5624 5626 5628 5630 5632 5634 5636 5638 5640 5642 5644 5646 5648 5650 5652 5654 5656 5658 5660 5662 5664 5666 5668 5670 5672 5674 5676 5678 5680 5682 5684 5686 5688 5690 5692 5694 5696 5698 5700 5702 5704 5706 5708 5710 5712 5714 5716 5718 5720 5722 5724 5726 5728 5730 5732 5734 5736 5738 5740 5742 5744 5746 5748 5750 5752 5754 5756 5758 5760 5762 5764 5766 5768 5770 5772 5774 5776 5778 5780 5782 5784 5786 5788 5790 5792 5794 5796 5798 5800 5802 5804 5806 5808 5810 5812 5814 5816 5818 5820 5822 5824 5826 5828 5830 5832 5834 5836 5838 5840 5842 5844 5846 5848 5850 5852 5854 5856 5858 5860 5862 5864 5866 5868 5870 5872 5874 5876 5878 5880 5882 5884 5886 5888 5890 5892 5894 5896 5898 5900 5902 5904 5906 5908 5910 5912 5914 5916 5918 5920 5922 5924 5926 5928 5930 5932 5934 5936 5938 5940 5942 5944 5946 5948 5950 5952 5954 5956 5958 5960 5962 5964 5966 5968 5970 5972 5974 5976 5978 5980 5982 5984 5986 5988 5990 5992 5994 5996 5998 6000 6002 6004 6006 6008 6010 6012 6014 6016 6018 6020 6022 6024 6026 6028 6030 6032 6034 6036 6038 6040 6042 6044 6046 6048 6050 6052 6054 6056 6058 6060 6062 6064 6066 6068 6070 6072 6074 6076 6078 6080 6082 6084 6086 6088 6090 6092 6094 6096 6098 6100 6102 6104 6106 6108 6110 6112 6114 6116 6118 6120 6122 6124 6126 6128 6130 6132 6134 6136 6138 6140 6142 6144 6146 6148 6150 6152 6154 6156 6158 6160 6162 6164 6166 6168 6170 6172 6174 6176 6178 6180 6182 6184 6186 6188 6190 6192 6194 6196 6198 6200 6202 6204 6206 6208 6210 6212 6214 6216 6218 6220 6222 6224 6226 6228 6230 6232 6234 6236 6238 6240 6242 6244 6246 6248 6250 6252 6254 6256 6258 6260 6262 6264 6266 6268 6270 6272 6274 6276 6278 6280 6282 6284 6286 6288 6290 6292 6294 6296 6298 6300 6302 6304 6306 6308 6310 6312 6314 6316 6318 6320 6322 6324 6326 6328 6330 6332 6334 6336 6338 6340 6342 6344 6346 6348 6350 6352 6354 6356 6358 6360 6362 6364 6366 6368 6370 6372 6374 6376 6378 6380 6382 6384 6386 6388 6390 6392 6394 6396 6398 6400 6402 6404 6406 6408 6410 6412 6414 6416 6418 6420 6422 6424 6426 6428 6430 6432 6434 6436 6438 6440 6442 6444 6446 6448 6450 6452 6454 6456 6458 6460 6462 6464 6466 6468 6470 6472 6474 6476 6478 6480 6482 6484 6486 6488 6490 6492 6494 6496 6498 6500 6502 6504 6506 6508 6510 6512 6514 6516 6518 6520 6522 6524 6526 6528 6530 6532 6534 6536 6538 6540 6542 6544 6546 6548 6550 6552 6554 6556 6558 6560 6562 6564 6566 6568 6570 6572 6574 6576 6578 6580 6582 6584 6586 6588 6590 6592 6594 6596 6598 6600 6602 6604 6606 6608 6610 6612 6614 6616 6618 6620 6622 6624 6626 6628 6630 6632 6634 6636 6638 6640 6642 6644 6646 6648 6650 6652 6654 6656 6658 6660 6662 6664 6666 6668 6670 6672 6674 6676 6678 6680 6682 6684 6686 6688 6690 6692 6694 6696 6698 6700 6702 6704 6706 6708 6710 6712 6714 6716 6718 6720 6722 6724 6726 6728 6730 6732 6734 6736 6738 6740 6742 6744 6746 6748 6750 6752 6754 6756 6758 6760 6762 6764 6766 6768 6770 6772 6774 6776 6778 6780 6782 6784 6786 6788 6790 6792 6794 6796 6798 6800 6802 6804 6806 6808 6810 6812 6814 6816 6818 6820 6822 6824 6826 6828 6830 6832 6834 6836 6838 6840 6842 6844 6846 6848 6850 6852 6854 6856 6858 6860 6862 6864 6866 6868 6870 6872 6874 6876 6878 6880 6882 6884 6886 6888 6890 6892 6894 6896 6898 6900 6902 6904 6906 6908 6910 6912 6910 6908 6906 6904 6902 6900 6898 6896 6894 6892 6890 6888 6886 6884 6882 6880 6878 6876 6874 6872 6870 6868 6866 6864 6862 6860 6858 6856 6854 6852 6850 6848 6846 6844 6842 6840 6838 6836 6834 6832 6830 6828 6826 6824 6822 6820 6818 6816 6814 6812 6810 6808 6806 6804 6802 6800 6798 6796 6794 6792 6790 6788 6786 6784 6782 6780 6778 6776 6774 6772 6770 6768 6766 6764 6762 6760 6758 6756 6754 6752 6750 6748 6746 6744 6742 6740 6738 6736 6734 6732 6730 6728 6726 6724 6722 6720 6718 6716 6714 6712 6710 6708 6706 6704 6702 6700 6698 6696 6694 6692 6690 6688 6686 6684 6682 6680 6678 6676 6674 6672 6670 6668 6666 6664 6662 6660 6658 6656 6654 6652 6650 6648 6646 6644 6642 6640 6638 6636 6634 6632 6630 6628 6626 6624 6622 6620 6618 6616 6614 6612 6610 6608 6606 6604 6602 6600 6598 6596 6594 6592 6590 6588 6586 6584 6582 6580 6578 6576 6574 6572 6570 6568 6566 6564 6562 6560 6558 6556 6554 6552 6550 6548 6546 6544 6542 6540 6538 6536 6534 6532 6530 6528 6526 6524 6522 6520 6518 6516 6514 6512 6510 6508 6506 6504 6502 6500 6498 6496 6494 6492 6490 6488 6486 6484 6482 6480 6478 6476 6474 6472 6470 6468 6466 6464 6462 6460 6458 6456 6454 6452 6450 6448 6446 6444 6442 6440 6438 6436 6434 6432 6430 6428 6426 6424 6422 6420 6418 6416 6414 6412 6410 6408 6406 6404 6402 6400 6398 6396 6394 6392 6390 6388 6386 6384 6382 6380 6378 6376 6374 6372 6370 6368 6366 6364 6362 6360 6358 6356 6354 6352 6350 6348 6346 6344 6342 6340 6338 6336 6334 6332 6330 6328 6326 6324 6322 6320 6318 6316 6314 6312 6310 6308 6306 6304 6302 6300 6298 6296 6294 6292 6290 6288 6286 6284 6282 6280 6278 6276 6274 6272 6270 6268 6266 6264 6262 6260 6258 6256 6254 6252 6250 6248 6246 6244 6242 6240 6238 6236 6234 6232 6230 6228 6226 6224 6222 6220 6218 6216 6214 6212 6210 6208 6206 6204 6202 6200 6198 6196 6194 6192 6190 6188 6186 6184 6182 6180 6178 6176 6174 6172 6170 6168 6166 6164 6162 6160 6158 6156 6154 6152 6150 6148 6146 6144 6142 6140 6138 6136 6134 6132 6130 6128 6126 6124 6122 6120 6118 6116 6114 6112 6110 6108 6106 6104 6102 6100 6098 6096 6094 6092 6090 6088 6086 6084 6082 6080 6078 6076 6074 6072 6070 6068 6066 6064 6062 6060 6058 6056 6054 6052 6050 6048 6046 6044 6042 6040 6038 6036 6034 6032 6030 6028 6026 6024 6022 6020 6018 6016 6014 6012 6010 6008 6006 6004 6002 6000 5998 5996 5994 5992 5990 5988 5986 5984 5982 5980 5978 5976 5974 5972 5970 5968 5966 5964 5962 5960 5958 5956 5954 5952 5950 5948 5946 5944 5942 5940 5938 5936 5934 5932 5930 5928 5926 5924 5922 5920 5918 5916 5914 5912 5910 5908 5906 5904 5902 5900 5898 5896 5894 5892 5890 5888 5886 5884 5882 5880 5878 5876 5874 5872 5870 5868 5866 5864 5862 5860 5858 5856 5854 5852 5850 5848 5846 5844 5842 5840 5838 5836 5834 5832 5830 5828 5826 5824 5822 5820 5818 5816 5814 5812 5810 5808 5806 5804 5802 5800 5798 5796 5794 5792 5790 5788 5786 5784 5782 5780 5778 5776 5774 5772 5770 5768 5766 5764 5762 5760 5758 5756 5754 5752 5750 5748 5746 5744 5742 5740 5738 5736 5734 5732 5730 5728 5726 5724 5722 5720 5718 5716 5714 5712 5710 5708 5706 5704 5702 5700 5698 5696 5694 5692 5690 5688 5686 5684 5682 5680 5678 5676 5674 5672 5670 5668 5666 5664 5662 5660 5658 5656 5654 5652 5650 5648 5646 5644 5642 5640 5638 5636 5634 5632 5630 5628 5626 5624 5622 5620 5618 5616 5614 5612 5610 5608 5606 5604 5602 5600 5598 5596 5594 5592 5590 5588 5586 5584 5582 5580 5578 5576 5574 5572 5570 5568 5566 5564 5562 5560 5558 5556 5554 5552 5550 5548 5546 5544 5542 5540 5538 5536 5534 5532 5530 5528 5526 5524 5522 5520 5518 5516 5514 5512 5510 5508 5506 5504 5502 5500 5498 5496 5494 5492 5490 5488 5486 5484 5482 5480 5478 5476 5474 5472 5470 5468 5466 5464 5462 5460 5458 5456 5454 5452 5450 5448 5446 5444 5442 5440 5438 5436 5434 5432 5430 5428 5426 5424 5422 5420 5418 5416 5414 5412 5410 5408 5406 5404 5402 5400 5398 5396 5394 5392 5390 5388 5386 5384 5382 5380 5378 5376 5374 5372 5370 5368 5366 5364 5362 5360 5358 5356 5354 5352 5350 5348 5346 5344 5342 5340 5338 5336 5334 5332 5330 5328 5326 5324 5322 5320 5318 5316 5314 5312 5310 5308 5306 5304 5302 5300 5298 5296 5294 5292 5290 5288 5286 5284 5282 5280 5278 5276 5274 5272 5270 5268 5266 5264 5262 5260 5258 5256 5254 5252 5250 5248 5246 5244 5242 5240 5238 5236 5234 5232 5230 5228 5226 5224 5222 5220 5218 5216 5214 5212 5210 5208 5206 5204 5202 5200 5198 5196 5194 5192 5190 5188 5186 5184 5182 5180 5178 5176 5174 5172 5170 5168 5166 5164 5162 5160 5158 5156 5154 5152 5150 5148 5146 5144 5142 5140 5138 5136 5134 5132 5130 5128 5126 5124 5122 5120 5118 5116 5114 5112 5110 5108 5106 5104 5102 5100 5098 5096 5094 5092 5090 5088 5086 5084 5082 5080 5078 5076 5074 5072 5070 5068 5066 5064 5062 5060 5058 5056 5054 5052 5050 5048 5046 5044 5042 5040 5038 5036 5034 5032 5030 5028 5026 5024 5022 5020 5018 5016 5014 5012 5010 5008 5006 5004 5002 5000 4998 4996 4994 4992 4990 4988 4986 4984 4982 4980 4978 4976 4974 4972 4970 4968 4966 4964 4962 4960 4958 4956 4954 4952 4950 4948 4946 4944 4942 4940 4938 4936 4934 4932 4930 4928 4926 4924 4922 4920 4918 4916 4914 4912 4910 4908 4906 4904 4902 4900 4898 4896 4894 4892 4890 4888 4886 4884 4882 4880 4878 4876 4874 4872 4870 4868 4866 4864 4862 4860 4858 4856 4854 4852 4850 4848 4846 4844 4842 4840 4838 4836 4834 4832 4830 4828 4826 4824 4822 4820 4818 4816 4814 4812 4810 4808 4806 4804 4802 4800 4798 4796 4794 4792 4790 4788 4786 4784 4782 4780 4778 4776 4774 4772 4770 4768 4766 4764 4762 4760 4758 4756 4754 4752 4750 4748 4746 4744 4742 4740 4738 4736 4734 4732 4730 4728 4726 4724 4722 4720 4718 4716 4714 4712 4710 4708 4706 4704 4702 4700 4698 4696 4694 4692 4690 4688 4686 4684 4682 4680 4678 4676 4674 4672 4670 4668 4666 4664 4662 4660 4658 4656 4654 4652 4650 4648 4646 4644 4642 4640 4638 4636 4634 4632 4630 4628 4626 4624 4622 4620 4618 4616 4614 4612 4610 4608 4606 4604 4602 4600 4598 4596 4594 4592 4590 4588 4586 4584 4582 4580 4578 4576 4574 4572 4570 4568 4566 4564 4562 4560 4558 4556 4554 4552 4550 4548 4546 4544 4542 4540 4538 4536 4534 4532 4530 4528 4526 4524 4522 4520 4518 4516 4514 4512 4510 4508 4506 4504 4502 4500 4498 4496 4494 4492 4490 4488 4486 4484 4482 4480 4478 4476 4474 4472 4470 4468 4466 4464 4462 4460 4458 4456 4454 4452 4450 4448 4446 4444 4442 4440 4438 4436 4434 4432 4430 4428 4426 4424 4422 4420 4418 4416 4414 4412 4410 4408 4406 4404 4402 4400 4398 4396 4394 4392 4390 4388 4386 4384 4382 4380 4378 4376 4374 4372 4370 4368 4366 4364 4362 4360 4358 4356 4354 4352 4350 4348 4346 4344 4342 4340 4338 4336 4334 4332 4330 4328 4326 4324 4322 4320 4318 4316 4314 4312 4310 4308 4306 4304 4302 4300 4298 4296 4294 4292 4290 4288 4286 4284 4282 4280 4278 4276 4274 4272 4270 4268 4266 4264 4262 4260 4258 4256 4254 4252 4250 4248 4246 4244 4242 4240 4238 4236 4234 4232 4230 4228 4226 4224 4222 4220 4218 4216 4214 4212 4210 4208 4206 4204 4202 4200 4198 4196 4194 4192 4190 4188 4186 4184 4182 4180 4178 4176 4174 4172 4170 4168 4166 4164 4162 4160 4158 4156 4154 4152 4150 4148 4146 4144 4142 4140 4138 4136 4134 4132 4130 4128 4126 4124 4122 4120 4118 4116 4114 4112 4110 4108 4106 4104 4102 4100 4098 4096 4094 4092 4090 4088 4086 4084 4082 4080 4078 4076 4074 4072 4070 4068 4066 4064 4062 4060 4058 4056 4054 4052 4050 4048 4046 4044 4042 4040 4038 4036 4034 4032 4030 4028 4026 4024 4022 4020 4018 4016 4014 4012 4010 4008 4006 4004 4002 4000 3998 3996 3994 3992 3990 3988 3986 3984 3982 3980 3978 3976 3974 3972 3970 3968 3966 3964 3962 3960 3958 3956 3954 3952 3950 3948 3946 3944 3942 3940 3938 3936 3934 3932 3930 3928 3926 3924 3922 3920 3918 3916 3914 3912 3910 3908 3906 3904 3902 3900 3898 3896 3894 3892 3890 3888 3886 3884 3882 3880 3878 3876 3874 3872 3870 3868 3866 3864 3862 3860 3858 3856 3854 3852 3850 3848 3846 3844 3842 3840 3838 3836 3834 3832 3830 3828 3826',
    '3456',
    NULL,
    TRUE,
    10
),
(
    (SELECT id FROM problems WHERE slug = 'cargo-ferry-capacity'),
    '5 2
3 2 2 4 1',
    '7',
    'Capacity 7 carries [3, 2, 2] on trip 1 and [4, 1] on trip 2.',
    FALSE,
    1
),
(
    (SELECT id FROM problems WHERE slug = 'cargo-ferry-capacity'),
    '4 4
5 10 3 8',
    '10',
    'With 4 trips for 4 crates, capacity equals the heaviest crate: 10.',
    FALSE,
    2
),
(
    (SELECT id FROM problems WHERE slug = 'cargo-ferry-capacity'),
    '1 1
15',
    '15',
    NULL,
    TRUE,
    3
),
(
    (SELECT id FROM problems WHERE slug = 'cargo-ferry-capacity'),
    '6 1
1 2 3 4 5 6',
    '21',
    NULL,
    TRUE,
    4
),
(
    (SELECT id FROM problems WHERE slug = 'cargo-ferry-capacity'),
    '6 3
1 2 3 1 1 5',
    '5',
    NULL,
    TRUE,
    5
),
(
    (SELECT id FROM problems WHERE slug = 'cargo-ferry-capacity'),
    '5 3
10 10 10 10 10',
    '20',
    NULL,
    TRUE,
    6
),
(
    (SELECT id FROM problems WHERE slug = 'cargo-ferry-capacity'),
    '7 3
7 2 5 10 8 3 4',
    '15',
    NULL,
    TRUE,
    7
),
(
    (SELECT id FROM problems WHERE slug = 'cargo-ferry-capacity'),
    '8 4
5 5 5 5 5 5 5 5',
    '10',
    NULL,
    TRUE,
    8
),
(
    (SELECT id FROM problems WHERE slug = 'cargo-ferry-capacity'),
    '100 12
17 18 9 32 13 9 12 2 46 23 32 5 26 25 48 34 21 41 3 25 50 47 6 7 18 20 21 29 48 19 35 19 26 14 26 28 18 33 50 1 3 10 4 2 21 17 9 45 39 10 23 44 15 28 36 17 40 11 7 15 10 49 29 45 30 44 8 36 38 40 12 33 14 10 13 5 39 41 30 10 6 25 46 45 6 28 24 48 27 15 6 30 8 24 12 16 17 11 48 30',
    '213',
    NULL,
    TRUE,
    9
),
(
    (SELECT id FROM problems WHERE slug = 'cargo-ferry-capacity'),
    '3000 50
35 16 100 20 22 13 18 1 17 70 68 13 62 17 25 72 43 4 98 99 91 92 57 15 76 42 3 30 86 61 24 57 60 88 93 1 41 44 82 95 31 82 14 93 84 91 75 39 73 63 53 66 9 18 72 8 97 38 46 11 57 64 74 89 57 59 44 60 17 35 12 46 94 99 82 46 59 67 15 87 12 46 12 29 6 93 73 87 83 94 26 70 26 16 68 71 89 42 62 61 65 82 95 48 90 5 82 21 7 69 62 1 26 19 43 36 64 78 69 41 47 68 37 62 100 27 70 7 77 5 26 85 84 59 16 32 12 85 42 33 78 46 82 54 41 98 86 47 49 9 69 96 9 23 93 9 22 37 93 90 99 66 86 24 55 19 54 71 57 26 11 59 54 75 83 9 40 53 53 38 7 100 73 18 98 20 27 96 66 8 94 2 93 92 63 86 43 87 83 74 34 17 58 41 52 59 18 18 61 4 22 98 70 43 78 12 51 24 94 72 40 33 74 15 52 6 47 92 94 69 72 93 57 47 73 86 21 26 90 20 5 21 45 31 51 5 78 24 11 1 67 51 83 28 82 87 29 80 99 78 38 43 88 15 51 9 64 64 42 33 41 47 28 30 43 53 46 29 58 35 30 18 43 8 71 39 9 70 34 38 50 92 88 69 89 69 44 96 62 9 31 62 63 17 42 3 7 98 34 36 3 69 67 44 36 87 7 35 95 1 35 55 2 100 39 78 32 20 77 2 18 19 34 21 92 38 20 68 100 10 76 23 91 87 90 50 82 92 31 14 21 7 57 59 27 77 69 82 67 76 94 23 2 58 31 48 8 6 91 2 52 48 18 62 96 90 75 8 37 92 14 100 18 6 83 29 66 17 39 67 42 82 51 58 6 50 36 3 38 9 43 36 66 88 87 5 85 16 4 92 76 22 61 43 58 3 56 94 33 25 93 96 97 21 10 5 39 88 94 75 53 20 20 49 15 15 92 77 24 45 69 76 96 78 9 21 62 92 74 36 10 20 58 9 69 16 39 67 35 25 83 80 71 4 27 76 42 34 28 82 72 94 67 37 14 23 28 36 93 57 94 89 50 37 42 22 91 30 18 45 45 80 16 60 53 15 24 99 60 58 69 99 84 21 6 54 68 81 20 19 63 71 31 39 76 24 39 29 89 65 30 43 40 37 37 82 7 95 28 55 53 19 75 85 9 20 100 7 13 44 22 26 25 96 57 20 83 42 24 100 88 59 70 67 15 41 21 42 87 74 18 32 74 60 87 73 94 27 70 77 29 64 1 41 80 82 2 22 33 67 54 79 4 94 38 25 81 3 80 61 90 74 26 67 48 40 29 72 80 16 48 47 13 59 60 74 76 70 56 85 63 91 69 90 52 87 43 25 71 99 56 88 59 4 45 51 68 30 9 67 2 99 70 1 83 12 31 60 1 89 63 99 76 16 94 33 40 95 3 78 40 67 24 96 84 63 25 27 1 17 15 22 91 29 82 27 79 69 82 63 94 56 27 7 46 62 35 82 72 17 41 95 61 11 93 88 100 38 74 87 81 1 22 75 75 97 38 11 58 39 13 72 36 79 11 3 21 60 81 90 48 86 89 90 28 98 3 90 84 5 57 78 13 97 84 43 76 33 98 43 1 96 55 3 53 54 33 34 14 58 3 87 62 78 88 79 56 58 29 58 62 31 97 96 74 33 40 17 10 6 33 14 6 80 75 99 19 66 71 97 13 15 57 77 4 6 86 77 79 87 77 71 5 70 76 88 8 51 11 66 91 25 18 15 95 91 71 29 51 90 60 41 72 5 80 43 60 24 39 2 52 45 86 39 26 67 32 55 34 9 1 35 26 37 38 42 6 97 72 88 13 89 92 66 20 19 93 43 10 23 9 76 50 54 30 93 89 53 62 49 36 76 96 47 19 28 86 89 100 28 44 100 11 16 18 25 51 58 98 13 30 35 69 18 70 2 13 96 97 52 21 71 74 37 67 99 69 24 61 54 59 78 82 12 1 11 47 22 35 38 82 64 92 29 97 52 28 41 73 33 3 73 21 77 72 92 65 67 69 90 73 35 83 6 17 1 82 6 45 11 8 92 13 84 61 14 81 2 59 85 82 20 3 18 32 73 30 52 27 3 8 29 37 32 94 35 9 67 96 20 35 100 77 62 44 38 1 39 14 94 20 16 41 95 39 76 82 17 15 45 69 34 71 84 76 48 34 50 54 40 35 62 1 47 22 10 8 69 67 91 1 56 88 75 89 27 99 24 57 16 66 12 94 65 38 36 22 85 64 3 81 75 33 30 81 61 90 7 23 93 13 96 51 17 60 72 93 7 14 30 1 33 91 7 83 77 84 6 15 49 68 8 48 53 70 10 74 6 100 40 88 5 87 19 83 7 55 77 57 57 64 50 15 80 68 100 5 29 80 55 1 46 47 45 51 83 72 78 34 93 42 11 88 77 30 65 22 59 9 28 15 23 70 30 59 20 48 74 8 55 91 81 35 83 25 55 15 100 10 100 74 87 74 34 86 56 83 77 2 6 81 22 34 77 3 4 49 69 49 26 24 65 78 22 81 71 45 47 99 64 100 30 66 4 26 39 33 66 79 38 65 85 49 26 15 20 74 96 60 94 61 68 68 47 98 56 9 21 70 91 95 63 3 9 39 13 98 70 59 8 46 70 61 31 12 66 92 77 45 18 24 14 45 24 39 65 3 98 97 45 86 22 28 13 26 71 78 33 60 83 78 59 9 33 47 84 90 35 30 1 18 73 34 98 31 33 16 60 39 3 31 58 95 39 55 54 21 37 29 34 54 50 88 74 88 26 87 83 22 88 28 72 44 50 36 68 19 50 62 49 49 66 5 76 23 6 67 53 86 18 93 38 89 56 67 83 98 89 56 69 66 47 18 96 18 29 37 98 81 43 25 26 71 21 22 15 14 50 86 6 63 11 31 21 48 1 79 92 49 100 33 87 5 95 65 4 80 81 100 12 59 91 32 61 37 38 91 95 34 61 69 32 41 6 60 8 81 99 69 86 47 75 7 81 37 81 65 57 16 61 48 87 63 91 96 1 76 31 28 36 68 96 4 79 53 81 56 76 11 76 66 25 92 70 74 98 83 17 50 38 58 18 60 51 75 54 11 70 12 49 61 61 22 74 13 20 77 1 53 52 29 76 79 45 82 80 39 84 85 79 81 62 80 87 74 83 49 1 56 67 62 83 21 93 22 79 50 57 38 22 41 19 98 53 3 60 6 40 13 89 4 9 55 65 6 94 84 14 7 72 89 69 42 59 49 57 14 57 2 16 4 90 70 7 52 77 15 59 54 23 17 66 21 11 100 15 1 52 43 28 41 18 54 29 62 48 95 80 66 21 90 50 91 37 47 1 92 33 74 9 6 40 78 65 38 53 78 1 79 65 63 57 14 5 76 77 25 54 14 91 63 46 66 40 59 86 37 34 92 19 22 54 40 44 31 41 78 68 83 43 96 26 12 88 62 14 65 19 32 24 71 19 15 73 15 93 11 50 61 94 97 45 85 11 28 23 20 50 83 54 41 86 57 15 17 58 86 37 13 38 79 43 39 95 48 4 57 41 100 29 1 19 19 39 69 78 40 9 95 50 16 70 13 1 8 3 61 57 62 83 92 93 56 34 96 54 11 8 42 44 21 13 94 98 44 41 67 28 38 69 16 98 60 41 92 86 43 50 87 23 34 75 60 21 50 61 31 28 71 16 55 89 15 81 37 72 26 4 51 9 82 11 49 55 18 58 2 66 2 3 94 51 17 49 58 33 41 26 40 55 18 26 12 88 69 1 83 35 90 97 77 47 25 81 68 83 15 72 2 92 68 1 41 82 96 55 8 19 7 70 25 73 60 96 62 82 14 30 44 31 32 3 86 44 16 66 57 46 94 1 83 41 71 71 42 13 26 56 15 45 19 73 99 20 26 51 90 36 28 15 88 55 16 17 98 81 1 89 4 9 20 26 70 19 85 27 71 89 33 33 68 53 46 55 79 37 67 79 8 42 32 91 45 55 79 51 18 11 19 15 9 38 77 93 18 56 31 75 60 10 13 77 37 61 49 72 93 67 52 33 67 20 96 82 97 30 27 29 35 67 6 46 76 2 71 9 17 9 74 9 97 24 32 95 78 64 86 24 76 53 71 28 47 16 31 2 89 31 37 88 18 58 92 24 19 69 27 50 90 62 25 12 28 34 28 7 26 36 12 47 69 42 35 46 61 1 96 52 21 60 55 83 21 69 3 31 60 13 91 52 91 26 40 55 59 92 7 48 2 23 74 15 24 80 74 30 56 75 95 25 51 71 98 80 79 62 61 86 27 4 28 17 9 38 20 100 52 3 47 67 7 52 16 44 97 16 41 89 11 63 77 2 96 68 55 59 12 74 82 49 58 19 25 10 64 62 12 97 26 23 94 26 27 24 78 87 56 100 5 95 39 18 36 50 29 9 82 15 21 21 78 17 97 32 89 61 11 88 7 84 61 59 68 4 30 16 94 36 74 83 59 86 85 16 11 31 83 2 8 58 90 94 56 28 98 21 46 64 34 33 43 91 91 71 55 89 67 84 93 25 32 20 15 62 26 65 88 90 47 7 32 10 88 62 18 59 20 67 44 76 55 40 3 34 11 69 16 88 71 59 2 22 19 65 6 87 73 94 98 65 69 36 21 8 62 67 63 23 31 48 50 19 23 79 15 20 71 16 78 20 60 48 41 39 33 75 84 91 69 63 14 83 55 52 16 3 48 33 83 77 9 47 52 79 26 46 51 44 82 26 41 17 31 36 25 25 79 7 21 67 91 57 59 57 66 69 24 61 60 56 68 12 36 49 58 6 79 65 30 91 9 63 75 27 67 85 65 66 70 22 13 70 48 86 98 92 25 53 27 60 97 11 100 63 4 38 97 13 33 85 16 34 78 46 19 11 34 31 68 91 25 79 71 23 81 88 43 81 10 23 74 94 40 48 59 100 13 2 18 80 73 83 19 36 72 43 83 44 79 88 36 65 73 43 30 11 65 29 51 6 58 48 84 71 53 96 19 34 70 29 89 48 13 61 92 49 31 73 47 16 32 48 66 93 52 77 45 82 8 98 23 38 62 48 50 11 83 56 51 15 90 8 100 22 3 48 35 13 54 8 64 31 6 77 49 21 3 47 89 50 50 14 8 38 76 97 31 51 61 11 18 32 95 33 61 74 25 1 94 58 96 73 52 4 99 19 74 30 81 21 58 92 64 21 98 54 9 17 60 39 98 18 81 12 18 95 1 38 92 2 59 3 71 41 5 69 89 94 24 44 43 67 67 49 55 90 31 26 29 86 37 39 90 9 96 22 96 89 72 12 52 59 65 56 52 38 83 71 37 1 76 24 58 56 52 27 64 17 90 81 62 29 34 29 15 95 14 69 76 13 43 58 86 9 94 13 68 44 19 69 88 10 5 71 100 60 67 95 61 27 5 35 91 26 93 1 34 63 80 97 11 63 7 3 7 13 72 62 5 87 15 38 70 74 80 23 53 53 90 86 51 69 48 94 58 7 27 60 91 76 38 91 64 39 73 38 59 60 71 76 10 48 43 64 93 18 64 61 8 10 17 99 70 22 40 52 61 54 20 26 12 74 23 73 5 43 74 16 22 66 6 21 85 61 46 51 50 46 17 100 63 8 65 95 89 88 45 94 58 100 22 33 8 73 67 6 11 76 62 58 7 72 42 49 91 8 39 13 16 37 94 99 25 24 70 100 11 98 73 91 62 30 59 30 69 67 99 91 67 43 8 45 59 47 85 3 47 27 3 81 51 47 45 52 9 40 90 2 71 8 79 6 48 81 24 77 72 24 40 68 67 49 6 24 54 85 88 14 29 4 94 99 96 10 16 95 35 36 3 57 37 1 64 90 44 41 81 52 74 92 10 17 12 2 68 6 2 8 50 3 71 78 35 25 75 35 47 2 35 95 7 82 11 88 73 83 40 49 64 44 16 92 21 57 11 11 27 66 45 64 14 78 66 40 20 31 95 7 75 86 46 2 19 59 28 4 98 13 81 96 78 58 21 24 83 45 80 85 37 43 60 28 69 39 63 31 16 4 47 89 31 98 14 43 80 34 52 13 75 98 70 27 98 11 96 63 99 77 44 37 72 40 54 1 48 73 70 45 56 43 2 21 41 31 91 7 47 17 86 3 86 47 70 34 69 37 30 63 69 89 35 80 26 24 69 10 32 57 52 28 46 63 16 18 28 13 40 81 100 82 60 92 58 55 100 64 6 81 94 51 87 56 93 30 13 26 78 10 45 57 34 76 62 93 29 71 9 15 29 57 39 67 40 21 64 7 37 13 97 4 44 34 43 91 66 3 67 42 89 82 57 27 95 37 50 75 60 51 97 44 35 28 83 75 25 60 21 77 17 33 96 81 17 93 23 48 10 17 45 31 40 34 84 11 75 12 26 65 14 1 99 49 42 87 72 73 45 4 92 30 31 22 30 100 33 88 8 18 88 91 21 16 4 98 87 42 70 51 77 35 77 45 20 14 44 29 68 89 64 76 86 17 30 33 97 63 96 53 73 33 73 48 91 85 86 37 70 42 35 57 61 69 20 81 56 67 40 53 50 19 78 24 57 80 24 70 63 88 91 99 89 62 42 10 71 88 25 36 87 23 83 85 3 65 95 82 4 72 38 56 21 22 18 25 3 50 78 87 66 5 88 16 24 15 82 1 97 42 90 10 33 83 84 41 3 36 36 2 50 31',
    '3038',
    NULL,
    TRUE,
    10
),
(
    (SELECT id FROM problems WHERE slug = 'list-middle-value'),
    '5
10 20 30 40 50',
    '30',
    'The middle node of 5 nodes is 30.',
    FALSE,
    1
),
(
    (SELECT id FROM problems WHERE slug = 'list-middle-value'),
    '4
1 2 3 4',
    '3',
    'For 4 nodes, the two middle nodes are 2 and 3; return the second one (3).',
    FALSE,
    2
),
(
    (SELECT id FROM problems WHERE slug = 'list-middle-value'),
    '1
99',
    '99',
    NULL,
    TRUE,
    3
),
(
    (SELECT id FROM problems WHERE slug = 'list-middle-value'),
    '2
7 14',
    '14',
    NULL,
    TRUE,
    4
),
(
    (SELECT id FROM problems WHERE slug = 'list-middle-value'),
    '3
-5 0 5',
    '0',
    NULL,
    TRUE,
    5
),
(
    (SELECT id FROM problems WHERE slug = 'list-middle-value'),
    '6
11 22 33 44 55 66',
    '44',
    NULL,
    TRUE,
    6
),
(
    (SELECT id FROM problems WHERE slug = 'list-middle-value'),
    '7
3 1 4 1 5 9 2',
    '1',
    NULL,
    TRUE,
    7
),
(
    (SELECT id FROM problems WHERE slug = 'list-middle-value'),
    '8
8 7 6 5 4 3 2 1',
    '4',
    NULL,
    TRUE,
    8
),
(
    (SELECT id FROM problems WHERE slug = 'list-middle-value'),
    '101
40 -117 -495 -313 -67 287 179 -49 -337 426 -371 92 -126 174 -119 -118 396 -24 -249 -240 347 480 -9 -369 148 321 -234 -405 116 181 310 380 -375 -474 -182 477 16 -346 -74 260 -289 -56 331 -405 246 460 399 -289 163 273 -162 342 -30 184 -253 410 -376 -315 -360 -235 235 353 260 -251 -55 19 265 -412 197 397 116 -105 -181 26 -258 -212 -335 -311 -187 392 -273 -309 -306 -261 -47 -362 415 338 202 -394 231 -83 47 -154 -398 123 394 409 -332 169 81',
    '-162',
    NULL,
    TRUE,
    9
),
(
    (SELECT id FROM problems WHERE slug = 'list-middle-value'),
    '4000
1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26 27 28 29 30 31 32 33 34 35 36 37 38 39 40 41 42 43 44 45 46 47 48 49 50 51 52 53 54 55 56 57 58 59 60 61 62 63 64 65 66 67 68 69 70 71 72 73 74 75 76 77 78 79 80 81 82 83 84 85 86 87 88 89 90 91 92 93 94 95 96 97 98 99 100 101 102 103 104 105 106 107 108 109 110 111 112 113 114 115 116 117 118 119 120 121 122 123 124 125 126 127 128 129 130 131 132 133 134 135 136 137 138 139 140 141 142 143 144 145 146 147 148 149 150 151 152 153 154 155 156 157 158 159 160 161 162 163 164 165 166 167 168 169 170 171 172 173 174 175 176 177 178 179 180 181 182 183 184 185 186 187 188 189 190 191 192 193 194 195 196 197 198 199 200 201 202 203 204 205 206 207 208 209 210 211 212 213 214 215 216 217 218 219 220 221 222 223 224 225 226 227 228 229 230 231 232 233 234 235 236 237 238 239 240 241 242 243 244 245 246 247 248 249 250 251 252 253 254 255 256 257 258 259 260 261 262 263 264 265 266 267 268 269 270 271 272 273 274 275 276 277 278 279 280 281 282 283 284 285 286 287 288 289 290 291 292 293 294 295 296 297 298 299 300 301 302 303 304 305 306 307 308 309 310 311 312 313 314 315 316 317 318 319 320 321 322 323 324 325 326 327 328 329 330 331 332 333 334 335 336 337 338 339 340 341 342 343 344 345 346 347 348 349 350 351 352 353 354 355 356 357 358 359 360 361 362 363 364 365 366 367 368 369 370 371 372 373 374 375 376 377 378 379 380 381 382 383 384 385 386 387 388 389 390 391 392 393 394 395 396 397 398 399 400 401 402 403 404 405 406 407 408 409 410 411 412 413 414 415 416 417 418 419 420 421 422 423 424 425 426 427 428 429 430 431 432 433 434 435 436 437 438 439 440 441 442 443 444 445 446 447 448 449 450 451 452 453 454 455 456 457 458 459 460 461 462 463 464 465 466 467 468 469 470 471 472 473 474 475 476 477 478 479 480 481 482 483 484 485 486 487 488 489 490 491 492 493 494 495 496 497 498 499 500 501 502 503 504 505 506 507 508 509 510 511 512 513 514 515 516 517 518 519 520 521 522 523 524 525 526 527 528 529 530 531 532 533 534 535 536 537 538 539 540 541 542 543 544 545 546 547 548 549 550 551 552 553 554 555 556 557 558 559 560 561 562 563 564 565 566 567 568 569 570 571 572 573 574 575 576 577 578 579 580 581 582 583 584 585 586 587 588 589 590 591 592 593 594 595 596 597 598 599 600 601 602 603 604 605 606 607 608 609 610 611 612 613 614 615 616 617 618 619 620 621 622 623 624 625 626 627 628 629 630 631 632 633 634 635 636 637 638 639 640 641 642 643 644 645 646 647 648 649 650 651 652 653 654 655 656 657 658 659 660 661 662 663 664 665 666 667 668 669 670 671 672 673 674 675 676 677 678 679 680 681 682 683 684 685 686 687 688 689 690 691 692 693 694 695 696 697 698 699 700 701 702 703 704 705 706 707 708 709 710 711 712 713 714 715 716 717 718 719 720 721 722 723 724 725 726 727 728 729 730 731 732 733 734 735 736 737 738 739 740 741 742 743 744 745 746 747 748 749 750 751 752 753 754 755 756 757 758 759 760 761 762 763 764 765 766 767 768 769 770 771 772 773 774 775 776 777 778 779 780 781 782 783 784 785 786 787 788 789 790 791 792 793 794 795 796 797 798 799 800 801 802 803 804 805 806 807 808 809 810 811 812 813 814 815 816 817 818 819 820 821 822 823 824 825 826 827 828 829 830 831 832 833 834 835 836 837 838 839 840 841 842 843 844 845 846 847 848 849 850 851 852 853 854 855 856 857 858 859 860 861 862 863 864 865 866 867 868 869 870 871 872 873 874 875 876 877 878 879 880 881 882 883 884 885 886 887 888 889 890 891 892 893 894 895 896 897 898 899 900 901 902 903 904 905 906 907 908 909 910 911 912 913 914 915 916 917 918 919 920 921 922 923 924 925 926 927 928 929 930 931 932 933 934 935 936 937 938 939 940 941 942 943 944 945 946 947 948 949 950 951 952 953 954 955 956 957 958 959 960 961 962 963 964 965 966 967 968 969 970 971 972 973 974 975 976 977 978 979 980 981 982 983 984 985 986 987 988 989 990 991 992 993 994 995 996 997 998 999 1000 1001 1002 1003 1004 1005 1006 1007 1008 1009 1010 1011 1012 1013 1014 1015 1016 1017 1018 1019 1020 1021 1022 1023 1024 1025 1026 1027 1028 1029 1030 1031 1032 1033 1034 1035 1036 1037 1038 1039 1040 1041 1042 1043 1044 1045 1046 1047 1048 1049 1050 1051 1052 1053 1054 1055 1056 1057 1058 1059 1060 1061 1062 1063 1064 1065 1066 1067 1068 1069 1070 1071 1072 1073 1074 1075 1076 1077 1078 1079 1080 1081 1082 1083 1084 1085 1086 1087 1088 1089 1090 1091 1092 1093 1094 1095 1096 1097 1098 1099 1100 1101 1102 1103 1104 1105 1106 1107 1108 1109 1110 1111 1112 1113 1114 1115 1116 1117 1118 1119 1120 1121 1122 1123 1124 1125 1126 1127 1128 1129 1130 1131 1132 1133 1134 1135 1136 1137 1138 1139 1140 1141 1142 1143 1144 1145 1146 1147 1148 1149 1150 1151 1152 1153 1154 1155 1156 1157 1158 1159 1160 1161 1162 1163 1164 1165 1166 1167 1168 1169 1170 1171 1172 1173 1174 1175 1176 1177 1178 1179 1180 1181 1182 1183 1184 1185 1186 1187 1188 1189 1190 1191 1192 1193 1194 1195 1196 1197 1198 1199 1200 1201 1202 1203 1204 1205 1206 1207 1208 1209 1210 1211 1212 1213 1214 1215 1216 1217 1218 1219 1220 1221 1222 1223 1224 1225 1226 1227 1228 1229 1230 1231 1232 1233 1234 1235 1236 1237 1238 1239 1240 1241 1242 1243 1244 1245 1246 1247 1248 1249 1250 1251 1252 1253 1254 1255 1256 1257 1258 1259 1260 1261 1262 1263 1264 1265 1266 1267 1268 1269 1270 1271 1272 1273 1274 1275 1276 1277 1278 1279 1280 1281 1282 1283 1284 1285 1286 1287 1288 1289 1290 1291 1292 1293 1294 1295 1296 1297 1298 1299 1300 1301 1302 1303 1304 1305 1306 1307 1308 1309 1310 1311 1312 1313 1314 1315 1316 1317 1318 1319 1320 1321 1322 1323 1324 1325 1326 1327 1328 1329 1330 1331 1332 1333 1334 1335 1336 1337 1338 1339 1340 1341 1342 1343 1344 1345 1346 1347 1348 1349 1350 1351 1352 1353 1354 1355 1356 1357 1358 1359 1360 1361 1362 1363 1364 1365 1366 1367 1368 1369 1370 1371 1372 1373 1374 1375 1376 1377 1378 1379 1380 1381 1382 1383 1384 1385 1386 1387 1388 1389 1390 1391 1392 1393 1394 1395 1396 1397 1398 1399 1400 1401 1402 1403 1404 1405 1406 1407 1408 1409 1410 1411 1412 1413 1414 1415 1416 1417 1418 1419 1420 1421 1422 1423 1424 1425 1426 1427 1428 1429 1430 1431 1432 1433 1434 1435 1436 1437 1438 1439 1440 1441 1442 1443 1444 1445 1446 1447 1448 1449 1450 1451 1452 1453 1454 1455 1456 1457 1458 1459 1460 1461 1462 1463 1464 1465 1466 1467 1468 1469 1470 1471 1472 1473 1474 1475 1476 1477 1478 1479 1480 1481 1482 1483 1484 1485 1486 1487 1488 1489 1490 1491 1492 1493 1494 1495 1496 1497 1498 1499 1500 1501 1502 1503 1504 1505 1506 1507 1508 1509 1510 1511 1512 1513 1514 1515 1516 1517 1518 1519 1520 1521 1522 1523 1524 1525 1526 1527 1528 1529 1530 1531 1532 1533 1534 1535 1536 1537 1538 1539 1540 1541 1542 1543 1544 1545 1546 1547 1548 1549 1550 1551 1552 1553 1554 1555 1556 1557 1558 1559 1560 1561 1562 1563 1564 1565 1566 1567 1568 1569 1570 1571 1572 1573 1574 1575 1576 1577 1578 1579 1580 1581 1582 1583 1584 1585 1586 1587 1588 1589 1590 1591 1592 1593 1594 1595 1596 1597 1598 1599 1600 1601 1602 1603 1604 1605 1606 1607 1608 1609 1610 1611 1612 1613 1614 1615 1616 1617 1618 1619 1620 1621 1622 1623 1624 1625 1626 1627 1628 1629 1630 1631 1632 1633 1634 1635 1636 1637 1638 1639 1640 1641 1642 1643 1644 1645 1646 1647 1648 1649 1650 1651 1652 1653 1654 1655 1656 1657 1658 1659 1660 1661 1662 1663 1664 1665 1666 1667 1668 1669 1670 1671 1672 1673 1674 1675 1676 1677 1678 1679 1680 1681 1682 1683 1684 1685 1686 1687 1688 1689 1690 1691 1692 1693 1694 1695 1696 1697 1698 1699 1700 1701 1702 1703 1704 1705 1706 1707 1708 1709 1710 1711 1712 1713 1714 1715 1716 1717 1718 1719 1720 1721 1722 1723 1724 1725 1726 1727 1728 1729 1730 1731 1732 1733 1734 1735 1736 1737 1738 1739 1740 1741 1742 1743 1744 1745 1746 1747 1748 1749 1750 1751 1752 1753 1754 1755 1756 1757 1758 1759 1760 1761 1762 1763 1764 1765 1766 1767 1768 1769 1770 1771 1772 1773 1774 1775 1776 1777 1778 1779 1780 1781 1782 1783 1784 1785 1786 1787 1788 1789 1790 1791 1792 1793 1794 1795 1796 1797 1798 1799 1800 1801 1802 1803 1804 1805 1806 1807 1808 1809 1810 1811 1812 1813 1814 1815 1816 1817 1818 1819 1820 1821 1822 1823 1824 1825 1826 1827 1828 1829 1830 1831 1832 1833 1834 1835 1836 1837 1838 1839 1840 1841 1842 1843 1844 1845 1846 1847 1848 1849 1850 1851 1852 1853 1854 1855 1856 1857 1858 1859 1860 1861 1862 1863 1864 1865 1866 1867 1868 1869 1870 1871 1872 1873 1874 1875 1876 1877 1878 1879 1880 1881 1882 1883 1884 1885 1886 1887 1888 1889 1890 1891 1892 1893 1894 1895 1896 1897 1898 1899 1900 1901 1902 1903 1904 1905 1906 1907 1908 1909 1910 1911 1912 1913 1914 1915 1916 1917 1918 1919 1920 1921 1922 1923 1924 1925 1926 1927 1928 1929 1930 1931 1932 1933 1934 1935 1936 1937 1938 1939 1940 1941 1942 1943 1944 1945 1946 1947 1948 1949 1950 1951 1952 1953 1954 1955 1956 1957 1958 1959 1960 1961 1962 1963 1964 1965 1966 1967 1968 1969 1970 1971 1972 1973 1974 1975 1976 1977 1978 1979 1980 1981 1982 1983 1984 1985 1986 1987 1988 1989 1990 1991 1992 1993 1994 1995 1996 1997 1998 1999 2000 2001 2002 2003 2004 2005 2006 2007 2008 2009 2010 2011 2012 2013 2014 2015 2016 2017 2018 2019 2020 2021 2022 2023 2024 2025 2026 2027 2028 2029 2030 2031 2032 2033 2034 2035 2036 2037 2038 2039 2040 2041 2042 2043 2044 2045 2046 2047 2048 2049 2050 2051 2052 2053 2054 2055 2056 2057 2058 2059 2060 2061 2062 2063 2064 2065 2066 2067 2068 2069 2070 2071 2072 2073 2074 2075 2076 2077 2078 2079 2080 2081 2082 2083 2084 2085 2086 2087 2088 2089 2090 2091 2092 2093 2094 2095 2096 2097 2098 2099 2100 2101 2102 2103 2104 2105 2106 2107 2108 2109 2110 2111 2112 2113 2114 2115 2116 2117 2118 2119 2120 2121 2122 2123 2124 2125 2126 2127 2128 2129 2130 2131 2132 2133 2134 2135 2136 2137 2138 2139 2140 2141 2142 2143 2144 2145 2146 2147 2148 2149 2150 2151 2152 2153 2154 2155 2156 2157 2158 2159 2160 2161 2162 2163 2164 2165 2166 2167 2168 2169 2170 2171 2172 2173 2174 2175 2176 2177 2178 2179 2180 2181 2182 2183 2184 2185 2186 2187 2188 2189 2190 2191 2192 2193 2194 2195 2196 2197 2198 2199 2200 2201 2202 2203 2204 2205 2206 2207 2208 2209 2210 2211 2212 2213 2214 2215 2216 2217 2218 2219 2220 2221 2222 2223 2224 2225 2226 2227 2228 2229 2230 2231 2232 2233 2234 2235 2236 2237 2238 2239 2240 2241 2242 2243 2244 2245 2246 2247 2248 2249 2250 2251 2252 2253 2254 2255 2256 2257 2258 2259 2260 2261 2262 2263 2264 2265 2266 2267 2268 2269 2270 2271 2272 2273 2274 2275 2276 2277 2278 2279 2280 2281 2282 2283 2284 2285 2286 2287 2288 2289 2290 2291 2292 2293 2294 2295 2296 2297 2298 2299 2300 2301 2302 2303 2304 2305 2306 2307 2308 2309 2310 2311 2312 2313 2314 2315 2316 2317 2318 2319 2320 2321 2322 2323 2324 2325 2326 2327 2328 2329 2330 2331 2332 2333 2334 2335 2336 2337 2338 2339 2340 2341 2342 2343 2344 2345 2346 2347 2348 2349 2350 2351 2352 2353 2354 2355 2356 2357 2358 2359 2360 2361 2362 2363 2364 2365 2366 2367 2368 2369 2370 2371 2372 2373 2374 2375 2376 2377 2378 2379 2380 2381 2382 2383 2384 2385 2386 2387 2388 2389 2390 2391 2392 2393 2394 2395 2396 2397 2398 2399 2400 2401 2402 2403 2404 2405 2406 2407 2408 2409 2410 2411 2412 2413 2414 2415 2416 2417 2418 2419 2420 2421 2422 2423 2424 2425 2426 2427 2428 2429 2430 2431 2432 2433 2434 2435 2436 2437 2438 2439 2440 2441 2442 2443 2444 2445 2446 2447 2448 2449 2450 2451 2452 2453 2454 2455 2456 2457 2458 2459 2460 2461 2462 2463 2464 2465 2466 2467 2468 2469 2470 2471 2472 2473 2474 2475 2476 2477 2478 2479 2480 2481 2482 2483 2484 2485 2486 2487 2488 2489 2490 2491 2492 2493 2494 2495 2496 2497 2498 2499 2500 2501 2502 2503 2504 2505 2506 2507 2508 2509 2510 2511 2512 2513 2514 2515 2516 2517 2518 2519 2520 2521 2522 2523 2524 2525 2526 2527 2528 2529 2530 2531 2532 2533 2534 2535 2536 2537 2538 2539 2540 2541 2542 2543 2544 2545 2546 2547 2548 2549 2550 2551 2552 2553 2554 2555 2556 2557 2558 2559 2560 2561 2562 2563 2564 2565 2566 2567 2568 2569 2570 2571 2572 2573 2574 2575 2576 2577 2578 2579 2580 2581 2582 2583 2584 2585 2586 2587 2588 2589 2590 2591 2592 2593 2594 2595 2596 2597 2598 2599 2600 2601 2602 2603 2604 2605 2606 2607 2608 2609 2610 2611 2612 2613 2614 2615 2616 2617 2618 2619 2620 2621 2622 2623 2624 2625 2626 2627 2628 2629 2630 2631 2632 2633 2634 2635 2636 2637 2638 2639 2640 2641 2642 2643 2644 2645 2646 2647 2648 2649 2650 2651 2652 2653 2654 2655 2656 2657 2658 2659 2660 2661 2662 2663 2664 2665 2666 2667 2668 2669 2670 2671 2672 2673 2674 2675 2676 2677 2678 2679 2680 2681 2682 2683 2684 2685 2686 2687 2688 2689 2690 2691 2692 2693 2694 2695 2696 2697 2698 2699 2700 2701 2702 2703 2704 2705 2706 2707 2708 2709 2710 2711 2712 2713 2714 2715 2716 2717 2718 2719 2720 2721 2722 2723 2724 2725 2726 2727 2728 2729 2730 2731 2732 2733 2734 2735 2736 2737 2738 2739 2740 2741 2742 2743 2744 2745 2746 2747 2748 2749 2750 2751 2752 2753 2754 2755 2756 2757 2758 2759 2760 2761 2762 2763 2764 2765 2766 2767 2768 2769 2770 2771 2772 2773 2774 2775 2776 2777 2778 2779 2780 2781 2782 2783 2784 2785 2786 2787 2788 2789 2790 2791 2792 2793 2794 2795 2796 2797 2798 2799 2800 2801 2802 2803 2804 2805 2806 2807 2808 2809 2810 2811 2812 2813 2814 2815 2816 2817 2818 2819 2820 2821 2822 2823 2824 2825 2826 2827 2828 2829 2830 2831 2832 2833 2834 2835 2836 2837 2838 2839 2840 2841 2842 2843 2844 2845 2846 2847 2848 2849 2850 2851 2852 2853 2854 2855 2856 2857 2858 2859 2860 2861 2862 2863 2864 2865 2866 2867 2868 2869 2870 2871 2872 2873 2874 2875 2876 2877 2878 2879 2880 2881 2882 2883 2884 2885 2886 2887 2888 2889 2890 2891 2892 2893 2894 2895 2896 2897 2898 2899 2900 2901 2902 2903 2904 2905 2906 2907 2908 2909 2910 2911 2912 2913 2914 2915 2916 2917 2918 2919 2920 2921 2922 2923 2924 2925 2926 2927 2928 2929 2930 2931 2932 2933 2934 2935 2936 2937 2938 2939 2940 2941 2942 2943 2944 2945 2946 2947 2948 2949 2950 2951 2952 2953 2954 2955 2956 2957 2958 2959 2960 2961 2962 2963 2964 2965 2966 2967 2968 2969 2970 2971 2972 2973 2974 2975 2976 2977 2978 2979 2980 2981 2982 2983 2984 2985 2986 2987 2988 2989 2990 2991 2992 2993 2994 2995 2996 2997 2998 2999 3000 3001 3002 3003 3004 3005 3006 3007 3008 3009 3010 3011 3012 3013 3014 3015 3016 3017 3018 3019 3020 3021 3022 3023 3024 3025 3026 3027 3028 3029 3030 3031 3032 3033 3034 3035 3036 3037 3038 3039 3040 3041 3042 3043 3044 3045 3046 3047 3048 3049 3050 3051 3052 3053 3054 3055 3056 3057 3058 3059 3060 3061 3062 3063 3064 3065 3066 3067 3068 3069 3070 3071 3072 3073 3074 3075 3076 3077 3078 3079 3080 3081 3082 3083 3084 3085 3086 3087 3088 3089 3090 3091 3092 3093 3094 3095 3096 3097 3098 3099 3100 3101 3102 3103 3104 3105 3106 3107 3108 3109 3110 3111 3112 3113 3114 3115 3116 3117 3118 3119 3120 3121 3122 3123 3124 3125 3126 3127 3128 3129 3130 3131 3132 3133 3134 3135 3136 3137 3138 3139 3140 3141 3142 3143 3144 3145 3146 3147 3148 3149 3150 3151 3152 3153 3154 3155 3156 3157 3158 3159 3160 3161 3162 3163 3164 3165 3166 3167 3168 3169 3170 3171 3172 3173 3174 3175 3176 3177 3178 3179 3180 3181 3182 3183 3184 3185 3186 3187 3188 3189 3190 3191 3192 3193 3194 3195 3196 3197 3198 3199 3200 3201 3202 3203 3204 3205 3206 3207 3208 3209 3210 3211 3212 3213 3214 3215 3216 3217 3218 3219 3220 3221 3222 3223 3224 3225 3226 3227 3228 3229 3230 3231 3232 3233 3234 3235 3236 3237 3238 3239 3240 3241 3242 3243 3244 3245 3246 3247 3248 3249 3250 3251 3252 3253 3254 3255 3256 3257 3258 3259 3260 3261 3262 3263 3264 3265 3266 3267 3268 3269 3270 3271 3272 3273 3274 3275 3276 3277 3278 3279 3280 3281 3282 3283 3284 3285 3286 3287 3288 3289 3290 3291 3292 3293 3294 3295 3296 3297 3298 3299 3300 3301 3302 3303 3304 3305 3306 3307 3308 3309 3310 3311 3312 3313 3314 3315 3316 3317 3318 3319 3320 3321 3322 3323 3324 3325 3326 3327 3328 3329 3330 3331 3332 3333 3334 3335 3336 3337 3338 3339 3340 3341 3342 3343 3344 3345 3346 3347 3348 3349 3350 3351 3352 3353 3354 3355 3356 3357 3358 3359 3360 3361 3362 3363 3364 3365 3366 3367 3368 3369 3370 3371 3372 3373 3374 3375 3376 3377 3378 3379 3380 3381 3382 3383 3384 3385 3386 3387 3388 3389 3390 3391 3392 3393 3394 3395 3396 3397 3398 3399 3400 3401 3402 3403 3404 3405 3406 3407 3408 3409 3410 3411 3412 3413 3414 3415 3416 3417 3418 3419 3420 3421 3422 3423 3424 3425 3426 3427 3428 3429 3430 3431 3432 3433 3434 3435 3436 3437 3438 3439 3440 3441 3442 3443 3444 3445 3446 3447 3448 3449 3450 3451 3452 3453 3454 3455 3456 3457 3458 3459 3460 3461 3462 3463 3464 3465 3466 3467 3468 3469 3470 3471 3472 3473 3474 3475 3476 3477 3478 3479 3480 3481 3482 3483 3484 3485 3486 3487 3488 3489 3490 3491 3492 3493 3494 3495 3496 3497 3498 3499 3500 3501 3502 3503 3504 3505 3506 3507 3508 3509 3510 3511 3512 3513 3514 3515 3516 3517 3518 3519 3520 3521 3522 3523 3524 3525 3526 3527 3528 3529 3530 3531 3532 3533 3534 3535 3536 3537 3538 3539 3540 3541 3542 3543 3544 3545 3546 3547 3548 3549 3550 3551 3552 3553 3554 3555 3556 3557 3558 3559 3560 3561 3562 3563 3564 3565 3566 3567 3568 3569 3570 3571 3572 3573 3574 3575 3576 3577 3578 3579 3580 3581 3582 3583 3584 3585 3586 3587 3588 3589 3590 3591 3592 3593 3594 3595 3596 3597 3598 3599 3600 3601 3602 3603 3604 3605 3606 3607 3608 3609 3610 3611 3612 3613 3614 3615 3616 3617 3618 3619 3620 3621 3622 3623 3624 3625 3626 3627 3628 3629 3630 3631 3632 3633 3634 3635 3636 3637 3638 3639 3640 3641 3642 3643 3644 3645 3646 3647 3648 3649 3650 3651 3652 3653 3654 3655 3656 3657 3658 3659 3660 3661 3662 3663 3664 3665 3666 3667 3668 3669 3670 3671 3672 3673 3674 3675 3676 3677 3678 3679 3680 3681 3682 3683 3684 3685 3686 3687 3688 3689 3690 3691 3692 3693 3694 3695 3696 3697 3698 3699 3700 3701 3702 3703 3704 3705 3706 3707 3708 3709 3710 3711 3712 3713 3714 3715 3716 3717 3718 3719 3720 3721 3722 3723 3724 3725 3726 3727 3728 3729 3730 3731 3732 3733 3734 3735 3736 3737 3738 3739 3740 3741 3742 3743 3744 3745 3746 3747 3748 3749 3750 3751 3752 3753 3754 3755 3756 3757 3758 3759 3760 3761 3762 3763 3764 3765 3766 3767 3768 3769 3770 3771 3772 3773 3774 3775 3776 3777 3778 3779 3780 3781 3782 3783 3784 3785 3786 3787 3788 3789 3790 3791 3792 3793 3794 3795 3796 3797 3798 3799 3800 3801 3802 3803 3804 3805 3806 3807 3808 3809 3810 3811 3812 3813 3814 3815 3816 3817 3818 3819 3820 3821 3822 3823 3824 3825 3826 3827 3828 3829 3830 3831 3832 3833 3834 3835 3836 3837 3838 3839 3840 3841 3842 3843 3844 3845 3846 3847 3848 3849 3850 3851 3852 3853 3854 3855 3856 3857 3858 3859 3860 3861 3862 3863 3864 3865 3866 3867 3868 3869 3870 3871 3872 3873 3874 3875 3876 3877 3878 3879 3880 3881 3882 3883 3884 3885 3886 3887 3888 3889 3890 3891 3892 3893 3894 3895 3896 3897 3898 3899 3900 3901 3902 3903 3904 3905 3906 3907 3908 3909 3910 3911 3912 3913 3914 3915 3916 3917 3918 3919 3920 3921 3922 3923 3924 3925 3926 3927 3928 3929 3930 3931 3932 3933 3934 3935 3936 3937 3938 3939 3940 3941 3942 3943 3944 3945 3946 3947 3948 3949 3950 3951 3952 3953 3954 3955 3956 3957 3958 3959 3960 3961 3962 3963 3964 3965 3966 3967 3968 3969 3970 3971 3972 3973 3974 3975 3976 3977 3978 3979 3980 3981 3982 3983 3984 3985 3986 3987 3988 3989 3990 3991 3992 3993 3994 3995 3996 3997 3998 3999 4000',
    '2001',
    NULL,
    TRUE,
    10
),
(
    (SELECT id FROM problems WHERE slug = 'reverse-list-segment'),
    '5 2 4
1 2 3 4 5',
    '1 4 3 2 5',
    'Reversing positions 2..4 turns [1,2,3,4,5] into [1,4,3,2,5].',
    FALSE,
    1
),
(
    (SELECT id FROM problems WHERE slug = 'reverse-list-segment'),
    '3 1 3
10 20 30',
    '30 20 10',
    'Reversing the entire list gives [30,20,10].',
    FALSE,
    2
),
(
    (SELECT id FROM problems WHERE slug = 'reverse-list-segment'),
    '1 1 1
42',
    '42',
    NULL,
    TRUE,
    3
),
(
    (SELECT id FROM problems WHERE slug = 'reverse-list-segment'),
    '4 2 2
1 2 3 4',
    '1 2 3 4',
    NULL,
    TRUE,
    4
),
(
    (SELECT id FROM problems WHERE slug = 'reverse-list-segment'),
    '4 1 2
1 2 3 4',
    '2 1 3 4',
    NULL,
    TRUE,
    5
),
(
    (SELECT id FROM problems WHERE slug = 'reverse-list-segment'),
    '4 3 4
1 2 3 4',
    '1 2 4 3',
    NULL,
    TRUE,
    6
),
(
    (SELECT id FROM problems WHERE slug = 'reverse-list-segment'),
    '6 1 5
9 8 7 6 5 4',
    '5 6 7 8 9 4',
    NULL,
    TRUE,
    7
),
(
    (SELECT id FROM problems WHERE slug = 'reverse-list-segment'),
    '5 2 5
-1 -2 -3 -4 -5',
    '-1 -5 -4 -3 -2',
    NULL,
    TRUE,
    8
),
(
    (SELECT id FROM problems WHERE slug = 'reverse-list-segment'),
    '80 15 65
67 -90 -55 -8 57 11 -92 26 -38 -80 -85 54 -93 100 -66 64 8 -46 -4 -21 41 66 -52 44 48 8 20 89 -48 11 2 -80 -93 97 -98 -61 -30 30 -27 95 -94 40 62 11 27 -76 99 82 -28 11 -43 59 25 84 14 48 -24 47 -67 -73 31 -69 -94 6 74 -75 -20 30 76 -74 -18 70 67 -3 5 83 -37 -70 42 -19',
    '67 -90 -55 -8 57 11 -92 26 -38 -80 -85 54 -93 100 74 6 -94 -69 31 -73 -67 47 -24 48 14 84 25 59 -43 11 -28 82 99 -76 27 11 62 40 -94 95 -27 30 -30 -61 -98 97 -93 -80 2 11 -48 89 20 8 48 44 -52 66 41 -21 -4 -46 8 64 -66 -75 -20 30 76 -74 -18 70 67 -3 5 83 -37 -70 42 -19',
    NULL,
    TRUE,
    9
),
(
    (SELECT id FROM problems WHERE slug = 'reverse-list-segment'),
    '2000 250 1750
1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26 27 28 29 30 31 32 33 34 35 36 37 38 39 40 41 42 43 44 45 46 47 48 49 50 51 52 53 54 55 56 57 58 59 60 61 62 63 64 65 66 67 68 69 70 71 72 73 74 75 76 77 78 79 80 81 82 83 84 85 86 87 88 89 90 91 92 93 94 95 96 97 98 99 100 101 102 103 104 105 106 107 108 109 110 111 112 113 114 115 116 117 118 119 120 121 122 123 124 125 126 127 128 129 130 131 132 133 134 135 136 137 138 139 140 141 142 143 144 145 146 147 148 149 150 151 152 153 154 155 156 157 158 159 160 161 162 163 164 165 166 167 168 169 170 171 172 173 174 175 176 177 178 179 180 181 182 183 184 185 186 187 188 189 190 191 192 193 194 195 196 197 198 199 200 201 202 203 204 205 206 207 208 209 210 211 212 213 214 215 216 217 218 219 220 221 222 223 224 225 226 227 228 229 230 231 232 233 234 235 236 237 238 239 240 241 242 243 244 245 246 247 248 249 250 251 252 253 254 255 256 257 258 259 260 261 262 263 264 265 266 267 268 269 270 271 272 273 274 275 276 277 278 279 280 281 282 283 284 285 286 287 288 289 290 291 292 293 294 295 296 297 298 299 300 301 302 303 304 305 306 307 308 309 310 311 312 313 314 315 316 317 318 319 320 321 322 323 324 325 326 327 328 329 330 331 332 333 334 335 336 337 338 339 340 341 342 343 344 345 346 347 348 349 350 351 352 353 354 355 356 357 358 359 360 361 362 363 364 365 366 367 368 369 370 371 372 373 374 375 376 377 378 379 380 381 382 383 384 385 386 387 388 389 390 391 392 393 394 395 396 397 398 399 400 401 402 403 404 405 406 407 408 409 410 411 412 413 414 415 416 417 418 419 420 421 422 423 424 425 426 427 428 429 430 431 432 433 434 435 436 437 438 439 440 441 442 443 444 445 446 447 448 449 450 451 452 453 454 455 456 457 458 459 460 461 462 463 464 465 466 467 468 469 470 471 472 473 474 475 476 477 478 479 480 481 482 483 484 485 486 487 488 489 490 491 492 493 494 495 496 497 498 499 500 501 502 503 504 505 506 507 508 509 510 511 512 513 514 515 516 517 518 519 520 521 522 523 524 525 526 527 528 529 530 531 532 533 534 535 536 537 538 539 540 541 542 543 544 545 546 547 548 549 550 551 552 553 554 555 556 557 558 559 560 561 562 563 564 565 566 567 568 569 570 571 572 573 574 575 576 577 578 579 580 581 582 583 584 585 586 587 588 589 590 591 592 593 594 595 596 597 598 599 600 601 602 603 604 605 606 607 608 609 610 611 612 613 614 615 616 617 618 619 620 621 622 623 624 625 626 627 628 629 630 631 632 633 634 635 636 637 638 639 640 641 642 643 644 645 646 647 648 649 650 651 652 653 654 655 656 657 658 659 660 661 662 663 664 665 666 667 668 669 670 671 672 673 674 675 676 677 678 679 680 681 682 683 684 685 686 687 688 689 690 691 692 693 694 695 696 697 698 699 700 701 702 703 704 705 706 707 708 709 710 711 712 713 714 715 716 717 718 719 720 721 722 723 724 725 726 727 728 729 730 731 732 733 734 735 736 737 738 739 740 741 742 743 744 745 746 747 748 749 750 751 752 753 754 755 756 757 758 759 760 761 762 763 764 765 766 767 768 769 770 771 772 773 774 775 776 777 778 779 780 781 782 783 784 785 786 787 788 789 790 791 792 793 794 795 796 797 798 799 800 801 802 803 804 805 806 807 808 809 810 811 812 813 814 815 816 817 818 819 820 821 822 823 824 825 826 827 828 829 830 831 832 833 834 835 836 837 838 839 840 841 842 843 844 845 846 847 848 849 850 851 852 853 854 855 856 857 858 859 860 861 862 863 864 865 866 867 868 869 870 871 872 873 874 875 876 877 878 879 880 881 882 883 884 885 886 887 888 889 890 891 892 893 894 895 896 897 898 899 900 901 902 903 904 905 906 907 908 909 910 911 912 913 914 915 916 917 918 919 920 921 922 923 924 925 926 927 928 929 930 931 932 933 934 935 936 937 938 939 940 941 942 943 944 945 946 947 948 949 950 951 952 953 954 955 956 957 958 959 960 961 962 963 964 965 966 967 968 969 970 971 972 973 974 975 976 977 978 979 980 981 982 983 984 985 986 987 988 989 990 991 992 993 994 995 996 997 998 999 1000 1001 1002 1003 1004 1005 1006 1007 1008 1009 1010 1011 1012 1013 1014 1015 1016 1017 1018 1019 1020 1021 1022 1023 1024 1025 1026 1027 1028 1029 1030 1031 1032 1033 1034 1035 1036 1037 1038 1039 1040 1041 1042 1043 1044 1045 1046 1047 1048 1049 1050 1051 1052 1053 1054 1055 1056 1057 1058 1059 1060 1061 1062 1063 1064 1065 1066 1067 1068 1069 1070 1071 1072 1073 1074 1075 1076 1077 1078 1079 1080 1081 1082 1083 1084 1085 1086 1087 1088 1089 1090 1091 1092 1093 1094 1095 1096 1097 1098 1099 1100 1101 1102 1103 1104 1105 1106 1107 1108 1109 1110 1111 1112 1113 1114 1115 1116 1117 1118 1119 1120 1121 1122 1123 1124 1125 1126 1127 1128 1129 1130 1131 1132 1133 1134 1135 1136 1137 1138 1139 1140 1141 1142 1143 1144 1145 1146 1147 1148 1149 1150 1151 1152 1153 1154 1155 1156 1157 1158 1159 1160 1161 1162 1163 1164 1165 1166 1167 1168 1169 1170 1171 1172 1173 1174 1175 1176 1177 1178 1179 1180 1181 1182 1183 1184 1185 1186 1187 1188 1189 1190 1191 1192 1193 1194 1195 1196 1197 1198 1199 1200 1201 1202 1203 1204 1205 1206 1207 1208 1209 1210 1211 1212 1213 1214 1215 1216 1217 1218 1219 1220 1221 1222 1223 1224 1225 1226 1227 1228 1229 1230 1231 1232 1233 1234 1235 1236 1237 1238 1239 1240 1241 1242 1243 1244 1245 1246 1247 1248 1249 1250 1251 1252 1253 1254 1255 1256 1257 1258 1259 1260 1261 1262 1263 1264 1265 1266 1267 1268 1269 1270 1271 1272 1273 1274 1275 1276 1277 1278 1279 1280 1281 1282 1283 1284 1285 1286 1287 1288 1289 1290 1291 1292 1293 1294 1295 1296 1297 1298 1299 1300 1301 1302 1303 1304 1305 1306 1307 1308 1309 1310 1311 1312 1313 1314 1315 1316 1317 1318 1319 1320 1321 1322 1323 1324 1325 1326 1327 1328 1329 1330 1331 1332 1333 1334 1335 1336 1337 1338 1339 1340 1341 1342 1343 1344 1345 1346 1347 1348 1349 1350 1351 1352 1353 1354 1355 1356 1357 1358 1359 1360 1361 1362 1363 1364 1365 1366 1367 1368 1369 1370 1371 1372 1373 1374 1375 1376 1377 1378 1379 1380 1381 1382 1383 1384 1385 1386 1387 1388 1389 1390 1391 1392 1393 1394 1395 1396 1397 1398 1399 1400 1401 1402 1403 1404 1405 1406 1407 1408 1409 1410 1411 1412 1413 1414 1415 1416 1417 1418 1419 1420 1421 1422 1423 1424 1425 1426 1427 1428 1429 1430 1431 1432 1433 1434 1435 1436 1437 1438 1439 1440 1441 1442 1443 1444 1445 1446 1447 1448 1449 1450 1451 1452 1453 1454 1455 1456 1457 1458 1459 1460 1461 1462 1463 1464 1465 1466 1467 1468 1469 1470 1471 1472 1473 1474 1475 1476 1477 1478 1479 1480 1481 1482 1483 1484 1485 1486 1487 1488 1489 1490 1491 1492 1493 1494 1495 1496 1497 1498 1499 1500 1501 1502 1503 1504 1505 1506 1507 1508 1509 1510 1511 1512 1513 1514 1515 1516 1517 1518 1519 1520 1521 1522 1523 1524 1525 1526 1527 1528 1529 1530 1531 1532 1533 1534 1535 1536 1537 1538 1539 1540 1541 1542 1543 1544 1545 1546 1547 1548 1549 1550 1551 1552 1553 1554 1555 1556 1557 1558 1559 1560 1561 1562 1563 1564 1565 1566 1567 1568 1569 1570 1571 1572 1573 1574 1575 1576 1577 1578 1579 1580 1581 1582 1583 1584 1585 1586 1587 1588 1589 1590 1591 1592 1593 1594 1595 1596 1597 1598 1599 1600 1601 1602 1603 1604 1605 1606 1607 1608 1609 1610 1611 1612 1613 1614 1615 1616 1617 1618 1619 1620 1621 1622 1623 1624 1625 1626 1627 1628 1629 1630 1631 1632 1633 1634 1635 1636 1637 1638 1639 1640 1641 1642 1643 1644 1645 1646 1647 1648 1649 1650 1651 1652 1653 1654 1655 1656 1657 1658 1659 1660 1661 1662 1663 1664 1665 1666 1667 1668 1669 1670 1671 1672 1673 1674 1675 1676 1677 1678 1679 1680 1681 1682 1683 1684 1685 1686 1687 1688 1689 1690 1691 1692 1693 1694 1695 1696 1697 1698 1699 1700 1701 1702 1703 1704 1705 1706 1707 1708 1709 1710 1711 1712 1713 1714 1715 1716 1717 1718 1719 1720 1721 1722 1723 1724 1725 1726 1727 1728 1729 1730 1731 1732 1733 1734 1735 1736 1737 1738 1739 1740 1741 1742 1743 1744 1745 1746 1747 1748 1749 1750 1751 1752 1753 1754 1755 1756 1757 1758 1759 1760 1761 1762 1763 1764 1765 1766 1767 1768 1769 1770 1771 1772 1773 1774 1775 1776 1777 1778 1779 1780 1781 1782 1783 1784 1785 1786 1787 1788 1789 1790 1791 1792 1793 1794 1795 1796 1797 1798 1799 1800 1801 1802 1803 1804 1805 1806 1807 1808 1809 1810 1811 1812 1813 1814 1815 1816 1817 1818 1819 1820 1821 1822 1823 1824 1825 1826 1827 1828 1829 1830 1831 1832 1833 1834 1835 1836 1837 1838 1839 1840 1841 1842 1843 1844 1845 1846 1847 1848 1849 1850 1851 1852 1853 1854 1855 1856 1857 1858 1859 1860 1861 1862 1863 1864 1865 1866 1867 1868 1869 1870 1871 1872 1873 1874 1875 1876 1877 1878 1879 1880 1881 1882 1883 1884 1885 1886 1887 1888 1889 1890 1891 1892 1893 1894 1895 1896 1897 1898 1899 1900 1901 1902 1903 1904 1905 1906 1907 1908 1909 1910 1911 1912 1913 1914 1915 1916 1917 1918 1919 1920 1921 1922 1923 1924 1925 1926 1927 1928 1929 1930 1931 1932 1933 1934 1935 1936 1937 1938 1939 1940 1941 1942 1943 1944 1945 1946 1947 1948 1949 1950 1951 1952 1953 1954 1955 1956 1957 1958 1959 1960 1961 1962 1963 1964 1965 1966 1967 1968 1969 1970 1971 1972 1973 1974 1975 1976 1977 1978 1979 1980 1981 1982 1983 1984 1985 1986 1987 1988 1989 1990 1991 1992 1993 1994 1995 1996 1997 1998 1999 2000',
    '1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26 27 28 29 30 31 32 33 34 35 36 37 38 39 40 41 42 43 44 45 46 47 48 49 50 51 52 53 54 55 56 57 58 59 60 61 62 63 64 65 66 67 68 69 70 71 72 73 74 75 76 77 78 79 80 81 82 83 84 85 86 87 88 89 90 91 92 93 94 95 96 97 98 99 100 101 102 103 104 105 106 107 108 109 110 111 112 113 114 115 116 117 118 119 120 121 122 123 124 125 126 127 128 129 130 131 132 133 134 135 136 137 138 139 140 141 142 143 144 145 146 147 148 149 150 151 152 153 154 155 156 157 158 159 160 161 162 163 164 165 166 167 168 169 170 171 172 173 174 175 176 177 178 179 180 181 182 183 184 185 186 187 188 189 190 191 192 193 194 195 196 197 198 199 200 201 202 203 204 205 206 207 208 209 210 211 212 213 214 215 216 217 218 219 220 221 222 223 224 225 226 227 228 229 230 231 232 233 234 235 236 237 238 239 240 241 242 243 244 245 246 247 248 249 1750 1749 1748 1747 1746 1745 1744 1743 1742 1741 1740 1739 1738 1737 1736 1735 1734 1733 1732 1731 1730 1729 1728 1727 1726 1725 1724 1723 1722 1721 1720 1719 1718 1717 1716 1715 1714 1713 1712 1711 1710 1709 1708 1707 1706 1705 1704 1703 1702 1701 1700 1699 1698 1697 1696 1695 1694 1693 1692 1691 1690 1689 1688 1687 1686 1685 1684 1683 1682 1681 1680 1679 1678 1677 1676 1675 1674 1673 1672 1671 1670 1669 1668 1667 1666 1665 1664 1663 1662 1661 1660 1659 1658 1657 1656 1655 1654 1653 1652 1651 1650 1649 1648 1647 1646 1645 1644 1643 1642 1641 1640 1639 1638 1637 1636 1635 1634 1633 1632 1631 1630 1629 1628 1627 1626 1625 1624 1623 1622 1621 1620 1619 1618 1617 1616 1615 1614 1613 1612 1611 1610 1609 1608 1607 1606 1605 1604 1603 1602 1601 1600 1599 1598 1597 1596 1595 1594 1593 1592 1591 1590 1589 1588 1587 1586 1585 1584 1583 1582 1581 1580 1579 1578 1577 1576 1575 1574 1573 1572 1571 1570 1569 1568 1567 1566 1565 1564 1563 1562 1561 1560 1559 1558 1557 1556 1555 1554 1553 1552 1551 1550 1549 1548 1547 1546 1545 1544 1543 1542 1541 1540 1539 1538 1537 1536 1535 1534 1533 1532 1531 1530 1529 1528 1527 1526 1525 1524 1523 1522 1521 1520 1519 1518 1517 1516 1515 1514 1513 1512 1511 1510 1509 1508 1507 1506 1505 1504 1503 1502 1501 1500 1499 1498 1497 1496 1495 1494 1493 1492 1491 1490 1489 1488 1487 1486 1485 1484 1483 1482 1481 1480 1479 1478 1477 1476 1475 1474 1473 1472 1471 1470 1469 1468 1467 1466 1465 1464 1463 1462 1461 1460 1459 1458 1457 1456 1455 1454 1453 1452 1451 1450 1449 1448 1447 1446 1445 1444 1443 1442 1441 1440 1439 1438 1437 1436 1435 1434 1433 1432 1431 1430 1429 1428 1427 1426 1425 1424 1423 1422 1421 1420 1419 1418 1417 1416 1415 1414 1413 1412 1411 1410 1409 1408 1407 1406 1405 1404 1403 1402 1401 1400 1399 1398 1397 1396 1395 1394 1393 1392 1391 1390 1389 1388 1387 1386 1385 1384 1383 1382 1381 1380 1379 1378 1377 1376 1375 1374 1373 1372 1371 1370 1369 1368 1367 1366 1365 1364 1363 1362 1361 1360 1359 1358 1357 1356 1355 1354 1353 1352 1351 1350 1349 1348 1347 1346 1345 1344 1343 1342 1341 1340 1339 1338 1337 1336 1335 1334 1333 1332 1331 1330 1329 1328 1327 1326 1325 1324 1323 1322 1321 1320 1319 1318 1317 1316 1315 1314 1313 1312 1311 1310 1309 1308 1307 1306 1305 1304 1303 1302 1301 1300 1299 1298 1297 1296 1295 1294 1293 1292 1291 1290 1289 1288 1287 1286 1285 1284 1283 1282 1281 1280 1279 1278 1277 1276 1275 1274 1273 1272 1271 1270 1269 1268 1267 1266 1265 1264 1263 1262 1261 1260 1259 1258 1257 1256 1255 1254 1253 1252 1251 1250 1249 1248 1247 1246 1245 1244 1243 1242 1241 1240 1239 1238 1237 1236 1235 1234 1233 1232 1231 1230 1229 1228 1227 1226 1225 1224 1223 1222 1221 1220 1219 1218 1217 1216 1215 1214 1213 1212 1211 1210 1209 1208 1207 1206 1205 1204 1203 1202 1201 1200 1199 1198 1197 1196 1195 1194 1193 1192 1191 1190 1189 1188 1187 1186 1185 1184 1183 1182 1181 1180 1179 1178 1177 1176 1175 1174 1173 1172 1171 1170 1169 1168 1167 1166 1165 1164 1163 1162 1161 1160 1159 1158 1157 1156 1155 1154 1153 1152 1151 1150 1149 1148 1147 1146 1145 1144 1143 1142 1141 1140 1139 1138 1137 1136 1135 1134 1133 1132 1131 1130 1129 1128 1127 1126 1125 1124 1123 1122 1121 1120 1119 1118 1117 1116 1115 1114 1113 1112 1111 1110 1109 1108 1107 1106 1105 1104 1103 1102 1101 1100 1099 1098 1097 1096 1095 1094 1093 1092 1091 1090 1089 1088 1087 1086 1085 1084 1083 1082 1081 1080 1079 1078 1077 1076 1075 1074 1073 1072 1071 1070 1069 1068 1067 1066 1065 1064 1063 1062 1061 1060 1059 1058 1057 1056 1055 1054 1053 1052 1051 1050 1049 1048 1047 1046 1045 1044 1043 1042 1041 1040 1039 1038 1037 1036 1035 1034 1033 1032 1031 1030 1029 1028 1027 1026 1025 1024 1023 1022 1021 1020 1019 1018 1017 1016 1015 1014 1013 1012 1011 1010 1009 1008 1007 1006 1005 1004 1003 1002 1001 1000 999 998 997 996 995 994 993 992 991 990 989 988 987 986 985 984 983 982 981 980 979 978 977 976 975 974 973 972 971 970 969 968 967 966 965 964 963 962 961 960 959 958 957 956 955 954 953 952 951 950 949 948 947 946 945 944 943 942 941 940 939 938 937 936 935 934 933 932 931 930 929 928 927 926 925 924 923 922 921 920 919 918 917 916 915 914 913 912 911 910 909 908 907 906 905 904 903 902 901 900 899 898 897 896 895 894 893 892 891 890 889 888 887 886 885 884 883 882 881 880 879 878 877 876 875 874 873 872 871 870 869 868 867 866 865 864 863 862 861 860 859 858 857 856 855 854 853 852 851 850 849 848 847 846 845 844 843 842 841 840 839 838 837 836 835 834 833 832 831 830 829 828 827 826 825 824 823 822 821 820 819 818 817 816 815 814 813 812 811 810 809 808 807 806 805 804 803 802 801 800 799 798 797 796 795 794 793 792 791 790 789 788 787 786 785 784 783 782 781 780 779 778 777 776 775 774 773 772 771 770 769 768 767 766 765 764 763 762 761 760 759 758 757 756 755 754 753 752 751 750 749 748 747 746 745 744 743 742 741 740 739 738 737 736 735 734 733 732 731 730 729 728 727 726 725 724 723 722 721 720 719 718 717 716 715 714 713 712 711 710 709 708 707 706 705 704 703 702 701 700 699 698 697 696 695 694 693 692 691 690 689 688 687 686 685 684 683 682 681 680 679 678 677 676 675 674 673 672 671 670 669 668 667 666 665 664 663 662 661 660 659 658 657 656 655 654 653 652 651 650 649 648 647 646 645 644 643 642 641 640 639 638 637 636 635 634 633 632 631 630 629 628 627 626 625 624 623 622 621 620 619 618 617 616 615 614 613 612 611 610 609 608 607 606 605 604 603 602 601 600 599 598 597 596 595 594 593 592 591 590 589 588 587 586 585 584 583 582 581 580 579 578 577 576 575 574 573 572 571 570 569 568 567 566 565 564 563 562 561 560 559 558 557 556 555 554 553 552 551 550 549 548 547 546 545 544 543 542 541 540 539 538 537 536 535 534 533 532 531 530 529 528 527 526 525 524 523 522 521 520 519 518 517 516 515 514 513 512 511 510 509 508 507 506 505 504 503 502 501 500 499 498 497 496 495 494 493 492 491 490 489 488 487 486 485 484 483 482 481 480 479 478 477 476 475 474 473 472 471 470 469 468 467 466 465 464 463 462 461 460 459 458 457 456 455 454 453 452 451 450 449 448 447 446 445 444 443 442 441 440 439 438 437 436 435 434 433 432 431 430 429 428 427 426 425 424 423 422 421 420 419 418 417 416 415 414 413 412 411 410 409 408 407 406 405 404 403 402 401 400 399 398 397 396 395 394 393 392 391 390 389 388 387 386 385 384 383 382 381 380 379 378 377 376 375 374 373 372 371 370 369 368 367 366 365 364 363 362 361 360 359 358 357 356 355 354 353 352 351 350 349 348 347 346 345 344 343 342 341 340 339 338 337 336 335 334 333 332 331 330 329 328 327 326 325 324 323 322 321 320 319 318 317 316 315 314 313 312 311 310 309 308 307 306 305 304 303 302 301 300 299 298 297 296 295 294 293 292 291 290 289 288 287 286 285 284 283 282 281 280 279 278 277 276 275 274 273 272 271 270 269 268 267 266 265 264 263 262 261 260 259 258 257 256 255 254 253 252 251 250 1751 1752 1753 1754 1755 1756 1757 1758 1759 1760 1761 1762 1763 1764 1765 1766 1767 1768 1769 1770 1771 1772 1773 1774 1775 1776 1777 1778 1779 1780 1781 1782 1783 1784 1785 1786 1787 1788 1789 1790 1791 1792 1793 1794 1795 1796 1797 1798 1799 1800 1801 1802 1803 1804 1805 1806 1807 1808 1809 1810 1811 1812 1813 1814 1815 1816 1817 1818 1819 1820 1821 1822 1823 1824 1825 1826 1827 1828 1829 1830 1831 1832 1833 1834 1835 1836 1837 1838 1839 1840 1841 1842 1843 1844 1845 1846 1847 1848 1849 1850 1851 1852 1853 1854 1855 1856 1857 1858 1859 1860 1861 1862 1863 1864 1865 1866 1867 1868 1869 1870 1871 1872 1873 1874 1875 1876 1877 1878 1879 1880 1881 1882 1883 1884 1885 1886 1887 1888 1889 1890 1891 1892 1893 1894 1895 1896 1897 1898 1899 1900 1901 1902 1903 1904 1905 1906 1907 1908 1909 1910 1911 1912 1913 1914 1915 1916 1917 1918 1919 1920 1921 1922 1923 1924 1925 1926 1927 1928 1929 1930 1931 1932 1933 1934 1935 1936 1937 1938 1939 1940 1941 1942 1943 1944 1945 1946 1947 1948 1949 1950 1951 1952 1953 1954 1955 1956 1957 1958 1959 1960 1961 1962 1963 1964 1965 1966 1967 1968 1969 1970 1971 1972 1973 1974 1975 1976 1977 1978 1979 1980 1981 1982 1983 1984 1985 1986 1987 1988 1989 1990 1991 1992 1993 1994 1995 1996 1997 1998 1999 2000',
    NULL,
    TRUE,
    10
),
(
    (SELECT id FROM problems WHERE slug = 'tree-max-depth'),
    '7
3 9 20 -100001 -100001 15 7',
    '3',
    'Longest path 3 -> 20 -> 15 (or 7) has 3 nodes.',
    FALSE,
    1
),
(
    (SELECT id FROM problems WHERE slug = 'tree-max-depth'),
    '1
42',
    '1',
    'A single root node has depth 1.',
    FALSE,
    2
),
(
    (SELECT id FROM problems WHERE slug = 'tree-max-depth'),
    '0',
    '0',
    NULL,
    TRUE,
    3
),
(
    (SELECT id FROM problems WHERE slug = 'tree-max-depth'),
    '3
1 -100001 2',
    '2',
    NULL,
    TRUE,
    4
),
(
    (SELECT id FROM problems WHERE slug = 'tree-max-depth'),
    '5
1 2 -100001 3 -100001',
    '3',
    NULL,
    TRUE,
    5
),
(
    (SELECT id FROM problems WHERE slug = 'tree-max-depth'),
    '7
1 2 3 4 5 6 7',
    '3',
    NULL,
    TRUE,
    6
),
(
    (SELECT id FROM problems WHERE slug = 'tree-max-depth'),
    '9
1 2 3 -100001 4 -100001 -100001 5 -100001',
    '4',
    NULL,
    TRUE,
    7
),
(
    (SELECT id FROM problems WHERE slug = 'tree-max-depth'),
    '15
1 2 3 4 5 6 7 8 9 10 11 12 13 14 15',
    '4',
    NULL,
    TRUE,
    8
),
(
    (SELECT id FROM problems WHERE slug = 'tree-max-depth'),
    '79
1 -100001 2 -100001 3 -100001 4 -100001 5 -100001 6 -100001 7 -100001 8 -100001 9 -100001 10 -100001 11 -100001 12 -100001 13 -100001 14 -100001 15 -100001 16 -100001 17 -100001 18 -100001 19 -100001 20 -100001 21 -100001 22 -100001 23 -100001 24 -100001 25 -100001 26 -100001 27 -100001 28 -100001 29 -100001 30 -100001 31 -100001 32 -100001 33 -100001 34 -100001 35 -100001 36 -100001 37 -100001 38 -100001 39 -100001 40',
    '40',
    NULL,
    TRUE,
    9
),
(
    (SELECT id FROM problems WHERE slug = 'tree-max-depth'),
    '1023
1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26 27 28 29 30 31 32 33 34 35 36 37 38 39 40 41 42 43 44 45 46 47 48 49 50 51 52 53 54 55 56 57 58 59 60 61 62 63 64 65 66 67 68 69 70 71 72 73 74 75 76 77 78 79 80 81 82 83 84 85 86 87 88 89 90 91 92 93 94 95 96 97 98 99 100 101 102 103 104 105 106 107 108 109 110 111 112 113 114 115 116 117 118 119 120 121 122 123 124 125 126 127 128 129 130 131 132 133 134 135 136 137 138 139 140 141 142 143 144 145 146 147 148 149 150 151 152 153 154 155 156 157 158 159 160 161 162 163 164 165 166 167 168 169 170 171 172 173 174 175 176 177 178 179 180 181 182 183 184 185 186 187 188 189 190 191 192 193 194 195 196 197 198 199 200 201 202 203 204 205 206 207 208 209 210 211 212 213 214 215 216 217 218 219 220 221 222 223 224 225 226 227 228 229 230 231 232 233 234 235 236 237 238 239 240 241 242 243 244 245 246 247 248 249 250 251 252 253 254 255 256 257 258 259 260 261 262 263 264 265 266 267 268 269 270 271 272 273 274 275 276 277 278 279 280 281 282 283 284 285 286 287 288 289 290 291 292 293 294 295 296 297 298 299 300 301 302 303 304 305 306 307 308 309 310 311 312 313 314 315 316 317 318 319 320 321 322 323 324 325 326 327 328 329 330 331 332 333 334 335 336 337 338 339 340 341 342 343 344 345 346 347 348 349 350 351 352 353 354 355 356 357 358 359 360 361 362 363 364 365 366 367 368 369 370 371 372 373 374 375 376 377 378 379 380 381 382 383 384 385 386 387 388 389 390 391 392 393 394 395 396 397 398 399 400 401 402 403 404 405 406 407 408 409 410 411 412 413 414 415 416 417 418 419 420 421 422 423 424 425 426 427 428 429 430 431 432 433 434 435 436 437 438 439 440 441 442 443 444 445 446 447 448 449 450 451 452 453 454 455 456 457 458 459 460 461 462 463 464 465 466 467 468 469 470 471 472 473 474 475 476 477 478 479 480 481 482 483 484 485 486 487 488 489 490 491 492 493 494 495 496 497 498 499 500 501 502 503 504 505 506 507 508 509 510 511 512 513 514 515 516 517 518 519 520 521 522 523 524 525 526 527 528 529 530 531 532 533 534 535 536 537 538 539 540 541 542 543 544 545 546 547 548 549 550 551 552 553 554 555 556 557 558 559 560 561 562 563 564 565 566 567 568 569 570 571 572 573 574 575 576 577 578 579 580 581 582 583 584 585 586 587 588 589 590 591 592 593 594 595 596 597 598 599 600 601 602 603 604 605 606 607 608 609 610 611 612 613 614 615 616 617 618 619 620 621 622 623 624 625 626 627 628 629 630 631 632 633 634 635 636 637 638 639 640 641 642 643 644 645 646 647 648 649 650 651 652 653 654 655 656 657 658 659 660 661 662 663 664 665 666 667 668 669 670 671 672 673 674 675 676 677 678 679 680 681 682 683 684 685 686 687 688 689 690 691 692 693 694 695 696 697 698 699 700 701 702 703 704 705 706 707 708 709 710 711 712 713 714 715 716 717 718 719 720 721 722 723 724 725 726 727 728 729 730 731 732 733 734 735 736 737 738 739 740 741 742 743 744 745 746 747 748 749 750 751 752 753 754 755 756 757 758 759 760 761 762 763 764 765 766 767 768 769 770 771 772 773 774 775 776 777 778 779 780 781 782 783 784 785 786 787 788 789 790 791 792 793 794 795 796 797 798 799 800 801 802 803 804 805 806 807 808 809 810 811 812 813 814 815 816 817 818 819 820 821 822 823 824 825 826 827 828 829 830 831 832 833 834 835 836 837 838 839 840 841 842 843 844 845 846 847 848 849 850 851 852 853 854 855 856 857 858 859 860 861 862 863 864 865 866 867 868 869 870 871 872 873 874 875 876 877 878 879 880 881 882 883 884 885 886 887 888 889 890 891 892 893 894 895 896 897 898 899 900 901 902 903 904 905 906 907 908 909 910 911 912 913 914 915 916 917 918 919 920 921 922 923 924 925 926 927 928 929 930 931 932 933 934 935 936 937 938 939 940 941 942 943 944 945 946 947 948 949 950 951 952 953 954 955 956 957 958 959 960 961 962 963 964 965 966 967 968 969 970 971 972 973 974 975 976 977 978 979 980 981 982 983 984 985 986 987 988 989 990 991 992 993 994 995 996 997 998 999 1000 1001 1002 1003 1004 1005 1006 1007 1008 1009 1010 1011 1012 1013 1014 1015 1016 1017 1018 1019 1020 1021 1022 1023',
    '10',
    NULL,
    TRUE,
    10
),
(
    (SELECT id FROM problems WHERE slug = 'tree-max-path-sum'),
    '7
-10 9 20 -100001 -100001 15 7',
    '42',
    'Path 15 -> 20 -> 7 has sum 42.',
    FALSE,
    1
),
(
    (SELECT id FROM problems WHERE slug = 'tree-max-path-sum'),
    '3
-3 -2 -5',
    '-2',
    'All values are negative, so the best single-node path is -2.',
    FALSE,
    2
),
(
    (SELECT id FROM problems WHERE slug = 'tree-max-path-sum'),
    '1
-100',
    '-100',
    NULL,
    TRUE,
    3
),
(
    (SELECT id FROM problems WHERE slug = 'tree-max-path-sum'),
    '1
55',
    '55',
    NULL,
    TRUE,
    4
),
(
    (SELECT id FROM problems WHERE slug = 'tree-max-path-sum'),
    '3
1 2 3',
    '6',
    NULL,
    TRUE,
    5
),
(
    (SELECT id FROM problems WHERE slug = 'tree-max-path-sum'),
    '7
5 4 8 11 -100001 13 4',
    '41',
    NULL,
    TRUE,
    6
),
(
    (SELECT id FROM problems WHERE slug = 'tree-max-path-sum'),
    '7
-1 -2 -3 -4 -5 -6 -7',
    '-1',
    NULL,
    TRUE,
    7
),
(
    (SELECT id FROM problems WHERE slug = 'tree-max-path-sum'),
    '9
10 -2 5 20 1 -100001 -100001 -1 -1',
    '33',
    NULL,
    TRUE,
    8
),
(
    (SELECT id FROM problems WHERE slug = 'tree-max-path-sum'),
    '63
-18 -6 11 -44 -49 -30 -13 44 -13 -21 21 -39 -32 -9 -19 -6 44 14 44 3 2 -21 -3 25 46 31 -45 -23 -6 38 46 -19 -7 -43 18 48 4 8 27 -5 9 28 50 6 47 45 -44 27 -39 -37 -47 -38 46 -38 48 47 -10 44 10 -39 -12 -23 -50',
    '120',
    NULL,
    TRUE,
    9
),
(
    (SELECT id FROM problems WHERE slug = 'tree-max-path-sum'),
    '1023
38 37 -18 17 30 4 19 40 -4 21 23 -10 -3 -13 16 18 25 13 21 -18 -2 3 0 10 20 38 -12 27 -19 11 12 28 -20 2 4 7 13 -3 23 8 -9 -18 14 30 -12 28 5 -20 38 20 29 -11 11 10 1 26 29 -12 15 16 18 -6 -16 33 7 12 18 -15 16 5 27 22 30 32 26 32 -18 -11 19 29 -2 -14 9 8 27 13 -6 17 -9 -3 7 5 22 40 8 8 16 9 22 -1 -17 12 13 3 21 -17 20 18 -18 2 25 0 -19 31 -12 40 22 -5 31 -18 6 6 30 -18 -20 -10 11 3 -14 12 40 30 13 33 7 -1 -19 1 18 32 -6 17 1 9 19 -16 19 17 6 33 21 -8 40 7 27 18 7 -5 -6 -13 37 -3 3 -8 -1 -8 16 9 39 -9 35 20 27 -14 0 30 -14 -3 0 -15 25 -8 37 1 -11 35 -2 24 40 21 30 29 4 15 -10 35 -13 28 30 37 8 30 26 12 36 -17 24 12 15 -9 -20 -15 40 10 15 35 -19 -9 3 -1 21 37 22 -8 -13 14 -12 -1 2 8 17 38 -2 -4 2 3 -20 24 29 7 17 28 34 -10 -17 15 -8 7 13 6 34 23 17 13 8 24 -17 16 8 20 40 10 -6 35 -17 -5 33 9 7 1 -17 -18 -14 3 22 28 7 25 -12 20 9 11 25 19 -19 39 36 5 9 1 32 -14 11 25 16 -2 -10 0 2 11 24 -9 -13 7 -6 9 13 -3 -6 32 5 2 6 -12 25 -5 -11 26 -12 37 -18 24 5 20 -17 12 -1 29 34 28 35 13 4 13 32 4 12 35 -17 32 -16 -5 27 14 29 21 20 -17 2 8 -3 19 19 36 24 -4 -1 23 26 -8 -1 23 9 -18 -13 22 2 -1 32 23 -4 19 -11 28 19 3 32 3 -6 36 -13 18 30 10 15 3 30 23 12 21 38 8 2 35 -17 31 16 39 36 -6 4 -7 22 20 -1 32 -9 -17 21 -9 -12 -9 34 30 2 -14 7 29 -10 24 14 -2 19 18 27 38 12 -9 19 22 -20 29 20 -18 -2 28 35 2 -7 -20 -10 29 -20 10 -4 18 24 23 -11 -8 23 34 30 40 -5 39 -13 -5 27 23 -12 -7 -3 3 9 -18 9 31 36 22 -2 27 -17 27 6 38 38 21 39 -7 39 29 31 23 -1 20 38 29 29 35 17 6 -18 35 19 36 -18 1 -14 9 34 28 21 -18 36 -2 37 -19 20 14 0 -12 9 -12 4 12 17 27 16 20 -18 28 27 27 1 -13 -9 -20 30 1 10 -3 35 -14 -1 17 -12 7 -18 13 -7 36 -6 20 16 38 21 19 33 -5 24 -10 33 16 -19 11 -7 -5 -7 33 20 23 6 23 21 16 31 9 36 39 -9 27 12 5 1 15 13 -2 5 -8 30 14 16 -12 -7 24 -20 32 29 25 -8 6 23 1 -12 -14 9 23 19 24 0 7 26 1 15 22 9 2 34 10 30 -6 28 23 -9 7 27 1 1 4 5 39 32 -9 6 9 -4 25 -10 8 27 17 -5 -8 -13 -2 5 8 24 -15 13 -13 14 22 19 -10 -12 -8 -16 8 19 -15 2 5 -15 -2 20 12 39 23 -11 2 40 11 2 -2 15 -17 -10 5 -2 11 24 -20 24 6 32 39 31 17 9 25 5 -2 -15 10 39 15 12 -6 30 -15 8 5 27 38 -7 17 3 4 -16 -6 22 40 40 -4 33 -13 10 19 0 40 -8 22 -10 29 -15 24 32 8 10 16 33 25 20 -9 -3 17 -10 25 26 13 4 21 13 12 -8 -5 -19 5 -11 -7 5 31 -4 15 -2 24 37 13 -6 -17 1 31 16 10 36 22 4 -2 4 -15 33 -14 12 10 23 29 14 17 19 27 -18 -4 14 29 11 3 -5 17 -2 10 30 -17 -7 11 37 -17 39 11 22 37 37 27 30 -19 36 5 -3 -14 19 -5 20 18 37 33 37 18 19 35 0 4 36 -16 12 32 13 3 -2 40 -10 25 8 20 17 25 23 22 -16 -6 11 2 -3 0 6 -5 -7 17 6 -6 -12 22 33 2 17 29 9 7 -13 11 12 28 2 40 21 19 -14 20 13 33 17 26 33 -10 20 -2 28 29 29 15 18 21 0 -17 -15 -4 -5 -5 -20 9 -17 -8 37 30 -17 0 -18 -2 35 38 -2 24 -8 26 -18 24 0 31 -19 1 -8 7 30 -12 6 -15 -8 -10 31 40 18 -6 26 -17 -4 1 -3 7 35 -13 2 33 35 28 17 -16 34 34 -13 37 31 32 12 -2 -20 38 3 16 3 15 4 15 -15 20 -20 35 24 11 22 7 5 26 18 2 -4 40 22 14 11 -9 -8 28 8 -11 6 30 32 15 -18 -7 23 3 -17 18 -2 -1 35 33 40 1 10 -20 -1 -20 20 -9 -8 20 1 -18 -9 23 -15 36 9 40 -10 -9 29 19 -19 0 -3 30 -18 25 4 4 31 0 -11 28 9 -2 -11 28 -1 31 10 11 15 4 5',
    '419',
    NULL,
    TRUE,
    10
),
(
    (SELECT id FROM problems WHERE slug = 'island-cluster-count'),
    '3 4
1 1 0 0
1 0 0 1
0 0 1 1',
    '2',
    'There are 2 separate islands (top-left and bottom-right).',
    FALSE,
    1
),
(
    (SELECT id FROM problems WHERE slug = 'island-cluster-count'),
    '2 3
0 0 0
0 0 0',
    '0',
    'All water, so 0 islands.',
    FALSE,
    2
),
(
    (SELECT id FROM problems WHERE slug = 'island-cluster-count'),
    '1 1
1',
    '1',
    NULL,
    TRUE,
    3
),
(
    (SELECT id FROM problems WHERE slug = 'island-cluster-count'),
    '1 1
0',
    '0',
    NULL,
    TRUE,
    4
),
(
    (SELECT id FROM problems WHERE slug = 'island-cluster-count'),
    '3 3
1 0 1
0 1 0
1 0 1',
    '5',
    NULL,
    TRUE,
    5
),
(
    (SELECT id FROM problems WHERE slug = 'island-cluster-count'),
    '4 4
1 1 1 1
1 0 0 1
1 0 0 1
1 1 1 1',
    '1',
    NULL,
    TRUE,
    6
),
(
    (SELECT id FROM problems WHERE slug = 'island-cluster-count'),
    '1 6
1 0 1 1 0 1',
    '3',
    NULL,
    TRUE,
    7
),
(
    (SELECT id FROM problems WHERE slug = 'island-cluster-count'),
    '4 1
1
1
0
1',
    '2',
    NULL,
    TRUE,
    8
),
(
    (SELECT id FROM problems WHERE slug = 'island-cluster-count'),
    '20 20
1 0 1 1 0 0 1 0 0 0 1 1 0 0 0 0 0 0 0 0
0 0 1 1 1 1 0 0 0 1 0 0 1 0 1 0 0 1 0 1
1 0 1 1 0 1 0 0 0 1 0 0 0 0 1 1 0 0 0 1
0 1 1 1 0 0 0 1 1 0 0 0 0 0 0 1 0 1 0 0
1 1 1 1 0 0 1 0 0 1 1 0 1 0 0 1 0 1 1 0
0 0 1 0 0 1 0 0 1 0 0 0 0 1 0 1 0 1 0 1
1 1 0 0 0 0 0 0 0 1 0 1 1 0 0 0 0 0 0 0
0 1 0 1 0 0 0 1 1 1 1 0 1 0 0 0 0 0 0 0
0 0 0 1 0 0 1 0 1 0 0 1 0 0 0 1 0 1 1 0
0 0 0 0 0 0 1 0 0 0 0 1 0 1 0 1 0 0 0 0
1 0 0 1 0 1 0 1 0 1 0 0 1 0 1 1 0 0 1 0
0 1 0 0 1 0 0 1 0 0 0 0 0 1 1 1 1 0 0 0
0 0 0 0 0 0 0 0 1 0 0 0 0 1 1 1 1 0 0 1
0 0 1 0 0 1 0 1 1 0 1 0 0 1 0 0 0 1 0 1
0 1 0 1 1 1 1 0 0 0 1 1 1 1 0 0 0 0 0 1
1 1 1 1 0 0 1 1 1 0 0 0 0 0 1 1 1 0 0 0
0 0 1 0 1 1 0 0 1 0 1 1 1 0 0 1 0 0 1 0
0 0 1 0 1 0 0 1 0 1 0 1 1 1 0 0 0 0 1 0
1 1 0 1 0 0 1 0 0 0 0 0 1 0 0 1 1 1 0 0
0 0 0 1 1 0 0 1 0 0 0 0 0 1 0 0 1 1 0 1',
    '55',
    NULL,
    TRUE,
    9
),
(
    (SELECT id FROM problems WHERE slug = 'island-cluster-count'),
    '60 60
1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0
0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1
1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0
0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1
1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0
0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1
1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0
0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1
1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0
0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1
1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0
0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1
1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0
0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1
1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0
0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1
1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0
0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1
1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0
0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1
1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0
0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1
1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0
0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1
1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0
0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1
1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0
0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1
1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0
0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1
1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0
0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1
1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0
0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1
1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0
0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1
1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0
0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1
1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0
0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1
1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0
0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1
1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0
0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1
1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0
0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1
1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0
0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1
1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0
0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1
1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0
0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1
1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0
0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1
1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0
0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1
1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0
0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1
1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0
0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1',
    '1800',
    NULL,
    TRUE,
    10
),
(
    (SELECT id FROM problems WHERE slug = 'minimum-word-transform'),
    'stone
money',
    '3',
    'stone -> mtone (replace) -> mone (delete) -> money (insert) takes 3 operations.',
    FALSE,
    1
),
(
    (SELECT id FROM problems WHERE slug = 'minimum-word-transform'),
    'code
code',
    '0',
    'Identical strings require 0 operations.',
    FALSE,
    2
),
(
    (SELECT id FROM problems WHERE slug = 'minimum-word-transform'),
    'a
b',
    '1',
    NULL,
    TRUE,
    3
),
(
    (SELECT id FROM problems WHERE slug = 'minimum-word-transform'),
    'abc
def',
    '3',
    NULL,
    TRUE,
    4
),
(
    (SELECT id FROM problems WHERE slug = 'minimum-word-transform'),
    'kitten
sitting',
    '3',
    NULL,
    TRUE,
    5
),
(
    (SELECT id FROM problems WHERE slug = 'minimum-word-transform'),
    'abcdef
azced',
    '3',
    NULL,
    TRUE,
    6
),
(
    (SELECT id FROM problems WHERE slug = 'minimum-word-transform'),
    'aaaaa
aa',
    '3',
    NULL,
    TRUE,
    7
),
(
    (SELECT id FROM problems WHERE slug = 'minimum-word-transform'),
    'spark
park',
    '1',
    NULL,
    TRUE,
    8
),
(
    (SELECT id FROM problems WHERE slug = 'minimum-word-transform'),
    'aeabdddbadddabfbfcbaabadaaeeffefaaf
faddbaefecedfdadbfcadeaedbcffdbfefe',
    '25',
    NULL,
    TRUE,
    9
),
(
    (SELECT id FROM problems WHERE slug = 'minimum-word-transform'),
    'ffdaeddfaafabdfaddedcbdafeaededcfaeddadccaffbccbeabafbadfecdeaeadbecfbdbefbdfefcaabbecfcdfeaefdfcdbfbfdfcfbfeebbbbfcdbecfaaafeaebfdfcbcfcbebdaeaabffbddaeddbfaeaeeeddefefdcdcffecfddffadbeaadcbceccbfcfabddfeeaeecfcbefdabdbcfbefffafaddcbfbffeabbcafddbcfaeefaebfadfbebeeafaedcbdbaefceadcdccacaecedeceddbe
baefeddebaefbcdecabefdbfdaaaafacedcceedcfdfafbcffeaeffbdbfebdfbebffbfcefcbdeabedcdadcdbeafdcccdbfebcafeaefabedbaadccadfcdbbdddfeeceacefedcaafaadeffeefbdfcebefcfbcaabebbabcdfadcecfecadfbadebecbacdbaeffcfeddeefeabbacbeebcbbfceccbccfeadbceaabadcaabeccebedaddebacfcdbcadfeeedbcffdcafa',
    '186',
    NULL,
    TRUE,
    10
);

COMMIT;
