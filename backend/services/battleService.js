const crypto = require("crypto");
const pool = require("../config/db");
const { flushAndSaveCoopDoc } = require("./coopService");

function generateRoomCode() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "";
    const bytes = crypto.randomBytes(6);
    for (let i = 0; i < 6; i++) {
        code += chars[bytes[i] % chars.length];
    }
    return code;
}

// Ends any Live battle whose end_time (ended_at) has passed.
async function syncExpiredBattle(roomCode) {
    await pool.query(
        `UPDATE battle_rooms
         SET status = 'Ended'
         WHERE room_code = $1
           AND status = 'Live'
           AND ended_at IS NOT NULL
           AND (NOW() AT TIME ZONE 'UTC') >= ended_at`,
        [roomCode]
    );
}

async function syncAllExpiredBattles() {
    await pool.query(
        `UPDATE battle_rooms
         SET status = 'Ended'
         WHERE status = 'Live'
           AND ended_at IS NOT NULL
           AND (NOW() AT TIME ZONE 'UTC') >= ended_at`
    );
}

async function listRooms(userId) {
    await syncAllExpiredBattles();

    const result = await pool.query(
        `SELECT br.id, br.room_code, br.title, br.host_id, br.room_type, br.battle_mode,
                br.difficulty, br.topic, br.duration_minutes, br.max_players, br.status,
                to_char(br.started_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS started_at_iso,
                to_char(br.ended_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS ended_at_iso,
                COALESCE(u.username, 'Deleted user') AS host_username,
                p.slug AS problem_slug, p.title AS problem_title,
                (SELECT COUNT(*)::int FROM battle_participants bp WHERE bp.battle_id = br.id AND bp.status IN ('Joined', 'Finished')) AS player_count,
                EXISTS (
                    SELECT 1 FROM battle_participants bp
                    WHERE bp.battle_id = br.id AND bp.user_id = $1 AND bp.status IN ('Joined', 'Finished')
                ) AS is_participant
         FROM battle_rooms br
         LEFT JOIN users u ON u.id = br.host_id
         LEFT JOIN problems p ON p.id = br.problem_id
         WHERE br.closed_by_host = FALSE
           AND (br.room_type = 'Public'
            OR br.host_id = $1
            OR EXISTS (
                SELECT 1 FROM battle_participants bp
                WHERE bp.battle_id = br.id AND bp.user_id = $1 AND bp.status IN ('Joined', 'Finished')
            ))
         ORDER BY
            CASE br.status WHEN 'Live' THEN 0 WHEN 'Waiting' THEN 1 WHEN 'Upcoming' THEN 2 ELSE 3 END ASC,
            br.created_at DESC
         LIMIT 50`,
        [userId || null]
    );

    return result.rows.map((row) => ({
        id: row.id,
        roomCode: row.room_code,
        title: row.title,
        hostId: row.host_id,
        hostUsername: row.host_username,
        roomType: row.room_type,
        battleMode: row.battle_mode || "Competitive",
        difficulty: row.difficulty,
        topic: row.topic,
        durationMinutes: Number(row.duration_minutes) || 30,
        maxPlayers: Number(row.max_players) || 4,
        status: row.status,
        startedAt: row.started_at_iso,
        endedAt: row.ended_at_iso,
        problemSlug: row.problem_slug,
        problemTitle: row.problem_title,
        playerCount: row.player_count,
        isParticipant: Boolean(row.is_participant)
    }));
}

