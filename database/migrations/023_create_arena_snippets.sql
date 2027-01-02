BEGIN;

CREATE TABLE IF NOT EXISTS arena_snippets (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(120) NOT NULL,
    language VARCHAR(20) NOT NULL CHECK (language IN ('javascript', 'python', 'cpp', 'java')),
    code TEXT NOT NULL DEFAULT '',
    stdin TEXT NOT NULL DEFAULT '',
    is_shared BOOLEAN NOT NULL DEFAULT FALSE,
    share_code VARCHAR(32) UNIQUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_arena_snippets_user_updated
    ON arena_snippets(user_id, updated_at DESC);

COMMIT;
