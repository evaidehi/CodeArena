const crypto = require("crypto");
const pool = require("../config/db");

const MAX_SNIPPETS_PER_USER = 20;

function makeError(code, message) {
    const err = new Error(message);
    err.code = code;
    return err;
}

function formatSnippet(row, viewerId = null) {
    return {
        id: row.id,
        userId: row.user_id,
        ownerUsername: row.owner_username || null,
        isOwner: viewerId ? Number(row.user_id) === Number(viewerId) : false,
        title: row.title,
        language: row.language,
        code: row.code,
        stdin: row.stdin,
        isShared: Boolean(row.is_shared),
        shareCode: row.is_shared ? row.share_code : null,
        createdAt: row.created_at,
        updatedAt: row.updated_at
    };
}

async function listMySnippets(userId) {
    const res = await pool.query(
        `SELECT s.id, s.user_id, u.username AS owner_username, s.title, s.language,
                s.code, s.stdin, s.is_shared, s.share_code, s.created_at, s.updated_at
         FROM arena_snippets s
         JOIN users u ON u.id = s.user_id
         WHERE s.user_id = $1
         ORDER BY s.updated_at DESC, s.id DESC`,
        [userId]
    );
    return res.rows.map((row) => formatSnippet(row, userId));
}

async function getOwnedSnippet({ id, userId }) {
    const res = await pool.query(
        `SELECT s.id, s.user_id, u.username AS owner_username, s.title, s.language,
                s.code, s.stdin, s.is_shared, s.share_code, s.created_at, s.updated_at
         FROM arena_snippets s
         JOIN users u ON u.id = s.user_id
         WHERE s.id = $1
         LIMIT 1`,
        [id]
    );
    if (res.rows.length === 0) {
        throw makeError("NOT_FOUND", "Snippet not found.");
    }
    const row = res.rows[0];
    if (Number(row.user_id) !== Number(userId)) {
        throw makeError("FORBIDDEN", "Only the owner can access or modify this snippet.");
    }
    return formatSnippet(row, userId);
}

async function createSnippet({ userId, title, language, code, stdin }) {
    const countRes = await pool.query(
        "SELECT COUNT(*)::int AS total FROM arena_snippets WHERE user_id = $1",
        [userId]
    );
    if (Number(countRes.rows[0]?.total || 0) >= MAX_SNIPPETS_PER_USER) {
        throw makeError("LIMIT_REACHED", `You can save up to ${MAX_SNIPPETS_PER_USER} snippets. Delete one first.`);
    }

    const res = await pool.query(
        `INSERT INTO arena_snippets (user_id, title, language, code, stdin)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id, user_id, title, language, code, stdin, is_shared, share_code, created_at, updated_at`,
        [userId, title, language, code, stdin]
    );
    return formatSnippet(res.rows[0], userId);
}

async function updateSnippet({ id, userId, title, language, code, stdin }) {
    const existing = await pool.query(
        "SELECT id, user_id FROM arena_snippets WHERE id = $1 LIMIT 1",
        [id]
    );
    if (existing.rows.length === 0) {
        throw makeError("NOT_FOUND", "Snippet not found.");
    }
    if (Number(existing.rows[0].user_id) !== Number(userId)) {
        throw makeError("FORBIDDEN", "Only the owner can edit this snippet.");
    }

    const sets = ["updated_at = CURRENT_TIMESTAMP"];
    const values = [];

    if (title !== undefined) {
        values.push(title);
        sets.push(`title = $${values.length}`);
    }
    if (language !== undefined) {
        values.push(language);
        sets.push(`language = $${values.length}`);
    }
    if (code !== undefined) {
        values.push(code);
        sets.push(`code = $${values.length}`);
    }
    if (stdin !== undefined) {
        values.push(stdin);
        sets.push(`stdin = $${values.length}`);
    }

    values.push(id);
    const res = await pool.query(
        `UPDATE arena_snippets
         SET ${sets.join(", ")}
         WHERE id = $${values.length}
         RETURNING id, user_id, title, language, code, stdin, is_shared, share_code, created_at, updated_at`,
        values
    );
    return formatSnippet(res.rows[0], userId);
}

async function deleteSnippet({ id, userId }) {
    const existing = await pool.query(
        "SELECT id, user_id FROM arena_snippets WHERE id = $1 LIMIT 1",
        [id]
    );
    if (existing.rows.length === 0) {
        throw makeError("NOT_FOUND", "Snippet not found.");
    }
    if (Number(existing.rows[0].user_id) !== Number(userId)) {
        throw makeError("FORBIDDEN", "Only the owner can delete this snippet.");
    }

    await pool.query("DELETE FROM arena_snippets WHERE id = $1", [id]);
    return { deleted: true, id };
}

async function setSnippetShare({ id, userId, isShared }) {
    const existing = await pool.query(
        "SELECT id, user_id, share_code FROM arena_snippets WHERE id = $1 LIMIT 1",
        [id]
    );
    if (existing.rows.length === 0) {
        throw makeError("NOT_FOUND", "Snippet not found.");
    }
    if (Number(existing.rows[0].user_id) !== Number(userId)) {
        throw makeError("FORBIDDEN", "Only the owner can change sharing settings.");
    }

    let shareCode = existing.rows[0].share_code;
    if (isShared && !shareCode) {
        shareCode = crypto.randomBytes(6).toString("hex");
    }

    const res = await pool.query(
        `UPDATE arena_snippets
         SET is_shared = $1,
             share_code = $2,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $3
         RETURNING id, user_id, title, language, code, stdin, is_shared, share_code, created_at, updated_at`,
        [Boolean(isShared), shareCode, id]
    );
    return formatSnippet(res.rows[0], userId);
}

async function getSharedSnippet({ shareCode, viewerId }) {
    const res = await pool.query(
        `SELECT s.id, s.user_id, u.username AS owner_username, s.title, s.language,
                s.code, s.stdin, s.is_shared, s.share_code, s.created_at, s.updated_at
         FROM arena_snippets s
         JOIN users u ON u.id = s.user_id
         WHERE s.share_code = $1 AND s.is_shared = TRUE
         LIMIT 1`,
        [shareCode]
    );
    if (res.rows.length === 0) {
        throw makeError("NOT_FOUND", "Shared snippet not found or is private.");
    }
    return formatSnippet(res.rows[0], viewerId);
}

async function forkSharedSnippet({ shareCode, userId }) {
    const shared = await getSharedSnippet({ shareCode, viewerId: userId });
    const copyTitle = `${shared.title} (Copy)`.slice(0, 120);
    return createSnippet({
        userId,
        title: copyTitle,
        language: shared.language,
        code: shared.code,
        stdin: shared.stdin
    });
}

module.exports = {
    MAX_SNIPPETS_PER_USER,
    listMySnippets,
    getOwnedSnippet,
    createSnippet,
    updateSnippet,
    deleteSnippet,
    setSnippetShare,
    getSharedSnippet,
    forkSharedSnippet
};
