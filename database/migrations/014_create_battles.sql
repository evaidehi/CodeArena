BEGIN;

CREATE TABLE battle_rooms (
    id SERIAL PRIMARY KEY,
    room_code VARCHAR(20) UNIQUE NOT NULL,
    title VARCHAR(150) NOT NULL,
    host_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    problem_id INTEGER REFERENCES problems(id) ON DELETE SET NULL,
    room_type VARCHAR(20) NOT NULL DEFAULT 'Public'
        CHECK (room_type IN ('Public', 'Private')),
    difficulty VARCHAR(20) NOT NULL
        CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
    topic VARCHAR(100),
    duration_minutes INTEGER NOT NULL DEFAULT 30 CHECK (duration_minutes > 0),
    max_players INTEGER NOT NULL DEFAULT 4 CHECK (max_players >= 2),
    status VARCHAR(20) NOT NULL DEFAULT 'Waiting'
        CHECK (status IN ('Waiting', 'Upcoming', 'Live', 'Ended')),
    started_at TIMESTAMP,
    ended_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CHECK (ended_at IS NULL OR started_at IS NULL OR ended_at >= started_at)
);

CREATE INDEX idx_battle_rooms_status ON battle_rooms (status);

CREATE TABLE battle_participants (
    id SERIAL PRIMARY KEY,
    battle_id INTEGER NOT NULL REFERENCES battle_rooms(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status VARCHAR(20) NOT NULL DEFAULT 'Joined'
        CHECK (status IN ('Invited', 'Joined', 'Left', 'Finished')),
    result VARCHAR(20) NOT NULL DEFAULT 'Pending'
        CHECK (result IN ('Pending', 'Win', 'Loss', 'Draw')),
    score INTEGER NOT NULL DEFAULT 0 CHECK (score >= 0),
    rating_delta INTEGER NOT NULL DEFAULT 0,
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (battle_id, user_id)
);

CREATE INDEX idx_battle_participants_user ON battle_participants (user_id);

COMMIT;
