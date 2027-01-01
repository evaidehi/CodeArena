-- Seed contests for CodeArena Phase 2 (Contests).
-- Uses UTC timestamps relative to NOW() so one contest is live right now.
-- Safe to run multiple times: resets only these seeded contest titles.

BEGIN;

DELETE FROM contest_problems
WHERE contest_id IN (
    SELECT id FROM contests
    WHERE title IN (
        'CodeArena Live Sprint #1',
        'Weekly CodeArena #48',
        'Grandmaster DP Cup',
        'Starter Warmup #12'
    )
);

DELETE FROM contest_participants
WHERE contest_id IN (
    SELECT id FROM contests
    WHERE title IN (
        'CodeArena Live Sprint #1',
        'Weekly CodeArena #48',
        'Grandmaster DP Cup',
        'Starter Warmup #12'
    )
);

DELETE FROM contests
WHERE title IN (
    'CodeArena Live Sprint #1',
    'Weekly CodeArena #48',
    'Grandmaster DP Cup',
    'Starter Warmup #12'
);

INSERT INTO contests (title, description, start_time, end_time, status, min_xp, min_level, level_label, prize_xp)
VALUES
(
    'CodeArena Live Sprint #1',
    'Live three-problem round covering arrays, stacks, and dynamic programming. Open to all eligible coders.',
    (NOW() AT TIME ZONE 'UTC') - INTERVAL '15 minutes',
    (NOW() AT TIME ZONE 'UTC') + INTERVAL '2 hours',
    'Ongoing',
    0,
    1,
    'All Levels',
    300
),
(
    'Weekly CodeArena #48',
    'Timed three-problem rated round with balanced algorithmic challenges.',
    (NOW() AT TIME ZONE 'UTC') + INTERVAL '2 days',
    (NOW() AT TIME ZONE 'UTC') + INTERVAL '2 days 90 minutes',
    'Upcoming',
    0,
    1,
    'All Levels',
    500
),
(
    'Grandmaster DP Cup',
    'High-tier contest requiring higher XP and level to enter.',
    (NOW() AT TIME ZONE 'UTC') + INTERVAL '5 days',
    (NOW() AT TIME ZONE 'UTC') + INTERVAL '5 days 2 hours',
    'Upcoming',
    500,
    3,
    'Advanced',
    1000
),
(
    'Starter Warmup #12',
    'Completed warmup round on fundamental data structures.',
    (NOW() AT TIME ZONE 'UTC') - INTERVAL '3 days',
    (NOW() AT TIME ZONE 'UTC') - INTERVAL '3 days' + INTERVAL '90 minutes',
    'Completed',
    0,
    1,
    'Beginner',
    150
);

-- Link 3 problems to the live contest
INSERT INTO contest_problems (contest_id, problem_id, problem_code, points, display_order)
SELECT c.id, p.id, 'A', 100, 1
FROM contests c, problems p
WHERE c.title = 'CodeArena Live Sprint #1' AND p.slug = 'two-sum';

INSERT INTO contest_problems (contest_id, problem_id, problem_code, points, display_order)
SELECT c.id, p.id, 'B', 150, 2
FROM contests c, problems p
WHERE c.title = 'CodeArena Live Sprint #1' AND p.slug = 'valid-parentheses';

INSERT INTO contest_problems (contest_id, problem_id, problem_code, points, display_order)
SELECT c.id, p.id, 'C', 200, 3
FROM contests c, problems p
WHERE c.title = 'CodeArena Live Sprint #1' AND p.slug = 'climbing-stairs';

-- Link problems to upcoming and past contests as well
INSERT INTO contest_problems (contest_id, problem_id, problem_code, points, display_order)
SELECT c.id, p.id, 'A', 100, 1
FROM contests c, problems p
WHERE c.title = 'Weekly CodeArena #48' AND p.slug = 'binary-search';

INSERT INTO contest_problems (contest_id, problem_id, problem_code, points, display_order)
SELECT c.id, p.id, 'B', 200, 2
FROM contests c, problems p
WHERE c.title = 'Weekly CodeArena #48' AND p.slug = 'longest-substring';

INSERT INTO contest_problems (contest_id, problem_id, problem_code, points, display_order)
SELECT c.id, p.id, 'C', 300, 3
FROM contests c, problems p
WHERE c.title = 'Weekly CodeArena #48' AND p.slug = 'coin-change';

INSERT INTO contest_problems (contest_id, problem_id, problem_code, points, display_order)
SELECT c.id, p.id, 'A', 100, 1
FROM contests c, problems p
WHERE c.title = 'Starter Warmup #12' AND p.slug = 'two-sum';

COMMIT;
