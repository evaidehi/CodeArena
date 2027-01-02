const pool = require("../config/db");

const ALLOWED_CATEGORIES = ["Discussion", "Question", "Achievement"];

async function listPosts({ category, q, userId } = {}) {
    const conditions = [];
    const values = [userId];

    if (category && ALLOWED_CATEGORIES.includes(category)) {
        values.push(category);
        conditions.push(`p.category = $${values.length}`);
    }

    if (q) {
        values.push(`%${q}%`);
        const idx = values.length;
        conditions.push(
            `(p.content ILIKE $${idx} OR COALESCE(p.title, '') ILIKE $${idx} OR COALESCE(p.topic, '') ILIKE $${idx} OR u.username ILIKE $${idx} OR COALESCE(u.full_name, '') ILIKE $${idx})`
        );
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const postsRes = await pool.query(
        `SELECT p.id, p.user_id, p.category, p.title, p.topic, p.content, p.created_at,
                u.username, u.full_name, u.level,
                (SELECT COUNT(*)::int FROM community_post_likes l WHERE l.post_id = p.id) AS like_count,
                EXISTS (
                    SELECT 1 FROM community_post_likes l
                    WHERE l.post_id = p.id AND l.user_id = $1
                ) AS liked_by_me
         FROM community_posts p
         JOIN users u ON u.id = p.user_id
         ${where}
         ORDER BY p.created_at DESC, p.id DESC
         LIMIT 100`,
        values
    );

    if (postsRes.rows.length === 0) return [];

    const postIds = postsRes.rows.map((r) => r.id);
    const commentsRes = await pool.query(
        `SELECT c.id, c.post_id, c.user_id, c.content, c.created_at,
                u.username, u.full_name
         FROM community_comments c
         JOIN users u ON u.id = c.user_id
         WHERE c.post_id = ANY($1::int[])
         ORDER BY c.created_at ASC, c.id ASC`,
        [postIds]
    );

    const commentsByPost = new Map();
    for (const row of commentsRes.rows) {
        if (!commentsByPost.has(row.post_id)) commentsByPost.set(row.post_id, []);
        commentsByPost.get(row.post_id).push({
            id: row.id,
            postId: row.post_id,
            userId: row.user_id,
            username: row.username,
            fullName: row.full_name,
            content: row.content,
            createdAt: row.created_at
        });
    }

    return postsRes.rows.map((row) => ({
        id: row.id,
        userId: row.user_id,
        isOwner: row.user_id === userId,
        authorUsername: row.username,
        authorName: row.full_name || row.username,
        authorLevel: Number(row.level) || 1,
        category: row.category,
        title: row.title,
        topic: row.topic,
        content: row.content,
        likes: row.like_count,
        likedByMe: Boolean(row.liked_by_me),
        createdAt: row.created_at,
        comments: commentsByPost.get(row.id) || []
    }));
}

async function createPost({ userId, category, title, topic, content }) {
    const inserted = await pool.query(
        `INSERT INTO community_posts (user_id, category, title, topic, content)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id, user_id, category, title, topic, content, created_at`,
        [userId, category, title || null, topic || null, content]
    );

    const row = inserted.rows[0];
    const userRes = await pool.query(
        "SELECT username, full_name, level FROM users WHERE id = $1 LIMIT 1",
        [userId]
    );
    const u = userRes.rows[0] || {};

    return {
        id: row.id,
        userId: row.user_id,
        isOwner: true,
        authorUsername: u.username,
        authorName: u.full_name || u.username,
        authorLevel: Number(u.level) || 1,
        category: row.category,
        title: row.title,
        topic: row.topic,
        content: row.content,
        likes: 0,
        likedByMe: false,
        createdAt: row.created_at,
        comments: []
    };
}

async function deletePost({ postId, userId }) {
    const existing = await pool.query(
        "SELECT id, user_id FROM community_posts WHERE id = $1 LIMIT 1",
        [postId]
    );

    if (existing.rows.length === 0) {
        const err = new Error("Post not found.");
        err.code = "NOT_FOUND";
        throw err;
    }

    if (existing.rows[0].user_id !== userId) {
        const err = new Error("You can only delete your own posts.");
        err.code = "FORBIDDEN";
        throw err;
    }

    await pool.query("DELETE FROM community_posts WHERE id = $1", [postId]);
    return { deleted: true, id: postId };
}

async function toggleLike({ postId, userId }) {
    const postRes = await pool.query(
        "SELECT id FROM community_posts WHERE id = $1 LIMIT 1",
        [postId]
    );
    if (postRes.rows.length === 0) {
        const err = new Error("Post not found.");
        err.code = "NOT_FOUND";
        throw err;
    }

    const existing = await pool.query(
        "SELECT 1 FROM community_post_likes WHERE post_id = $1 AND user_id = $2 LIMIT 1",
        [postId, userId]
    );

    let liked = false;
    if (existing.rows.length > 0) {
        await pool.query(
            "DELETE FROM community_post_likes WHERE post_id = $1 AND user_id = $2",
            [postId, userId]
        );
        liked = false;
    } else {
        await pool.query(
            "INSERT INTO community_post_likes (post_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
            [postId, userId]
        );
        liked = true;
    }

    const countRes = await pool.query(
        "SELECT COUNT(*)::int AS total FROM community_post_likes WHERE post_id = $1",
        [postId]
    );

    return {
        postId,
        liked,
        likes: countRes.rows[0].total
    };
}

async function addComment({ postId, userId, content }) {
    const postRes = await pool.query(
        "SELECT id FROM community_posts WHERE id = $1 LIMIT 1",
        [postId]
    );
    if (postRes.rows.length === 0) {
        const err = new Error("Post not found.");
        err.code = "NOT_FOUND";
        throw err;
    }

    const inserted = await pool.query(
        `INSERT INTO community_comments (post_id, user_id, content)
         VALUES ($1, $2, $3)
         RETURNING id, post_id, user_id, content, created_at`,
        [postId, userId, content]
    );

    const row = inserted.rows[0];
    const userRes = await pool.query(
        "SELECT username, full_name FROM users WHERE id = $1 LIMIT 1",
        [userId]
    );
    const u = userRes.rows[0] || {};

    return {
        id: row.id,
        postId: row.post_id,
        userId: row.user_id,
        username: u.username,
        fullName: u.full_name,
        content: row.content,
        createdAt: row.created_at
    };
}

async function reportContent({ reporterId, targetType, targetId, reason }) {
    const table = targetType === "post" ? "community_posts" : "community_comments";
    const exists = await pool.query(`SELECT id FROM ${table} WHERE id = $1 LIMIT 1`, [targetId]);
    if (exists.rows.length === 0) {
        const err = new Error(`${targetType === "post" ? "Post" : "Comment"} not found.`);
        err.code = "NOT_FOUND";
        throw err;
    }

    await pool.query(
        `INSERT INTO community_reports (reporter_id, target_type, target_id, reason, status)
         VALUES ($1, $2, $3, $4, 'Pending')
         ON CONFLICT (reporter_id, target_type, target_id)
         DO UPDATE SET reason = EXCLUDED.reason, status = 'Pending'`,
        [reporterId, targetType, targetId, reason]
    );

    return { reported: true };
}

module.exports = {
    ALLOWED_CATEGORIES,
    listPosts,
    createPost,
    deletePost,
    toggleLike,
    addComment,
    reportContent
};
