CREATE TABLE submissions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    problem_id INTEGER NOT NULL REFERENCES problems(id) ON DELETE CASCADE,
    code TEXT NOT NULL,
    language VARCHAR(30) NOT NULL,
    status VARCHAR(50) DEFAULT 'Pending',
    execution_time INTEGER,
    memory_used INTEGER,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);