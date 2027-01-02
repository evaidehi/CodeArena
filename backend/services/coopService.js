const Y = require("yjs");
const pool = require("../config/db");
const { levelForXp } = require("../config/xpConfig");

// In-memory cache of active Co-op Yjs documents keyed by uppercase roomCode.
const coopDocs = new Map();
const submitLocks = new Set();

function acquireSubmitLock(roomCode) {
    const key = String(roomCode).toUpperCase();
    if (submitLocks.has(key)) return false;
    submitLocks.add(key);
    return true;
}

function releaseSubmitLock(roomCode) {
    const key = String(roomCode).toUpperCase();
    submitLocks.delete(key);
}

async function persistCoopDoc(roomCode, entry) {
    const state = Buffer.from(Y.encodeStateAsUpdate(entry.ydoc));
    const sharedCode = entry.ydoc.getText("codemirror").toString();

    await pool.query(
        `UPDATE battle_code_sessions
         SET ydoc_state = $1,
             shared_code = $2,
             language = $3,
             custom_input = $4,
             last_result = $5,
             version = version + 1,
             updated_at = CURRENT_TIMESTAMP
         WHERE battle_id = $6`,
        [
            state,
            sharedCode,
            entry.language,
            entry.customInput,
            entry.lastResult ? JSON.stringify(entry.lastResult) : null,
            entry.battleId
        ]
    );
}

async function getOrLoadCoopSession(roomCode) {
    const cleanCode = String(roomCode || "").trim().toUpperCase();
    if (coopDocs.has(cleanCode)) {
        return coopDocs.get(cleanCode);
    }

    const roomRes = await pool.query(
        `SELECT br.id AS battle_id, br.battle_mode, p.starter_code
         FROM battle_rooms br
         LEFT JOIN problems p ON p.id = br.problem_id
         WHERE br.room_code = $1
         LIMIT 1`,
        [cleanCode]
    );
    if (roomRes.rows.length === 0) return null;

    const room = roomRes.rows[0];
    if (room.battle_mode !== "Coop") return null;

    let sessionRes = await pool.query(
        `SELECT id, language, shared_code, ydoc_state, custom_input, last_result
         FROM battle_code_sessions
         WHERE battle_id = $1
         LIMIT 1`,
        [room.battle_id]
    );

    const ydoc = new Y.Doc();
    let language = "javascript";
    let customInput = "";
    let lastResult = null;

    if (sessionRes.rows.length === 0) {
        const starter = (room.starter_code && room.starter_code.javascript) || "";
        ydoc.getText("codemirror").insert(0, starter);
        const state = Buffer.from(Y.encodeStateAsUpdate(ydoc));
        await pool.query(
            `INSERT INTO battle_code_sessions (battle_id, language, shared_code, ydoc_state, custom_input)
             VALUES ($1, $2, $3, $4, '')
             ON CONFLICT (battle_id) DO NOTHING`,
            [room.battle_id, language, starter, state]
        );
    } else {
        const row = sessionRes.rows[0];
        language = row.language || "javascript";
        customInput = row.custom_input || "";
        lastResult = row.last_result || null;

        if (row.ydoc_state) {
            Y.applyUpdate(ydoc, new Uint8Array(row.ydoc_state));
        } else if (row.shared_code) {
            ydoc.getText("codemirror").insert(0, row.shared_code);
        }
    }

    const entry = {
        battleId: room.battle_id,
        roomCode: cleanCode,
        ydoc,
        language,
        customInput,
        lastResult,
        saveTimer: null
    };
    coopDocs.set(cleanCode, entry);
    return entry;
}

function schedulePersist(roomCode, entry) {
    if (entry.saveTimer) clearTimeout(entry.saveTimer);
    entry.saveTimer = setTimeout(() => {
        entry.saveTimer = null;
        persistCoopDoc(roomCode, entry).catch((err) => {
            console.error("Persist coop doc error:", err.message);
        });
    }, 300);
}

