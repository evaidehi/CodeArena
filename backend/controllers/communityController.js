const {
    ALLOWED_CATEGORIES,
    listPosts,
    createPost,
    deletePost,
    toggleLike,
    addComment,
    reportContent
} = require("../services/communityService");

function parseId(raw) {
    const id = Number(raw);
    return Number.isInteger(id) && id > 0 ? id : null;
}

async function list(req, res) {
    const category = typeof req.query.category === "string" ? req.query.category.trim() : "";
    const q = typeof req.query.q === "string" ? req.query.q.trim() : "";

    if (category && category !== "All" && !ALLOWED_CATEGORIES.includes(category)) {
        return res.status(400).json({ error: "Invalid post category." });
    }

    try {
        const posts = await listPosts({
            category: category && category !== "All" ? category : undefined,
            q: q || undefined,
            userId: req.user.id
        });
        return res.status(200).json({ posts });
    } catch (error) {
        console.error("List posts error:", error.message);
        return res.status(500).json({ error: "Could not load community posts." });
    }
}

async function create(req, res) {
    const { category, title, topic, content } = req.body || {};

    if (!ALLOWED_CATEGORIES.includes(category)) {
        return res.status(400).json({ error: "Category must be Discussion, Question, or Achievement." });
    }
    if (typeof content !== "string" || !content.trim()) {
        return res.status(400).json({ error: "Post content cannot be empty." });
    }
    if (content.trim().length > 5000) {
        return res.status(400).json({ error: "Post content must be 5000 characters or fewer." });
    }

    const cleanTitle = typeof title === "string" ? title.trim().slice(0, 200) : null;
    const cleanTopic = typeof topic === "string" ? topic.trim().slice(0, 100) : null;

    try {
        const post = await createPost({
            userId: req.user.id,
            category,
            title: cleanTitle,
            topic: cleanTopic,
            content: content.trim()
        });
        return res.status(201).json({ post });
    } catch (error) {
        console.error("Create post error:", error.message);
        return res.status(500).json({ error: "Could not create post." });
    }
}

async function remove(req, res) {
    const postId = parseId(req.params.id);
    if (!postId) {
        return res.status(400).json({ error: "Invalid post id." });
    }

    try {
        const result = await deletePost({ postId, userId: req.user.id });
        return res.status(200).json(result);
    } catch (error) {
        if (error.code === "NOT_FOUND") return res.status(404).json({ error: error.message });
        if (error.code === "FORBIDDEN") return res.status(403).json({ error: error.message });
        console.error("Delete post error:", error.message);
        return res.status(500).json({ error: "Could not delete post." });
    }
}

async function like(req, res) {
    const postId = parseId(req.params.id);
    if (!postId) {
        return res.status(400).json({ error: "Invalid post id." });
    }

    try {
        const result = await toggleLike({ postId, userId: req.user.id });
        return res.status(200).json(result);
    } catch (error) {
        if (error.code === "NOT_FOUND") return res.status(404).json({ error: error.message });
        console.error("Toggle like error:", error.message);
        return res.status(500).json({ error: "Could not update like." });
    }
}

async function comment(req, res) {
    const postId = parseId(req.params.id);
    if (!postId) {
        return res.status(400).json({ error: "Invalid post id." });
    }

    const { content } = req.body || {};
    if (typeof content !== "string" || !content.trim()) {
        return res.status(400).json({ error: "Comment cannot be empty." });
    }
    if (content.trim().length > 2000) {
        return res.status(400).json({ error: "Comment must be 2000 characters or fewer." });
    }

    try {
        const created = await addComment({
            postId,
            userId: req.user.id,
            content: content.trim()
        });
        return res.status(201).json({ comment: created });
    } catch (error) {
        if (error.code === "NOT_FOUND") return res.status(404).json({ error: error.message });
        console.error("Add comment error:", error.message);
        return res.status(500).json({ error: "Could not post comment." });
    }
}

async function reportPost(req, res) {
    const postId = parseId(req.params.id);
    if (!postId) return res.status(400).json({ error: "Invalid post id." });
    const reason = typeof req.body?.reason === "string" ? req.body.reason.trim() : "Inappropriate content";
    if (reason.length > 300) return res.status(400).json({ error: "Reason must be 300 characters or fewer." });
    try {
        const result = await reportContent({ reporterId: req.user.id, targetType: "post", targetId: postId, reason: reason || "Inappropriate content" });
        return res.status(200).json(result);
    } catch (error) {
        if (error.code === "NOT_FOUND") return res.status(404).json({ error: error.message });
        console.error("Report post error:", error.message);
        return res.status(500).json({ error: "Could not submit report." });
    }
}

async function reportComment(req, res) {
    const commentId = parseId(req.params.id);
    if (!commentId) return res.status(400).json({ error: "Invalid comment id." });
    const reason = typeof req.body?.reason === "string" ? req.body.reason.trim() : "Inappropriate content";
    if (reason.length > 300) return res.status(400).json({ error: "Reason must be 300 characters or fewer." });
    try {
        const result = await reportContent({ reporterId: req.user.id, targetType: "comment", targetId: commentId, reason: reason || "Inappropriate content" });
        return res.status(200).json(result);
    } catch (error) {
        if (error.code === "NOT_FOUND") return res.status(404).json({ error: error.message });
        console.error("Report comment error:", error.message);
        return res.status(500).json({ error: "Could not submit report." });
    }
}

module.exports = { list, create, remove, like, comment, reportPost, reportComment };