async function createRoom({ hostId, title, roomType, battleMode = "Competitive", problemSlug, durationMinutes, maxPlayers }) {
    const probRes = await pool.query(
        "SELECT id, slug, title, difficulty, topic, starter_code FROM problems WHERE slug = $1 LIMIT 1",
        [problemSlug]
    );
    if (probRes.rows.length === 0) {
        const err = new Error("Selected problem was not found.");
        err.code = "NOT_FOUND";
        throw err;
    }
    const prob = probRes.rows[0];

    let roomCode = generateRoomCode();
    for (let attempt = 0; attempt < 5; attempt++) {
        const dup = await pool.query(
            "SELECT 1 FROM battle_rooms WHERE room_code = $1 LIMIT 1",
            [roomCode]
        );
        if (dup.rows.length === 0) break;
        roomCode = generateRoomCode();
    }

    const client = await pool.connect();
    try {
        await client.query("BEGIN");

        const cleanMode = battleMode === "Coop" ? "Coop" : "Competitive";
        const inserted = await client.query(
            `INSERT INTO battle_rooms (room_code, title, host_id, problem_id, room_type, battle_mode, difficulty, topic, duration_minutes, max_players, status)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'Waiting')
             RETURNING id, room_code, title, room_type, battle_mode, difficulty, topic, duration_minutes, max_players, status`,
            [
                roomCode,
                title,
                hostId,
                prob.id,
                roomType,
                cleanMode,
                prob.difficulty,
                prob.topic,
                durationMinutes,
                maxPlayers
            ]
        );

        const room = inserted.rows[0];

        await client.query(
            `INSERT INTO battle_participants (battle_id, user_id, status)
             VALUES ($1, $2, 'Joined')`,
            [room.id, hostId]
        );

        await client.query("COMMIT");
        return room.room_code;
    } catch (error) {
        await client.query("ROLLBACK").catch(() => { });
        throw error;
    } finally {
        client.release();
    }
}

async function getScoreboard(battleId, revealCode) {
    const res = await pool.query(
        `SELECT bp.user_id,
                COALESCE(u.username, 'Deleted user') AS username,
                u.full_name,
                bp.status AS participant_status, bp.joined_at,
                BOOL_OR(bs.status = 'Accepted') AS accepted,
                COUNT(bs.id) FILTER (WHERE bs.status NOT IN ('Accepted', 'Compilation Error', 'Pending'))::int AS wrong_tries,
                MIN(bs.submitted_at) FILTER (WHERE bs.status = 'Accepted') AS first_accepted_at,
                (
                    SELECT bs2.status
                    FROM battle_submissions bs2
                    WHERE bs2.battle_id = bp.battle_id AND bs2.user_id = bp.user_id
                    ORDER BY bs2.submitted_at DESC, bs2.id DESC
                    LIMIT 1
                ) AS last_status,
                (
                    SELECT bs2.code
                    FROM battle_submissions bs2
                    WHERE bs2.battle_id = bp.battle_id AND bs2.user_id = bp.user_id
                    ORDER BY (bs2.status = 'Accepted') DESC, bs2.submitted_at DESC, bs2.id DESC
                    LIMIT 1
                ) AS latest_code,
                (
                    SELECT bs2.language
                    FROM battle_submissions bs2
                    WHERE bs2.battle_id = bp.battle_id AND bs2.user_id = bp.user_id
                    ORDER BY (bs2.status = 'Accepted') DESC, bs2.submitted_at DESC, bs2.id DESC
                    LIMIT 1
                ) AS latest_language
         FROM battle_participants bp
         LEFT JOIN users u ON u.id = bp.user_id
         LEFT JOIN battle_submissions bs ON bs.battle_id = bp.battle_id AND bs.user_id = bp.user_id
         WHERE bp.battle_id = $1 AND bp.status IN ('Joined', 'Finished')
         GROUP BY bp.battle_id, bp.user_id, u.username, u.full_name, bp.status, bp.joined_at
         ORDER BY
            BOOL_OR(bs.status = 'Accepted') DESC NULLS LAST,
            COUNT(bs.id) FILTER (WHERE bs.status NOT IN ('Accepted', 'Compilation Error', 'Pending')) ASC,
            MIN(bs.submitted_at) FILTER (WHERE bs.status = 'Accepted') ASC NULLS LAST,
            bp.joined_at ASC`,
        [battleId]
    );

    return res.rows.map((row, idx) => ({
        rank: idx + 1,
        userId: row.user_id,
        username: row.username,
        fullName: row.full_name,
        participantStatus: row.participant_status,
        accepted: Boolean(row.accepted),
        wrongTries: row.wrong_tries,
        lastStatus: row.last_status || "No submissions",
        firstAcceptedAt: row.first_accepted_at,
        // Never expose a player's code until the battle has ended.
        code: revealCode ? (row.latest_code || null) : null,
        language: revealCode ? (row.latest_language || null) : null
    }));
}

