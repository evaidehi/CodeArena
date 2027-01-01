BEGIN;

CREATE TABLE contest_problems (
    id SERIAL PRIMARY KEY,
    contest_id INTEGER NOT NULL REFERENCES contests(id) ON DELETE CASCADE,
    problem_id INTEGER NOT NULL REFERENCES problems(id) ON DELETE CASCADE,
    problem_code VARCHAR(10) NOT NULL,
    points INTEGER NOT NULL DEFAULT 100 CHECK (points >= 0),
    display_order INTEGER NOT NULL DEFAULT 1,
    UNIQUE (contest_id, problem_id),
    UNIQUE (contest_id, problem_code)
);

COMMIT;