async function applyClientUpdate(roomCode, userId, updateBytes) {
    const entry = await getOrLoadCoopSession(roomCode);
    if (!entry) return null;

    const arr = new Uint8Array(updateBytes);

    // Inspect decoded structs on the server to bind Yjs clientIDs to the authenticated userId.
    try {
        const decoded = Y.decodeUpdate(arr);
        const clientUsers = entry.ydoc.getMap("clientUsers");
        if (Array.isArray(decoded.structs)) {
            for (const s of decoded.structs) {
                if (s && s.id && typeof s.id.client === "number") {
                    const key = String(s.id.client);
                    if (!clientUsers.has(key)) {
                        clientUsers.set(key, userId);
                    }
                }
            }
        }
    } catch {
        // Ignore decode inspection errors; applyUpdate below will validate.
    }

    Y.applyUpdate(entry.ydoc, arr, "remote-client");
    schedulePersist(entry.roomCode, entry);
    return entry;
}

async function updateSessionMeta(roomCode, { language, customInput, lastResult } = {}) {
    const entry = await getOrLoadCoopSession(roomCode);
    if (!entry) return null;

    if (typeof language === "string") entry.language = language;
    if (typeof customInput === "string") entry.customInput = customInput;
    if (lastResult !== undefined) entry.lastResult = lastResult;

    await persistCoopDoc(entry.roomCode, entry);
    return {
        language: entry.language,
        customInput: entry.customInput,
        lastResult: entry.lastResult
    };
}

// Counts non-deleted characters in the shared Y.Text authored by each userId.
function getAuthorCharCounts(entry) {
    const ytext = entry.ydoc.getText("codemirror");
    const clientUsers = entry.ydoc.getMap("clientUsers");
    const counts = {};

    let item = ytext._start;
    while (item) {
        if (!item.deleted && item.content && typeof item.content.str === "string") {
            const uid = clientUsers.get(String(item.id.client));
            if (uid) {
                counts[uid] = (counts[uid] || 0) + item.content.str.length;
            }
        }
        item = item.right;
    }

    return counts;
}

// Awards normal problem XP to every active participant with >= 20 own characters in the final code, once per problem.
async function awardCoopXp({ battleId, problem, charCounts }) {
    const xpReward = Math.max(0, Number(problem.xpReward) || 0);
    if (xpReward <= 0) return [];

    const partRes = await pool.query(
        `SELECT user_id FROM battle_participants
         WHERE battle_id = $1 AND status <> 'Left'`,
        [battleId]
    );

    const awarded = [];
    for (const row of partRes.rows) {
        const uid = row.user_id;
        const ownChars = Number(charCounts[uid]) || 0;
        if (ownChars < 20) continue;

        const client = await pool.connect();
        try {
            await client.query("BEGIN");
            const tx = await client.query(
                `INSERT INTO xp_transactions (user_id, amount, source_type, source_id, description)
                 VALUES ($1, $2, 'Problem', $3, $4)
                 ON CONFLICT (user_id, source_type, source_id) WHERE source_id IS NOT NULL
                 DO NOTHING
                 RETURNING id`,
                [uid, xpReward, problem.id, `Solved ${problem.title} (Co-op)`]
            );
            if (tx.rows.length > 0) {
                const uRes = await client.query(
                    "SELECT xp FROM users WHERE id = $1 FOR UPDATE",
                    [uid]
                );
                const newXp = (Number(uRes.rows[0]?.xp) || 0) + xpReward;
                const newLevel = levelForXp(newXp);
                await client.query(
                    "UPDATE users SET xp = $1, level = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3",
                    [newXp, newLevel, uid]
                );
                awarded.push({ userId: uid, xpEarned: xpReward, ownChars });
            }
            await client.query("COMMIT");
        } catch (err) {
            await client.query("ROLLBACK").catch(() => {});
            console.error("Award coop XP error:", err.message);
        } finally {
            client.release();
        }
    }

    return awarded;
}

async function flushAndSaveCoopDoc(roomCode) {
    const cleanCode = String(roomCode || "").trim().toUpperCase();
    const entry = coopDocs.get(cleanCode);
    if (!entry) return false;
    if (entry.saveTimer) {
        clearTimeout(entry.saveTimer);
        entry.saveTimer = null;
    }
    await persistCoopDoc(cleanCode, entry);
    return true;
}

module.exports = {
    acquireSubmitLock,
    releaseSubmitLock,
    getOrLoadCoopSession,
    applyClientUpdate,
    updateSessionMeta,
    getAuthorCharCounts,
    awardCoopXp,
    flushAndSaveCoopDoc
};
