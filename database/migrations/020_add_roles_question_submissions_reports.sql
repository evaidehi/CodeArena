BEGIN;

ALTER TABLE users
    ADD COLUMN IF NOT EXISTS role VARCHAR(20) NOT NULL DEFAULT 'user'
        CHECK (role IN ('user', 'admin'));

ALTER TABLE problems
    ADD COLUMN IF NOT EXISTS is_hidden BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS is_approved BOOLEAN NOT NULL DEFAULT TRUE;

ALTER TABLE xp_transactions
    DROP CONSTRAINT IF EXISTS xp_transactions_source_type_check;

ALTER TABLE xp_transactions
    ADD CONSTRAINT xp_transactions_source_type_check
    CHECK (source_type IN ('Problem', 'Daily', 'Contest', 'Battle', 'Quest', 'Milestone', 'Achievement', 'QuestionContribution'));

CREATE TABLE IF NOT EXISTS question_submissions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(150) NOT NULL,
    statement TEXT NOT NULL,
    difficulty VARCHAR(20) NOT NULL CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
    topic VARCHAR(100) NOT NULL,
    input_format TEXT,
    output_format TEXT,
    constraints TEXT,
    examples JSONB NOT NULL DEFAULT '[]'::jsonb,
    hidden_tests JSONB NOT NULL DEFAULT '[]'::jsonb,
    reference_solution TEXT NOT NULL,
    reference_language VARCHAR(20) NOT NULL CHECK (reference_language IN ('javascript', 'python', 'cpp', 'java')),
    judge_passed BOOLEAN NOT NULL DEFAULT FALSE,
    judge_summary TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Approved', 'Rejected')),
    rejection_reason TEXT,
    approved_problem_id INTEGER REFERENCES problems(id) ON DELETE SET NULL,
    reviewed_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    reviewed_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_question_submissions_user_status ON question_submissions (user_id, status);
CREATE INDEX IF NOT EXISTS idx_question_submissions_status ON question_submissions (status, created_at DESC);

CREATE TABLE IF NOT EXISTS community_reports (
    id SERIAL PRIMARY KEY,
    reporter_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    target_type VARCHAR(20) NOT NULL CHECK (target_type IN ('post', 'comment')),
    target_id INTEGER NOT NULL,
    reason VARCHAR(300) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Resolved', 'Dismissed')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (reporter_id, target_type, target_id)
);

CREATE INDEX IF NOT EXISTS idx_community_reports_status ON community_reports (status, created_at DESC);

COMMIT;
