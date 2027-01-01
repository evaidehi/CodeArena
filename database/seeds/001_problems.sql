-- Real starter problems for CodeArena Practice.
-- Safe to run again: problems are updated by slug, test cases are replaced for these slugs only.

BEGIN;

INSERT INTO problems (slug, title, description, difficulty, topic, input_format, output_format, constraints, xp_reward, starter_code, hints)
VALUES
(
    'two-sum',
    'Two Sum',
    'Given an array of integers and a target, return the indices of the two numbers that add up to the target. Each input has exactly one answer, and one element cannot be used twice.',
    'Easy',
    'Arrays',
    'Line 1: n and target. Line 2: n space-separated integers nums.',
    'Two indices separated by a space: i j.',
    '2 <= n <= 10000. Only one valid answer exists.',
    10,
    jsonb_build_object(
        'javascript', $js$/**
 * @param {number[]} nums
 * @param {number} target
 * @return {number[]}
 */
function twoSum(nums, target) {
  // Write your solution here
  return [];
}
$js$,
        'python', $py$def two_sum(nums, target):
    # Write your solution here
    return []
$py$,
        'cpp', $cpp$#include <vector>
using namespace std;

class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        // Write your solution here
        return {};
    }
};
$cpp$,
        'java', $java$class Solution {
    public int[] twoSum(int[] nums, int target) {
        // Write your solution here
        return new int[] {};
    }
}
$java$
    ),
    jsonb_build_array(
        'Try every pair of numbers first. Then think how a lookup table can make it faster.',
        'Loop once, store each number with its index, and check if target minus the current number was already seen.'
    )
),
(
    'valid-parentheses',
    'Valid Parentheses',
    'Given a string with only the brackets ()[]{}, decide if it is valid. Every opening bracket must close with the same type, in the correct order.',
    'Easy',
    'Stack & Queue',
    'Line 1: the bracket string s.',
    'true or false.',
    '1 <= s.length <= 10000. s contains only bracket characters.',
    10,
    jsonb_build_object(
        'javascript', $js$function isValid(s) {
  // Write your solution here
  return false;
}
$js$,
        'python', $py$def is_valid(s: str) -> bool:
    # Write your solution here
    return False
$py$,
        'cpp', $cpp$#include <string>
using namespace std;

class Solution {
public:
    bool isValid(string s) {
        // Write your solution here
        return false;
    }
};
$cpp$,
        'java', $java$class Solution {
    public boolean isValid(String s) {
        // Write your solution here
        return false;
    }
}
$java$
    ),
    jsonb_build_array(
        'The most recently opened bracket must close first.',
        'Use a stack: push opening brackets, and pop to compare when you see a closing bracket.'
    )
),
(
    'climbing-stairs',
    'Climbing Stairs',
    'You climb a staircase with n steps. Each move you go up 1 or 2 steps. Return how many different ways you can reach the top.',
    'Easy',
    'Dynamic Programming',
    'Line 1: integer n.',
    'Number of different ways.',
    '1 <= n <= 45.',
    10,
    jsonb_build_object(
        'javascript', $js$/**
 * @param {number} n
 * @return {number}
 */
function climbStairs(n) {
  // Write your solution here
  return 0;
}
$js$,
        'python', $py$def climb_stairs(n: int) -> int:
    # Write your solution here
    return 0
$py$,
        'cpp', $cpp$class Solution {
public:
    int climbStairs(int n) {
        // Write your solution here
        return 0;
    }
};
$cpp$,
        'java', $java$class Solution {
    public int climbStairs(int n) {
        // Write your solution here
        return 0;
    }
}
$java$
    ),
    jsonb_build_array(
        'To reach step n, you come from step n - 1 or step n - 2.',
        'Build the answers from small n to large n in an array.'
    )
),
(
    'binary-search',
    'Binary Search',
    'Given a sorted array of integers and a target, return the index of the target. If the target is not in the array, return -1.',
    'Easy',
    'Searching',
    'Line 1: n and target. Line 2: n sorted space-separated integers.',
    'Index of the target, or -1.',
    '1 <= n <= 10000. nums is sorted in ascending order.',
    10,
    jsonb_build_object(
        'javascript', $js$/**
 * @param {number[]} nums
 * @param {number} target
 * @return {number}
 */
function search(nums, target) {
  // Write your solution here
  return -1;
}
$js$,
        'python', $py$def search(nums, target):
    # Write your solution here
    return -1
$py$,
        'cpp', $cpp$#include <vector>
using namespace std;

class Solution {
public:
    int search(vector<int>& nums, int target) {
        // Write your solution here
        return -1;
    }
};
$cpp$,
        'java', $java$class Solution {
    public int search(int[] nums, int target) {
        // Write your solution here
        return -1;
    }
}
$java$
    ),
    jsonb_build_array(
        'Check the middle element and throw away half of the array each time.',
        'Keep two pointers, low and high, and update them until they cross.'
    )
),
(
    'longest-substring',
    'Longest Substring Without Repeats',
    'Given a string, return the length of the longest substring that has no repeated characters.',
    'Medium',
    'Strings',
    'Line 1: string s.',
    'Length of the longest substring without repeated characters.',
    '1 <= s.length <= 50000.',
    20,
    jsonb_build_object(
        'javascript', $js$/**
 * @param {string} s
 * @return {number}
 */
function lengthOfLongestSubstring(s) {
  // Write your solution here
  return 0;
}
$js$,
        'python', $py$def length_of_longest_substring(s: str) -> int:
    # Write your solution here
    return 0
$py$,
        'cpp', $cpp$#include <string>
using namespace std;

class Solution {
public:
    int lengthOfLongestSubstring(string s) {
        // Write your solution here
        return 0;
    }
};
$cpp$,
        'java', $java$class Solution {
    public int lengthOfLongestSubstring(String s) {
        // Write your solution here
        return 0;
    }
}
$java$
    ),
    jsonb_build_array(
        'Use a window that always has no repeated characters.',
        'Remember the last index of each character and move the window start when you see a repeat.'
    )
),
(
    'coin-change',
    'Coin Change',
    'Given coin values and an amount, return the fewest coins needed to make that amount. Return -1 if the amount cannot be made.',
    'Medium',
    'Dynamic Programming',
    'Line 1: number of coins k and amount. Line 2: k space-separated coin values.',
    'Minimum number of coins, or -1.',
    '1 <= k <= 12. 0 <= amount <= 10000.',
    20,
    jsonb_build_object(
        'javascript', $js$function coinChange(coins, amount) {
  // Write your solution here
  return -1;
}
$js$,
        'python', $py$def coin_change(coins, amount):
    # Write your solution here
    return -1
$py$,
        'cpp', $cpp$#include <vector>
using namespace std;

class Solution {
public:
    int coinChange(vector<int>& coins, int amount) {
        // Write your solution here
        return -1;
    }
};
$cpp$,
        'java', $java$class Solution {
    public int coinChange(int[] coins, int amount) {
        // Write your solution here
        return -1;
    }
}
$java$
    ),
    jsonb_build_array(
        'Always taking the biggest coin can fail. Try every coin for every amount.',
        'Let dp[x] be the fewest coins for amount x. Build dp from 0 up to amount.'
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
WHERE problem_id IN (
    SELECT id FROM problems
    WHERE slug IN (
        'two-sum',
        'valid-parentheses',
        'climbing-stairs',
        'binary-search',
        'longest-substring',
        'coin-change'
    )
);

INSERT INTO test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, E'4 9\n2 7 11 15', '0 1', FALSE, 'nums[0] + nums[1] = 2 + 7 = 9.', 1 FROM problems WHERE slug = 'two-sum';
INSERT INTO test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, E'3 6\n3 2 4', '1 2', FALSE, 'nums[1] + nums[2] = 2 + 4 = 6.', 2 FROM problems WHERE slug = 'two-sum';

INSERT INTO test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '()[]{}', 'true', FALSE, 'Every bracket closes in the correct order.', 1 FROM problems WHERE slug = 'valid-parentheses';
INSERT INTO test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '(]', 'false', FALSE, 'The opening ( does not match the closing ].', 2 FROM problems WHERE slug = 'valid-parentheses';

INSERT INTO test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '2', '2', FALSE, '1 + 1 and 2.', 1 FROM problems WHERE slug = 'climbing-stairs';
INSERT INTO test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '5', '8', FALSE, 'There are 8 different ways to climb 5 steps.', 2 FROM problems WHERE slug = 'climbing-stairs';

INSERT INTO test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, E'6 5\n1 3 5 7 9 11', '2', FALSE, 'The target 5 is at index 2.', 1 FROM problems WHERE slug = 'binary-search';
INSERT INTO test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, E'5 8\n1 2 3 4 5', '-1', FALSE, 'The target 8 is not in the array.', 2 FROM problems WHERE slug = 'binary-search';

INSERT INTO test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, 'abcabcbb', '3', FALSE, 'The substring "abc" has length 3.', 1 FROM problems WHERE slug = 'longest-substring';
INSERT INTO test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, 'bbbbb', '1', FALSE, 'The longest substring is "b" with length 1.', 2 FROM problems WHERE slug = 'longest-substring';

INSERT INTO test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, E'3 11\n1 2 5', '3', FALSE, '11 = 5 + 5 + 1 uses 3 coins.', 1 FROM problems WHERE slug = 'coin-change';
INSERT INTO test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, E'1 3\n2', '-1', FALSE, 'Coins of value 2 cannot make the amount 3.', 2 FROM problems WHERE slug = 'coin-change';

COMMIT;