async function getRoomState(roomCode, viewerUserId = null, { includeClosed = false } = {}) {
    const cleanCode = String(roomCode || "").trim().toUpperCase();
    await syncExpiredBattle(cleanCode);

    const res = await pool.query(
        `SELECT br.id, br.room_code, br.title, br.host_id, br.room_type, br.battle_mode,
                br.difficulty, br.topic, br.duration_minutes, br.max_players, br.status, br.closed_by_host,
                to_char(br.started_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS started_at_iso,
                to_char(br.ended_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS ended_at_iso,
                COALESCE(u.username, 'Deleted user') AS host_username,
                p.id AS problem_id, p.slug AS problem_slug, p.title AS problem_title,
                p.description AS problem_description, p.difficulty AS problem_difficulty,
                p.topic AS problem_topic, p.input_format, p.output_format, p.constraints,
                p.starter_code, p.hints
         FROM battle_rooms br
         LEFT JOIN users u ON u.id = br.host_id
         LEFT JOIN problems p ON p.id = br.problem_id
         WHERE br.room_code = $1
         LIMIT 1`,
        [cleanCode]
    );

    if (res.rows.length === 0) return null;
    const row = res.rows[0];
    if (row.closed_by_host && !includeClosed) return null;
    const revealCode = row.status === "Ended" || row.battle_mode === "Coop";

    const [scoreboard, invitedRes, examplesRes] = await Promise.all([
        getScoreboard(row.id, revealCode),
        pool.query(
            `SELECT user_id FROM battle_participants
             WHERE battle_id = $1 AND status = 'Invited'`,
            [row.id]
        ),
        row.problem_id
            ? pool.query(
                `SELECT id, input, expected_output, explanation
                 FROM test_cases
                 WHERE problem_id = $1 AND is_hidden = FALSE
                 ORDER BY order_index ASC, id ASC`,
                [row.problem_id]
            )
            : Promise.resolve({ rows: [] })
    ]);

    const isParticipant = viewerUserId
        ? scoreboard.some((p) => p.userId === viewerUserId)
        : false;

    return {
        id: row.id,
        roomCode: row.room_code,
        title: row.title,
        hostId: row.host_id,
        hostUsername: row.host_username,
        isHost: Boolean(viewerUserId && row.host_id === viewerUserId),
        isParticipant,
        roomType: row.room_type,
        battleMode: row.battle_mode || "Competitive",
        difficulty: row.difficulty,
        topic: row.topic,
        durationMinutes: Number(row.duration_minutes) || 30,
        maxPlayers: Number(row.max_players) || 4,
        status: row.status,
        closedByHost: Boolean(row.closed_by_host),
        startedAt: row.started_at_iso,
        endedAt: row.ended_at_iso,
        invitedUserIds: invitedRes.rows.map((r) => r.user_id),
        problem: row.problem_id
            ? {
                id: row.problem_id,
                slug: row.problem_slug,
                title: row.problem_title,
                description: row.problem_description,
                difficulty: row.problem_difficulty,
                topic: row.problem_topic,
                inputFormat: row.input_format,
                outputFormat: row.output_format,
                constraints: row.constraints,
                starterCode: row.starter_code || {},
                hints: row.hints || [],
                examples: examplesRes.rows.map((e) => ({
                    id: e.id,
                    input: e.input,
                    output: e.expected_output,
                    explanation: e.explanation
                }))
            }
            : null,
        scoreboard
    };
}

async function joinRoom({ roomCode, userId }) {
    const cleanCode = String(roomCode || "").trim().toUpperCase();
    await syncExpiredBattle(cleanCode);

    const roomRes = await pool.query(
        "SELECT id, status, max_players, closed_by_host FROM battle_rooms WHERE room_code = $1 LIMIT 1",
        [cleanCode]
    );
    if (roomRes.rows.length === 0 || roomRes.rows[0].closed_by_host) {
        const err = new Error("Battle room not found.");
        err.code = "NOT_FOUND";
        throw err;
    }
    const room = roomRes.rows[0];

    const existing = await pool.query(
        "SELECT id, status FROM battle_participants WHERE battle_id = $1 AND user_id = $2 LIMIT 1",
        [room.id, userId]
    );

    if (existing.rows.length > 0 && (existing.rows[0].status === "Joined" || existing.rows[0].status === "Finished")) {
        // Rejoining existing room on refresh
        return getRoomState(cleanCode, userId);
    }

    if (room.status === "Ended") {
        const err = new Error("This battle has already ended.");
        err.code = "ENDED";
        throw err;
    }

    const countRes = await pool.query(
        "SELECT COUNT(*)::int AS total FROM battle_participants WHERE battle_id = $1 AND status IN ('Joined', 'Finished')",
        [room.id]
    );
    if (countRes.rows[0].total >= room.max_players) {
        const err = new Error("This battle room is full.");
        err.code = "FULL";
        throw err;
    }

    await pool.query(
        `INSERT INTO battle_participants (battle_id, user_id, status)
         VALUES ($1, $2, 'Joined')
         ON CONFLICT (battle_id, user_id)
         DO UPDATE SET status = 'Joined'`,
        [room.id, userId]
    );

    return getRoomState(cleanCode, userId);
}

