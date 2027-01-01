BEGIN;

-- One shared collaborative code document per battle room
CREATE TABLE battle_code_sessions (
    id SERIAL PRIMARY KEY,
    battle_id INTEGER NOT NULL UNIQUE REFERENCES battle_rooms(id) ON DELETE CASCADE,
    language VARCHAR(30) NOT NULL DEFAULT 'javascript',
    shared_code TEXT NOT NULL DEFAULT '',
    last_edited_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    version INTEGER NOT NULL DEFAULT 1 CHECK (version >= 1),
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Individual final/evaluated battle submissions (separate from Practice/Contest submissions)
CREATE TABLE battle_submissions (
    id SERIAL PRIMARY KEY,
    battle_id INTEGER NOT NULL REFERENCES battle_rooms(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    problem_id INTEGER NOT NULL REFERENCES problems(id) ON DELETE RESTRICT,
    code TEXT NOT NULL,
    language VARCHAR(30) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'Pending'
        CHECK (status IN (
            'Pending',
            'Accepted',
            'Wrong Answer',
            'Time Limit Exceeded',
            'Memory Limit Exceeded',
            'Runtime Error',
            'Compilation Error'
        )),
    score INTEGER NOT NULL DEFAULT 0 CHECK (score >= 0),
    execution_time INTEGER,
    memory_used INTEGER,
    is_final BOOLEAN NOT NULL DEFAULT FALSE,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_battle_submissions_battle_user ON battle_submissions (battle_id, user_id);
CREATE INDEX idx_battle_submissions_battle_score ON battle_submissions (battle_id, score DESC);

CREATE UNIQUE INDEX idx_battle_submissions_one_final
    ON battle_submissions (battle_id, user_id)
    WHERE is_final = TRUE;

COMMIT;
