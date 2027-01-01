BEGIN;

CREATE TABLE friendships (
    id SERIAL PRIMARY KEY,
    requester_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    addressee_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status VARCHAR(20) NOT NULL DEFAULT 'Pending'
        CHECK (status IN ('Pending', 'Accepted', 'Rejected')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CHECK (requester_id <> addressee_id)
);

-- Prevent duplicate pairs regardless of who sent the request (A->B or B->A).
-- Note: If a previous request between the same pair has status = 'Rejected',
-- sending a new request should UPDATE that row back to status = 'Pending'
-- (updating requester_id, addressee_id, and updated_at = CURRENT_TIMESTAMP)
-- rather than inserting a duplicate row.
CREATE UNIQUE INDEX idx_friendships_unique_pair
    ON friendships (LEAST(requester_id, addressee_id), GREATEST(requester_id, addressee_id));

CREATE INDEX idx_friendships_addressee_status ON friendships (addressee_id, status);
CREATE INDEX idx_friendships_requester_status ON friendships (requester_id, status);

COMMIT;