async function startRoom({ roomCode, hostId }) {
    const cleanCode = String(roomCode || "").trim().toUpperCase();

    const roomRes = await pool.query(
        "SELECT id, host_id, status, duration_minutes FROM battle_rooms WHERE room_code = $1 LIMIT 1",
        [cleanCode]
    );
    if (roomRes.rows.length === 0) {
        const err = new Error("Battle room not found.");
        err.code = "NOT_FOUND";
        throw err;
    }
    const room = roomRes.rows[0];

    if (room.host_id !== hostId) {
        const err = new Error("Only the host can start this battle.");
        err.code = "FORBIDDEN";
        throw err;
    }

    if (room.status !== "Waiting") {
        const err = new Error("This battle has already started or ended.");
        err.code = "INVALID_STATE";
        throw err;
    }

    await pool.query(
        `UPDATE battle_rooms
         SET status = 'Live',
             started_at = (NOW() AT TIME ZONE 'UTC'),
             ended_at = (NOW() AT TIME ZONE 'UTC') + ($1 || ' minutes')::interval
         WHERE id = $2`,
        [String(room.duration_minutes), room.id]
    );

    return getRoomState(cleanCode, hostId);
}

async function endRoom(roomCode) {
    const cleanCode = String(roomCode || "").trim().toUpperCase();
    await pool.query(
        `UPDATE battle_rooms
         SET status = 'Ended',
             ended_at = COALESCE(ended_at, NOW() AT TIME ZONE 'UTC')
         WHERE room_code = $1 AND status <> 'Ended'`,
        [cleanCode]
    );
    return getRoomState(cleanCode, null);
}

async function verifyBattleSubmit({ roomCode, userId }) {
    const cleanCode = String(roomCode || "").trim().toUpperCase();
    await syncExpiredBattle(cleanCode);

    const roomRes = await pool.query(
        `SELECT br.id, br.room_code, br.status, br.battle_mode, br.problem_id, p.slug, p.title, p.xp_reward
         FROM battle_rooms br
         JOIN problems p ON p.id = br.problem_id
         WHERE br.room_code = $1
         LIMIT 1`,
        [cleanCode]
    );

    if (roomRes.rows.length === 0) {
        const err = new Error("Battle room not found.");
        err.code = "NOT_FOUND";
        throw err;
    }
    const room = roomRes.rows[0];

    if (room.status !== "Live") {
        const err = new Error(
            room.status === "Waiting"
                ? "The host has not started the battle yet."
                : "This battle has already ended."
        );
        err.code = "NOT_LIVE";
        throw err;
    }

    const partRes = await pool.query(
        "SELECT id FROM battle_participants WHERE battle_id = $1 AND user_id = $2 AND status IN ('Joined', 'Finished') LIMIT 1",
        [room.id, userId]
    );
    if (partRes.rows.length === 0) {
        const err = new Error("Spectators cannot submit code. Join as a player first.");
        err.code = "NOT_PARTICIPANT";
        throw err;
    }

    return {
        battleId: room.id,
        roomCode: room.room_code,
        battleMode: room.battle_mode || "Competitive",
        problem: {
            id: room.problem_id,
            slug: room.slug,
            title: room.title,
            xpReward: Number(room.xp_reward) || 0
        }
    };
}

async function saveBattleSubmission({
    battleId,
    roomCode,
    userId,
    problemId,
    code,
    language,
    isAccepted,
    status,
    executionTimeMs,
    memoryUsedKb
}) {
    const score = isAccepted ? 100 : 0;

    const inserted = await pool.query(
        `INSERT INTO battle_submissions (battle_id, user_id, problem_id, code, language, status, score, execution_time, memory_used)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         RETURNING id, status, score, submitted_at`,
        [
            battleId,
            userId,
            problemId,
            code,
            language,
            status,
            score,
            Number.isFinite(executionTimeMs) ? executionTimeMs : null,
            Number.isFinite(memoryUsedKb) ? memoryUsedKb : null
        ]
    );

    if (isAccepted) {
        await pool.query(
            `UPDATE battle_participants
             SET score = GREATEST(score, 100), status = 'Finished'
             WHERE battle_id = $1 AND user_id = $2`,
            [battleId, userId]
        );
    }

    const scoreboard = await getScoreboard(battleId, false);
    return {
        submission: inserted.rows[0],
        scoreboard
    };
}

