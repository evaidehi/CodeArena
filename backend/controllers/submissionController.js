const { getUserSubmissions, getSubmissionById } = require("../services/submissionService");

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

// GET /api/submissions/:id  (logged-in users only)
async function getOneMine(req, res) {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: "Invalid submission id." });
    }

    try {
        const submission = await getSubmissionById(req.user.id, id);
        if (!submission) {
            return res.status(404).json({ error: "Submission not found." });
        }
        return res.status(200).json({ submission });
    } catch (error) {
        console.error("Get submission error:", error.message);
        return res.status(500).json({ error: "Could not load this submission." });
    }
}

module.exports = { listMine, getOneMine };
