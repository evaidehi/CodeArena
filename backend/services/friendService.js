const pool = require("../config/db");

async function searchUsers({ q, currentUserId }) {
    const cleanQ = typeof q === "string" ? q.trim() : "";
    const values = [currentUserId];
    let filterSql = "";

    if (cleanQ) {
        values.push(`%${cleanQ}%`);
        filterSql = `AND (u.username ILIKE $2 OR COALESCE(u.full_name, '') ILIKE $2)`;
    }

    const result = await pool.query(
        `SELECT u.id, u.username, u.full_name, u.level, u.xp, u.bio,
                f.id AS friendship_id, f.status AS friendship_status,
                f.requester_id, f.addressee_id
         FROM users u
         LEFT JOIN friendships f
           ON LEAST(f.requester_id, f.addressee_id) = LEAST($1::int, u.id)
          AND GREATEST(f.requester_id, f.addressee_id) = GREATEST($1::int, u.id)
         WHERE u.id <> $1
         ${filterSql}
         ORDER BY u.xp DESC, u.id ASC
         LIMIT 30`,
        values
    );

    return result.rows.map((row) => {
        let relation = "None";
        if (row.friendship_status === "Accepted") {
            relation = "Friends";
        } else if (row.friendship_status === "Pending") {
            relation = row.requester_id === currentUserId ? "OutgoingPending" : "IncomingPending";
        } else if (row.friendship_status === "Rejected") {
            relation = "Rejected";
        }

        return {
            id: row.id,
            username: row.username,
            fullName: row.full_name,
            level: Number(row.level) || 1,
            xp: Number(row.xp) || 0,
            bio: row.bio || "",
            friendshipId: row.friendship_id || null,
            relation
        };
    });
}

async function listFriendsOverview(currentUserId) {
    const result = await pool.query(
        `SELECT f.id AS friendship_id, f.requester_id, f.addressee_id, f.status, f.updated_at,
                u.id AS user_id, u.username, u.full_name, u.level, u.xp, u.bio
         FROM friendships f
         JOIN users u
           ON u.id = CASE WHEN f.requester_id = $1 THEN f.addressee_id ELSE f.requester_id END
         WHERE f.requester_id = $1 OR f.addressee_id = $1
         ORDER BY f.updated_at DESC, f.id DESC`,
        [currentUserId]
    );

    const friends = [];
    const incomingRequests = [];
    const outgoingRequests = [];

    for (const row of result.rows) {
        const person = {
            friendshipId: row.friendship_id,
            userId: row.user_id,
            username: row.username,
            fullName: row.full_name,
            level: Number(row.level) || 1,
            xp: Number(row.xp) || 0,
            bio: row.bio || "",
            updatedAt: row.updated_at
        };

        if (row.status === "Accepted") {
            friends.push(person);
        } else if (row.status === "Pending") {
            if (row.addressee_id === currentUserId) {
                incomingRequests.push(person);
            } else {
                outgoingRequests.push(person);
            }
        }
    }

    return { friends, incomingRequests, outgoingRequests };
}

async function sendFriendRequest({ requesterId, addresseeId }) {
    if (requesterId === addresseeId) {
        const err = new Error("You cannot send a friend request to yourself.");
        err.code = "SELF_REQUEST";
        throw err;
    }

    const targetRes = await pool.query(
        "SELECT id FROM users WHERE id = $1 LIMIT 1",
        [addresseeId]
    );
    if (targetRes.rows.length === 0) {
        const err = new Error("User not found.");
        err.code = "NOT_FOUND";
        throw err;
    }

    const existingRes = await pool.query(
        `SELECT id, status
         FROM friendships
         WHERE LEAST(requester_id, addressee_id) = LEAST($1::int, $2::int)
           AND GREATEST(requester_id, addressee_id) = GREATEST($1::int, $2::int)
         LIMIT 1`,
        [requesterId, addresseeId]
    );

    if (existingRes.rows.length > 0) {
        const existing = existingRes.rows[0];
        if (existing.status === "Accepted") {
            const err = new Error("You are already friends with this user.");
            err.code = "DUPLICATE";
            throw err;
        }
        if (existing.status === "Pending") {
            const err = new Error("A friend request is already pending between you two.");
            err.code = "DUPLICATE";
            throw err;
        }

        // Reuse the Rejected row instead of creating a new row.
        const updated = await pool.query(
            `UPDATE friendships
             SET requester_id = $1,
                 addressee_id = $2,
                 status = 'Pending',
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $3
             RETURNING id, requester_id, addressee_id, status`,
            [requesterId, addresseeId, existing.id]
        );
        return { friendship: updated.rows[0], reusedRow: true };
    }

    const inserted = await pool.query(
        `INSERT INTO friendships (requester_id, addressee_id, status)
         VALUES ($1, $2, 'Pending')
         RETURNING id, requester_id, addressee_id, status`,
        [requesterId, addresseeId]
    );

    return { friendship: inserted.rows[0], reusedRow: false };
}

async function respondToRequest({ friendshipId, currentUserId, action }) {
    const existingRes = await pool.query(
        "SELECT id, requester_id, addressee_id, status FROM friendships WHERE id = $1 LIMIT 1",
        [friendshipId]
    );

    if (existingRes.rows.length === 0) {
        const err = new Error("Friend request not found.");
        err.code = "NOT_FOUND";
        throw err;
    }

    const row = existingRes.rows[0];
    if (row.addressee_id !== currentUserId) {
        const err = new Error("Only the recipient can accept or reject this request.");
        err.code = "FORBIDDEN";
        throw err;
    }

    if (row.status !== "Pending") {
        const err = new Error("This friend request has already been handled.");
        err.code = "INVALID_STATE";
        throw err;
    }

    const nextStatus = action === "accept" ? "Accepted" : "Rejected";
    const updated = await pool.query(
        `UPDATE friendships
         SET status = $1, updated_at = CURRENT_TIMESTAMP
         WHERE id = $2
         RETURNING id, requester_id, addressee_id, status`,
        [nextStatus, friendshipId]
    );

    return { friendship: updated.rows[0] };
}

async function removeFriend({ friendshipId, currentUserId }) {
    const existingRes = await pool.query(
        "SELECT id, requester_id, addressee_id FROM friendships WHERE id = $1 LIMIT 1",
        [friendshipId]
    );

    if (existingRes.rows.length === 0) {
        const err = new Error("Friendship not found.");
        err.code = "NOT_FOUND";
        throw err;
    }

    const row = existingRes.rows[0];
    if (row.requester_id !== currentUserId && row.addressee_id !== currentUserId) {
        const err = new Error("You are not allowed to remove this friendship.");
        err.code = "FORBIDDEN";
        throw err;
    }

    await pool.query("DELETE FROM friendships WHERE id = $1", [friendshipId]);
    return { removed: true, id: friendshipId };
}

module.exports = {
    searchUsers,
    listFriendsOverview,
    sendFriendRequest,
    respondToRequest,
    removeFriend
};