async function inviteFriend({ roomCode, inviterId, friendUserId }) {
    const cleanCode = String(roomCode || "").trim().toUpperCase();
    await syncExpiredBattle(cleanCode);

    const roomRes = await pool.query(
        `SELECT br.id, br.room_code, br.title, br.battle_mode, br.room_type, br.difficulty,
                br.duration_minutes, br.max_players, br.status, br.closed_by_host, u.username AS inviter_username
         FROM battle_rooms br
         JOIN users u ON u.id = $2
         WHERE br.room_code = $1
         LIMIT 1`,
        [cleanCode, inviterId]
    );
    if (roomRes.rows.length === 0 || roomRes.rows[0].closed_by_host) {
        const err = new Error("Battle room not found.");
        err.code = "NOT_FOUND";
        throw err;
    }
    const room = roomRes.rows[0];

    if (room.status === "Ended") {
        const err = new Error("Cannot invite friends to an ended battle.");
        err.code = "ENDED";
        throw err;
    }

    // Only room members can invite
    const memberRes = await pool.query(
        "SELECT 1 FROM battle_participants WHERE battle_id = $1 AND user_id = $2 AND status IN ('Joined', 'Finished') LIMIT 1",
        [room.id, inviterId]
    );
    if (memberRes.rows.length === 0) {
        const err = new Error("Only room members can invite friends.");
        err.code = "FORBIDDEN";
        throw err;
    }

    // Only accepted friends can be invited
    const friendRes = await pool.query(
        `SELECT 1 FROM friendships
         WHERE LEAST(requester_id, addressee_id) = LEAST($1::int, $2::int)
           AND GREATEST(requester_id, addressee_id) = GREATEST($1::int, $2::int)
           AND status = 'Accepted'
         LIMIT 1`,
        [inviterId, friendUserId]
    );
    if (friendRes.rows.length === 0) {
        const err = new Error("You can only invite accepted friends.");
        err.code = "NOT_FRIEND";
        throw err;
    }

    const existing = await pool.query(
        "SELECT id, status FROM battle_participants WHERE battle_id = $1 AND user_id = $2 LIMIT 1",
        [room.id, friendUserId]
    );
    if (existing.rows.length > 0 && (existing.rows[0].status === "Joined" || existing.rows[0].status === "Finished")) {
        const err = new Error("This friend is already in the room.");
        err.code = "ALREADY_IN_ROOM";
        throw err;
    }
    if (existing.rows.length > 0 && existing.rows[0].status === "Invited") {
        const err = new Error("This friend already has a pending invite.");
        err.code = "ALREADY_INVITED";
        throw err;
    }

    const countRes = await pool.query(
        "SELECT COUNT(*)::int AS total FROM battle_participants WHERE battle_id = $1 AND status IN ('Joined', 'Finished')",
        [room.id]
    );
    if (countRes.rows[0].total >= room.max_players) {
        const err = new Error("This battle room is already full.");
        err.code = "FULL";
        throw err;
    }

    await pool.query(
        `INSERT INTO battle_participants (battle_id, user_id, status)
         VALUES ($1, $2, 'Invited')
         ON CONFLICT (battle_id, user_id)
         DO UPDATE SET status = 'Invited'`,
        [room.id, friendUserId]
    );

    return {
        roomCode: room.room_code,
        title: room.title,
        battleMode: room.battle_mode || "Competitive",
        roomType: room.room_type,
        difficulty: room.difficulty,
        durationMinutes: Number(room.duration_minutes) || 30,
        status: room.status,
        inviterUsername: room.inviter_username
    };
}

