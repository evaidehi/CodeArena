BEGIN;

ALTER TABLE battle_rooms
    ADD COLUMN IF NOT EXISTS battle_mode VARCHAR(20) NOT NULL DEFAULT 'Competitive'
        CHECK (battle_mode IN ('Competitive', 'Coop'));

ALTER TABLE battle_code_sessions
    ADD COLUMN IF NOT EXISTS ydoc_state BYTEA,
    ADD COLUMN IF NOT EXISTS custom_input TEXT NOT NULL DEFAULT '',
    ADD COLUMN IF NOT EXISTS last_result JSONB;

COMMIT;
