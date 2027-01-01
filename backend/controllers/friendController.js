const {
    searchUsers,
    listFriendsOverview,
    sendFriendRequest,
    respondToRequest,
    removeFriend
} = require("../services/friendService");

function parseId(raw) {
    const id = Number(raw);
    return Number.isInteger(id) && id > 0 ? id : null;
}

async function list(req, res) {
    try {
        const data = await listFriendsOverview(req.user.id);
        return res.status(200).json(data);
    } catch (error) {
        console.error("List friends error:", error.message);
        return res.status(500).json({ error: "Could not load friends." });
    }
}

async function search(req, res) {
    try {
        const users = await searchUsers({
            q: req.query.q,
            currentUserId: req.user.id
        });
        return res.status(200).json({ users });
    } catch (error) {
        console.error("Search users error:", error.message);
        return res.status(500).json({ error: "Could not search users." });
    }
}

async function sendRequest(req, res) {
    const addresseeId = parseId(req.body && req.body.userId);
    if (!addresseeId) {
        return res.status(400).json({ error: "Valid target userId is required." });
    }

    try {
        const result = await sendFriendRequest({
            requesterId: req.user.id,
            addresseeId
        });
        return res.status(201).json(result);
    } catch (error) {
        if (error.code === "SELF_REQUEST") return res.status(400).json({ error: error.message });
        if (error.code === "NOT_FOUND") return res.status(404).json({ error: error.message });
        if (error.code === "DUPLICATE") return res.status(409).json({ error: error.message });
        console.error("Send friend request error:", error.message);
        return res.status(500).json({ error: "Could not send friend request." });
    }
}

async function respond(req, res) {
    const friendshipId = parseId(req.params.id);
    if (!friendshipId) {
        return res.status(400).json({ error: "Invalid request id." });
    }

    const action = String((req.body && req.body.action) || "").trim().toLowerCase();
    if (action !== "accept" && action !== "reject") {
        return res.status(400).json({ error: "Action must be accept or reject." });
    }

    try {
        const result = await respondToRequest({
            friendshipId,
            currentUserId: req.user.id,
            action
        });
        return res.status(200).json(result);
    } catch (error) {
        if (error.code === "NOT_FOUND") return res.status(404).json({ error: error.message });
        if (error.code === "FORBIDDEN") return res.status(403).json({ error: error.message });
        if (error.code === "INVALID_STATE") return res.status(400).json({ error: error.message });
        console.error("Respond friend request error:", error.message);
        return res.status(500).json({ error: "Could not update friend request." });
    }
}

async function remove(req, res) {
    const friendshipId = parseId(req.params.id);
    if (!friendshipId) {
        return res.status(400).json({ error: "Invalid friendship id." });
    }

    try {
        const result = await removeFriend({
            friendshipId,
            currentUserId: req.user.id
        });
        return res.status(200).json(result);
    } catch (error) {
        if (error.code === "NOT_FOUND") return res.status(404).json({ error: error.message });
        if (error.code === "FORBIDDEN") return res.status(403).json({ error: error.message });
        console.error("Remove friend error:", error.message);
        return res.status(500).json({ error: "Could not remove friend." });
    }
}

module.exports = { list, search, sendRequest, respond, remove };