async function listMyInvites(userId) {
    await syncAllExpiredBattles();

    const res = await pool.query(
        `SELECT br.room_code, br.title, br.battle_mode, br.room_type, br.difficulty,
                br.duration_minutes, br.max_players, br.status,
                COALESCE(u.username, 'Deleted user') AS host_username,
                (SELECT COUNT(*)::int FROM battle_participants bp2 WHERE bp2.battle_id = br.id AND bp2.status IN ('Joined', 'Finished')) AS player_count
         FROM battle_participants bp
         JOIN battle_rooms br ON br.id = bp.battle_id
         LEFT JOIN users u ON u.id = br.host_id
         WHERE bp.user_id = $1
           AND bp.status = 'Invited'
           AND br.status <> 'Ended'
           AND br.closed_by_host = FALSE
         ORDER BY bp.joined_at DESC`,
        [userId]
    );

    return res.rows.map((row) => ({
        roomCode: row.room_code,
        title: row.title,
        battleMode: row.battle_mode || "Competitive",
        roomType: row.room_type,
        difficulty: row.difficulty,
        durationMinutes: Number(row.duration_minutes) || 30,
        maxPlayers: Number(row.max_players) || 4,
        playerCount: row.player_count,
        status: row.status,
        hostUsername: row.host_username
    }));
}

async function respondToInvite({ roomCode, userId, action }) {
    const cleanCode = String(roomCode || "").trim().toUpperCase();
    await syncExpiredBattle(cleanCode);

    const roomRes = await pool.query(
        "SELECT id, status, max_players, closed_by_host FROM battle_rooms WHERE room_code = $1 LIMIT 1",
        [cleanCode]
    );
    if (roomRes.rows.length === 0 || roomRes.rows[0].closed_by_host) {
        const err = new Error("Battle room not found.");
        err.code = "NOT_FOUND";
        throw err;
    }
    const room = roomRes.rows[0];

    const invRes = await pool.query(
        "SELECT id, status FROM battle_participants WHERE battle_id = $1 AND user_id = $2 LIMIT 1",
        [room.id, userId]
    );
    if (invRes.rows.length === 0 || invRes.rows[0].status !== "Invited") {
        const err = new Error("Invite not found.");
        err.code = "NOT_FOUND";
        throw err;
    }

    if (action === "decline") {
        await pool.query(
            "DELETE FROM battle_participants WHERE id = $1",
            [invRes.rows[0].id]
        );
        return { declined: true, roomCode: cleanCode };
    }

    if (room.status === "Ended") {
        const err = new Error("This battle has already ended.");
        err.code = "ENDED";
        throw err;
    }

    const countRes = await pool.query(
        "SELECT COUNT(*)::int AS total FROM battle_participants WHERE battle_id = $1 AND status IN ('Joined', 'Finished')",
        [room.id]
    );
    if (countRes.rows[0].total >= room.max_players) {
        const err = new Error("This battle room is full.");
        err.code = "FULL";
        throw err;
    }

    await pool.query(
        "UPDATE battle_participants SET status = 'Joined' WHERE id = $1",
        [invRes.rows[0].id]
    );

    const updatedRoom = await getRoomState(cleanCode, userId);
    return { joined: true, room: updatedRoom };
}

async function hostEndRoom({ roomCode, hostId }) {
    const cleanCode = String(roomCode || "").trim().toUpperCase();

    const roomRes = await pool.query(
        "SELECT id, room_code, host_id, battle_mode, status, closed_by_host FROM battle_rooms WHERE room_code = $1 LIMIT 1",
        [cleanCode]
    );
    if (roomRes.rows.length === 0 || roomRes.rows[0].closed_by_host) {
        const err = new Error("Battle room not found.");
        err.code = "NOT_FOUND";
        throw err;
    }
    const room = roomRes.rows[0];

    if (room.host_id !== hostId) {
        const err = new Error("Only the host can end this room.");
        err.code = "FORBIDDEN";
        throw err;
    }

    if (room.battle_mode === "Coop") {
        await flushAndSaveCoopDoc(cleanCode);
    }

    const invRes = await pool.query(
        "SELECT user_id FROM battle_participants WHERE battle_id = $1 AND status = 'Invited'",
        [room.id]
    );
    const cancelledInviteeIds = invRes.rows.map((r) => r.user_id);

    await pool.query(
        "DELETE FROM battle_participants WHERE battle_id = $1 AND status = 'Invited'",
        [room.id]
    );

    await pool.query(
        `UPDATE battle_rooms
         SET status = 'Ended',
             closed_by_host = TRUE,
             ended_at = COALESCE(ended_at, NOW() AT TIME ZONE 'UTC')
         WHERE id = $1`,
        [room.id]
    );

    const finalRoom = await getRoomState(cleanCode, hostId, { includeClosed: true });
    return {
        room: finalRoom,
        cancelledInviteeIds
    };
}

