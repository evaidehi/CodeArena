// Static mock data for ongoing live contests on the Spectator Mode page.
// IDs match ongoing contest links from /contests (?contest=<id>).
// Replace with real-time WebSocket/backend feeds during backend integration.

export const LIVE_CONTESTS = [
  {
    id: "grandmaster-blitz-4",
    title: "Elite Grandmaster Blitz #4",
    description:
      "High-tier live contest featuring advanced graph flows, segment trees, and game theory.",
    status: "LIVE",
    level: "Advanced",
    startTime: "07:30 PM IST",
    duration: "120 min",
    // Deterministic starting remaining time (48m 22s) for hydration-safe ticker
    remainingSeconds: 2902,
    elapsedPercent: 60,
    participants: 318,
    spectators: 194,
    totalSolves: 412,
    problems: [
      {
        id: "gmb-a",
        code: "A",
        title: "Dynamic Network Capacity",
        difficulty: "Medium",
        points: 400,
        solvedCount: 214,
        description:
          "Given a directed network of N server nodes and M weighted edges, compute the maximum throughput between the source node 1 and sink node N after disabling at most one bottleneck link.",
        examples: [
          {
            input: "N = 4, edges = [(1,2,5), (2,4,5), (1,3,4), (3,4,4)]",
            output: "4",
            explanation:
              "Disabling any link along the higher-capacity path leaves 4 units of throughput.",
          },
        ],
        constraints: [
          "2 <= N <= 500",
          "1 <= M <= 2,000",
          "1 <= capacity <= 10^6",
        ],
      },
      {
        id: "gmb-b",
        code: "B",
        title: "Range XOR Equilibrium",
        difficulty: "Hard",
        points: 650,
        solvedCount: 118,
        description:
          "Process Q queries on an array of integers. Each query either updates a single element or asks for the number of subarrays inside [L, R] whose bitwise XOR equals zero.",
        examples: [
          {
            input: "arr = [1, 2, 3, 2, 1], query = COUNT(1, 3)",
            output: "1",
            explanation: "Only subarray [1, 2, 3] has XOR 1 ^ 2 ^ 3 = 0.",
          },
        ],
        constraints: [
          "1 <= N, Q <= 10^5",
          "0 <= arr[i] <= 10^9",
          "Time limit: 2.0 seconds",
        ],
      },
      {
        id: "gmb-c",
        code: "C",
        title: "Optimal Arena Token Game",
        difficulty: "Hard",
        points: 850,
        solvedCount: 80,
        description:
          "Two players alternately take 1, 2, or a prime number of tokens from a shared pile. Determine whether the first player has a forced winning strategy for each starting pile size.",
        examples: [
          {
            input: "pile = 4",
            output: "First",
            explanation: "Taking 3 (prime) leaves 1, forcing a win.",
          },
        ],
        constraints: [
          "1 <= testCases <= 10^4",
          "1 <= pile <= 10^6",
        ],
      },
    ],
    leaderboard: [
      {
        rank: 1,
        username: "lin_algo",
        initials: "LA",
        avatarClass: "bg-secondary text-background",
        solved: 3,
        score: 1900,
        status: "All Solved",
        lastSolve: "4m ago",
      },
      {
        rank: 2,
        username: "dev_kaito",
        initials: "DK",
        avatarClass: "bg-primary text-background",
        solved: 3,
        score: 1845,
        status: "All Solved",
        lastSolve: "7m ago",
      },
      {
        rank: 3,
        username: "sara_dp",
        initials: "SD",
        avatarClass: "bg-success text-background",
        solved: 2,
        score: 1410,
        status: "Coding C",
        lastSolve: "11m ago",
      },
      {
        rank: 4,
        username: "omar_rs",
        initials: "OR",
        avatarClass: "bg-[#8B7CF6] text-background",
        solved: 2,
        score: 1320,
        status: "Testing C",
        lastSolve: "16m ago",
      },
      {
        rank: 5,
        username: "maya_codes",
        initials: "MC",
        avatarClass: "bg-[#FB7185] text-background",
        solved: 2,
        score: 1215,
        status: "Coding C",
        lastSolve: "19m ago",
      },
      {
        rank: 6,
        username: "ravi_cpp",
        initials: "RC",
        avatarClass: "bg-success/80 text-background",
        solved: 1,
        score: 640,
        status: "Coding B",
        lastSolve: "28m ago",
      },
    ],
    activity: [
      {
        id: "act-1",
        user: "lin_algo",
        action: "solved Problem C (Optimal Arena Token Game)",
        detail: "+850 pts · Moved to #1",
        time: "4m ago",
        dotClass: "bg-secondary",
      },
      {
        id: "act-2",
        user: "dev_kaito",
        action: "solved Problem C in 41:12",
        detail: "+850 pts · All problems accepted",
        time: "7m ago",
        dotClass: "bg-success",
      },
      {
        id: "act-3",
        user: "sara_dp",
        action: "improved score on Problem B",
        detail: "Partial 650 → Accepted · #3",
        time: "11m ago",
        dotClass: "bg-primary",
      },
      {
        id: "act-4",
        user: "omar_rs",
        action: "submitted Problem C for evaluation",
        detail: "Running hidden test suite",
        time: "14m ago",
        dotClass: "bg-[#8B7CF6]",
      },
    ],
  },
  {
    id: "live-sprint-19",
    title: "Biweekly Sprint #19",
    description:
      "Fast-paced three-problem round focused on sliding windows, hash maps, and binary search.",
    status: "LIVE",
    level: "Intermediate",
    startTime: "07:30 PM IST",
    duration: "60 min",
    remainingSeconds: 1645,
    elapsedPercent: 54,
    participants: 684,
    spectators: 112,
    totalSolves: 948,
    problems: [
      {
        id: "bws-a",
        code: "A",
        title: "Minimum Window Sum",
        difficulty: "Easy",
        points: 250,
        solvedCount: 542,
        description:
          "Find the length of the smallest contiguous subarray of positive integers whose sum is greater than or equal to target K.",
        examples: [
          {
            input: "nums = [2, 3, 1, 2, 4, 3], K = 7",
            output: "2",
            explanation: "Subarray [4, 3] has the minimal length of 2.",
          },
        ],
        constraints: ["1 <= nums.length <= 10^5", "1 <= K <= 10^9"],
      },
      {
        id: "bws-b",
        code: "B",
        title: "Distinct Anagram Groups",
        difficulty: "Medium",
        points: 450,
        solvedCount: 312,
        description:
          "Partition a list of lowercase words into equivalence classes where each class shares identical character frequencies.",
        examples: [
          {
            input: 'words = ["eat","tea","tan","ate","nat","bat"]',
            output: "3 groups",
            explanation: 'Groups are [eat,tea,ate], [tan,nat], and [bat].',
          },
        ],
        constraints: ["1 <= words.length <= 10^4", "0 <= word.length <= 100"],
      },
      {
        id: "bws-c",
        code: "C",
        title: "Split Array Largest Load",
        difficulty: "Hard",
        points: 600,
        solvedCount: 94,
        description:
          "Split an array of positive integers into M non-empty contiguous subarrays so that the largest subarray sum is minimized.",
        examples: [
          {
            input: "nums = [7, 2, 5, 10, 8], M = 2",
            output: "18",
            explanation: "Split into [7, 2, 5] and [10, 8].",
          },
        ],
        constraints: ["1 <= nums.length <= 10^4", "1 <= M <= min(50, N)"],
      },
    ],
    leaderboard: [
      {
        rank: 1,
        username: "priya_dev",
        initials: "PD",
        avatarClass: "bg-success text-background",
        solved: 3,
        score: 1300,
        status: "All Solved",
        lastSolve: "2m ago",
      },
      {
        rank: 2,
        username: "nina_py",
        initials: "NP",
        avatarClass: "bg-[#8B7CF6] text-background",
        solved: 3,
        score: 1265,
        status: "All Solved",
        lastSolve: "5m ago",
      },
      {
        rank: 3,
        username: "rahul_cpp",
        initials: "RN",
        avatarClass: "bg-primary text-background",
        solved: 2,
        score: 790,
        status: "Coding C",
        lastSolve: "9m ago",
      },
      {
        rank: 4,
        username: "ravi_js",
        initials: "RJ",
        avatarClass: "bg-secondary text-background",
        solved: 2,
        score: 710,
        status: "Coding C",
        lastSolve: "13m ago",
      },
    ],
    activity: [
      {
        id: "b-act-1",
        user: "priya_dev",
        action: "solved Problem C (Split Array Largest Load)",
        detail: "+600 pts · Took #1",
        time: "2m ago",
        dotClass: "bg-success",
      },
      {
        id: "b-act-2",
        user: "nina_py",
        action: "completed all 3 sprint problems",
        detail: "1,265 total pts",
        time: "5m ago",
        dotClass: "bg-secondary",
      },
      {
        id: "b-act-3",
        user: "rahul_cpp",
        action: "solved Problem B (Distinct Anagram Groups)",
        detail: "+450 pts · Rank #3",
        time: "9m ago",
        dotClass: "bg-primary",
      },
    ],
  },
  {
    id: "rookie-clash-11",
    title: "Rookie Warmup Clash #11",
    description:
      "Unrated live session designed for coders practicing arrays, strings, and core loops.",
    status: "LIVE",
    level: "Beginner",
    startTime: "07:45 PM IST",
    duration: "75 min",
    remainingSeconds: 2410,
    elapsedPercent: 46,
    participants: 412,
    spectators: 68,
    totalSolves: 586,
    problems: [
      {
        id: "rwc-a",
        code: "A",
        title: "Count Peak Elements",
        difficulty: "Easy",
        points: 150,
        solvedCount: 368,
        description:
          "Return how many elements in an array are strictly greater than both of their immediate neighbors.",
        examples: [
          {
            input: "arr = [1, 4, 2, 7, 3]",
            output: "2",
            explanation: "Both 4 and 7 are peaks.",
          },
        ],
        constraints: ["3 <= arr.length <= 10^4", "-10^5 <= arr[i] <= 10^5"],
      },
      {
        id: "rwc-b",
        code: "B",
        title: "Balanced Vowel Halves",
        difficulty: "Easy",
        points: 250,
        solvedCount: 218,
        description:
          "Given an even-length string, return true if its first half and second half contain the same number of vowels.",
        examples: [
          {
            input: 's = "codearea"',
            output: "false",
            explanation: 'First half "code" has 2 vowels; "area" has 3.',
          },
        ],
        constraints: ["2 <= s.length <= 10^4", "s.length is always even."],
      },
    ],
    leaderboard: [
      {
        rank: 1,
        username: "sam_starter",
        initials: "SS",
        avatarClass: "bg-success text-background",
        solved: 2,
        score: 400,
        status: "All Solved",
        lastSolve: "6m ago",
      },
      {
        rank: 2,
        username: "ananya_k",
        initials: "AK",
        avatarClass: "bg-secondary text-background",
        solved: 2,
        score: 385,
        status: "All Solved",
        lastSolve: "10m ago",
      },
      {
        rank: 3,
        username: "leo_js",
        initials: "LJ",
        avatarClass: "bg-primary text-background",
        solved: 1,
        score: 150,
        status: "Coding B",
        lastSolve: "15m ago",
      },
    ],
    activity: [
      {
        id: "r-act-1",
        user: "sam_starter",
        action: "solved Problem B (Balanced Vowel Halves)",
        detail: "+250 pts · Rank #1",
        time: "6m ago",
        dotClass: "bg-success",
      },
      {
        id: "r-act-2",
        user: "ananya_k",
        action: "completed both warmup problems",
        detail: "385 pts total",
        time: "10m ago",
        dotClass: "bg-secondary",
      },
    ],
  },
];

export function findContestIndex(contestId) {
  if (!contestId) return 0;
  const idx = LIVE_CONTESTS.findIndex((c) => c.id === contestId);
  return idx >= 0 ? idx : 0;
}
