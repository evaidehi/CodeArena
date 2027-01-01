BEGIN;

CREATE TABLE quests (
    id SERIAL PRIMARY KEY,
    code VARCHAR(60) UNIQUE NOT NULL,
    title VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    quest_type VARCHAR(20) NOT NULL
        CHECK (quest_type IN ('Daily', 'Weekly', 'Milestone')),
    metric_type VARCHAR(50) NOT NULL,
    target_count INTEGER NOT NULL CHECK (target_count >= 1),
    xp_reward INTEGER NOT NULL DEFAULT 0 CHECK (xp_reward >= 0),
    reward_label VARCHAR(120),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE user_quests (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    quest_id INTEGER NOT NULL REFERENCES quests(id) ON DELETE CASCADE,
    -- e.g. '2026-12-30' for Daily, '2026-W53' for Weekly, 'lifetime' for Milestone
    period_key VARCHAR(20) NOT NULL,
    current_progress INTEGER NOT NULL DEFAULT 0 CHECK (current_progress >= 0),
    status VARCHAR(20) NOT NULL DEFAULT 'In Progress'
        CHECK (status IN ('In Progress', 'Completed', 'Claimed')),
    claimed_at TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (user_id, quest_id, period_key)
);

CREATE INDEX idx_user_quests_user_period ON user_quests (user_id, period_key);

COMMIT;
