BEGIN;

-- 1. users: profile details, rating, streaks, and safety checks
ALTER TABLE users
    ADD COLUMN IF NOT EXISTS bio TEXT,
    ADD COLUMN IF NOT EXISTS rating INTEGER NOT NULL DEFAULT 1200,
    ADD COLUMN IF NOT EXISTS current_streak INTEGER NOT NULL DEFAULT 0 CHECK (current_streak >= 0),
    ADD COLUMN IF NOT EXISTS longest_streak INTEGER NOT NULL DEFAULT 0 CHECK (longest_streak >= 0),
    ADD COLUMN IF NOT EXISTS last_active_date DATE,
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

ALTER TABLE users
    ADD CONSTRAINT chk_users_xp_non_negative CHECK (xp >= 0),
    ADD CONSTRAINT chk_users_level_positive CHECK (level >= 1),
    ADD CONSTRAINT chk_users_streak_order CHECK (longest_streak >= current_streak);

CREATE INDEX IF NOT EXISTS idx_users_xp_desc ON users (xp DESC);
CREATE INDEX IF NOT EXISTS idx_users_rating_desc ON users (rating DESC);

-- 2. problems: URL slug, per-language starter code, and hints
ALTER TABLE problems
    ADD COLUMN IF NOT EXISTS slug VARCHAR(120) UNIQUE,
    ADD COLUMN IF NOT EXISTS starter_code JSONB NOT NULL DEFAULT '{}'::jsonb,
    ADD COLUMN IF NOT EXISTS hints JSONB NOT NULL DEFAULT '[]'::jsonb;

ALTER TABLE problems
    ADD CONSTRAINT chk_problems_xp_non_negative CHECK (xp_reward >= 0);

-- 3. test_cases: optional explanation and ordering for visible examples
ALTER TABLE test_cases
    ADD COLUMN IF NOT EXISTS explanation TEXT,
    ADD COLUMN IF NOT EXISTS order_index INTEGER NOT NULL DEFAULT 0;

-- 4. submissions: regular Practice (contest_id IS NULL) and Contest submissions only
--    ON DELETE RESTRICT prevents contest submissions from turning into practice submissions.
--    (Battle submissions live separately in battle_submissions.)
ALTER TABLE submissions
    ADD COLUMN IF NOT EXISTS contest_id INTEGER REFERENCES contests(id) ON DELETE RESTRICT,
    ADD COLUMN IF NOT EXISTS score INTEGER NOT NULL DEFAULT 0 CHECK (score >= 0);

ALTER TABLE submissions
    ADD CONSTRAINT chk_submissions_status CHECK (
        status IN (
            'Pending',
            'Accepted',
            'Wrong Answer',
            'Time Limit Exceeded',
            'Memory Limit Exceeded',
            'Runtime Error',
            'Compilation Error'
        )
    );

CREATE INDEX IF NOT EXISTS idx_submissions_user_problem ON submissions (user_id, problem_id);
CREATE INDEX IF NOT EXISTS idx_submissions_contest_user ON submissions (contest_id, user_id);
CREATE INDEX IF NOT EXISTS idx_submissions_submitted_at ON submissions (submitted_at DESC);

-- 5. contests: level eligibility, tier label, prize XP, and valid time window
ALTER TABLE contests
    ADD COLUMN IF NOT EXISTS min_level INTEGER NOT NULL DEFAULT 1 CHECK (min_level >= 1),
    ADD COLUMN IF NOT EXISTS level_label VARCHAR(30) NOT NULL DEFAULT 'All Levels'
        CHECK (level_label IN ('Beginner', 'Intermediate', 'Advanced', 'All Levels')),
    ADD COLUMN IF NOT EXISTS prize_xp INTEGER NOT NULL DEFAULT 0 CHECK (prize_xp >= 0);

ALTER TABLE contests
    ADD CONSTRAINT chk_contests_time_range CHECK (end_time > start_time);

-- 6. contest_participants: leaderboard tie-breaking and status validation
ALTER TABLE contest_participants
    ADD COLUMN IF NOT EXISTS penalty_time_seconds INTEGER NOT NULL DEFAULT 0 CHECK (penalty_time_seconds >= 0),
    ADD COLUMN IF NOT EXISTS final_rank INTEGER CHECK (final_rank IS NULL OR final_rank >= 1);

ALTER TABLE contest_participants
    ADD CONSTRAINT chk_contest_participants_status CHECK (
        status IN ('Registered', 'Participating', 'Completed', 'Disqualified')
    );

CREATE INDEX IF NOT EXISTS idx_contest_leaderboard
    ON contest_participants (contest_id, score DESC, problems_solved DESC, penalty_time_seconds ASC);

COMMIT;
