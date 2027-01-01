const { getUserSubmissions } = require("../services/submissionService");

// GET /api/submissions  (logged-in users only)
// Returns the logged-in user's own recent Practice submissions, newest first.
async function listMine(req, res) {
    try {
        const submissions = await getUserSubmissions(req.user.id, req.query.limit);
        return res.status(200).json({ submissions });
    } catch (error) {
        console.error("List submissions error:", error.message);
        return res.status(500).json({ error: "Could not load your submissions. Please try again." });
    }
}

module.exports = { listMine };
