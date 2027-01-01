BEGIN;

CREATE TABLE xp_transactions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    amount INTEGER NOT NULL CHECK (amount <> 0),
    source_type VARCHAR(30) NOT NULL
        CHECK (source_type IN ('Problem', 'Daily', 'Contest', 'Battle', 'Quest', 'Milestone', 'Achievement')),
    source_id INTEGER,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_xp_transactions_user_created ON xp_transactions (user_id, created_at DESC);

CREATE UNIQUE INDEX idx_xp_unique_source
    ON xp_transactions (user_id, source_type, source_id)
    WHERE source_id IS NOT NULL;

COMMIT;
