BEGIN;

CREATE TABLE saved_problems (
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    problem_id INTEGER NOT NULL REFERENCES problems(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, problem_id)
);

CREATE TABLE daily_challenges (
    id SERIAL PRIMARY KEY,
    challenge_date DATE UNIQUE NOT NULL,
    problem_id INTEGER NOT NULL REFERENCES problems(id) ON DELETE CASCADE,
    bonus_xp INTEGER NOT NULL DEFAULT 50 CHECK (bonus_xp >= 0),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

COMMIT;
