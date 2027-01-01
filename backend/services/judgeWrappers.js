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
`
};

const HARNESSES = {
    javascript: JS_HARNESS,
    python: PYTHON_HARNESS,
    cpp: CPP_HARNESS,
    java: JAVA_HARNESS
};

const SUPPORTED_LANGUAGES = Object.keys(HARNESSES);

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

    return `${safeCode}\n${harness}`;
}

module.exports = { buildProgram, SUPPORTED_LANGUAGES };