async function listPastBattles(userId) {
    await syncAllExpiredBattles();

    const res = await pool.query(
        `SELECT br.id, br.room_code, br.title, br.host_id, br.room_type, br.battle_mode,
                br.difficulty, br.topic, br.duration_minutes, br.status, br.closed_by_host,
                to_char(COALESCE(br.ended_at, br.started_at, br.created_at) AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS battle_date_iso,
                COALESCE(u.username, 'Deleted user') AS host_username,
                p.slug AS problem_slug, p.title AS problem_title,
                bp_me.status AS my_participant_status,
                bp_me.score AS my_stored_score,
                bp_me.result AS my_stored_result
         FROM battle_rooms br
         LEFT JOIN users u ON u.id = br.host_id
         LEFT JOIN problems p ON p.id = br.problem_id
         LEFT JOIN battle_participants bp_me ON bp_me.battle_id = br.id AND bp_me.user_id = $1
         WHERE (br.status = 'Ended' OR br.closed_by_host = TRUE)
           AND (
               br.host_id = $1
               OR (bp_me.user_id = $1 AND bp_me.status IN ('Joined', 'Finished', 'Left'))
           )
         ORDER BY COALESCE(br.ended_at, br.started_at, br.created_at) DESC, br.id DESC
         LIMIT 50`,
        [userId]
    );

    const rooms = [];
    for (const row of res.rows) {
        const partRes = await pool.query(
            `SELECT bp.user_id, COALESCE(u.username, 'Deleted user') AS username, bp.status,
                    COALESCE(MAX(bs.score), bp.score, 0)::int AS best_score,
                    BOOL_OR(bs.status = 'Accepted') AS accepted
             FROM battle_participants bp
             LEFT JOIN users u ON u.id = bp.user_id
             LEFT JOIN battle_submissions bs ON bs.battle_id = bp.battle_id AND bs.user_id = bp.user_id
             WHERE bp.battle_id = $1 AND bp.status IN ('Joined', 'Finished', 'Left')
             GROUP BY bp.user_id, u.username, bp.status, bp.score, bp.joined_at
             ORDER BY BOOL_OR(bs.status = 'Accepted') DESC NULLS LAST, COALESCE(MAX(bs.score), bp.score, 0) DESC, bp.joined_at ASC`,
            [row.id]
        );

        const participants = partRes.rows.map((p) => ({
            userId: p.user_id,
            username: p.username,
            status: p.status,
            score: Number(p.best_score) || 0,
            accepted: Boolean(p.accepted)
        }));

        const me = participants.find((p) => p.userId === userId);
        const myScore = me ? me.score : (Number(row.my_stored_score) || 0);

        let myResult = "Ended";
        if (row.my_participant_status === "Left") {
            myResult = "Left Midway";
        } else if (row.battle_mode === "Coop") {
            myResult = me?.accepted ? "Completed" : (row.closed_by_host ? "Ended by Host" : "Incomplete");
        } else {
            const topScore = participants[0]?.score || 0;
            const winners = participants.filter((p) => p.accepted && p.score === topScore);
            if (me?.accepted && winners.some((w) => w.userId === userId)) {
                myResult = winners.length > 1 ? "Draw" : "Win";
            } else if (participants.some((p) => p.accepted)) {
                myResult = "Loss";
            } else if (row.closed_by_host) {
                myResult = "Ended by Host";
            }
        }

        rooms.push({
            id: row.id,
            roomCode: row.room_code,
            title: row.title,
            battleMode: row.battle_mode || "Competitive",
            roomType: row.room_type,
            difficulty: row.difficulty,
            problemSlug: row.problem_slug,
            problemTitle: row.problem_title,
            date: row.battle_date_iso,
            closedByHost: Boolean(row.closed_by_host),
            participants,
            myScore,
            myResult
        });
    }

    return rooms;
}

module.exports = {
    listRooms,
    listPastBattles,
    createRoom,
    getRoomState,
    joinRoom,
    startRoom,
    endRoom,
    hostEndRoom,
    verifyBattleSubmit,
    saveBattleSubmission,
    inviteFriend,
    listMyInvites,
    respondToInvite
};
