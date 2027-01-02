const {
    adminListSubmissions,
    adminUpdateSubmission,
    adminApproveSubmission,
    adminRejectSubmission,
    adminListProblems,
    adminSetProblemHidden,
    adminListReports,
    adminDeleteReportedContent
} = require("../services/questionSubmissionService");

function parseId(raw) {
    const n = Number(raw);
    return Number.isInteger(n) && n > 0 ? n : null;
}

async function listSubmissions(req, res) {
    try {
        const status = typeof req.query.status === "string" ? req.query.status.trim() : undefined;
        const submissions = await adminListSubmissions(status);
        return res.status(200).json({ submissions });
    } catch (error) {
        console.error("Admin list submissions error:", error.message);
        return res.status(500).json({ error: "Could not load submissions." });
    }
}

async function updateSubmission(req, res) {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: "Invalid submission id." });
    try {
        const result = await adminUpdateSubmission(id, req.body || {});
        return res.status(200).json(result);
    } catch (error) {
        if (error.code === "NOT_FOUND") return res.status(404).json({ error: error.message });
        console.error("Admin update submission error:", error.message);
        return res.status(500).json({ error: "Could not update submission." });
    }
}

async function approveSubmission(req, res) {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: "Invalid submission id." });
    try {
        const result = await adminApproveSubmission({ id, adminId: req.user.id });
        return res.status(200).json(result);
    } catch (error) {
        if (error.code === "NOT_FOUND") return res.status(404).json({ error: error.message });
        if (error.code === "ALREADY_APPROVED") return res.status(409).json({ error: error.message });
        console.error("Admin approve submission error:", error.message);
        return res.status(500).json({ error: "Could not approve submission." });
    }
}

async function rejectSubmission(req, res) {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: "Invalid submission id." });
    const reason = typeof req.body?.reason === "string" ? req.body.reason.trim() : "";
    if (!reason || reason.length > 500) {
        return res.status(400).json({ error: "Rejection reason is required (max 500 characters)." });
    }
    try {
        const result = await adminRejectSubmission({ id, adminId: req.user.id, reason });
        return res.status(200).json(result);
    } catch (error) {
        if (error.code === "NOT_FOUND") return res.status(404).json({ error: error.message });
        console.error("Admin reject submission error:", error.message);
        return res.status(500).json({ error: "Could not reject submission." });
    }
}

async function listProblems(req, res) {
    try {
        const problems = await adminListProblems();
        return res.status(200).json({ problems });
    } catch (error) {
        console.error("Admin list problems error:", error.message);
        return res.status(500).json({ error: "Could not load problems." });
    }
}

async function toggleProblemHidden(req, res) {
    const problemId = parseId(req.params.id);
    if (!problemId) return res.status(400).json({ error: "Invalid problem id." });
    const isHidden = Boolean(req.body?.isHidden);
    try {
        const result = await adminSetProblemHidden({ problemId, isHidden });
        return res.status(200).json(result);
    } catch (error) {
        if (error.code === "NOT_FOUND") return res.status(404).json({ error: error.message });
        console.error("Admin toggle problem hidden error:", error.message);
        return res.status(500).json({ error: "Could not update problem visibility." });
    }
}

async function listReports(req, res) {
    try {
        const reports = await adminListReports();
        return res.status(200).json({ reports });
    } catch (error) {
        console.error("Admin list reports error:", error.message);
        return res.status(500).json({ error: "Could not load reports." });
    }
}

async function deleteReported(req, res) {
    const reportId = parseId(req.params.id);
    if (!reportId) return res.status(400).json({ error: "Invalid report id." });
    try {
        const result = await adminDeleteReportedContent({ reportId });
        return res.status(200).json(result);
    } catch (error) {
        if (error.code === "NOT_FOUND") return res.status(404).json({ error: error.message });
        console.error("Admin delete reported error:", error.message);
        return res.status(500).json({ error: "Could not delete reported content." });
    }
}

module.exports = {
    listSubmissions,
    updateSubmission,
    approveSubmission,
    rejectSubmission,
    listProblems,
    toggleProblemHidden,
    listReports,
    deleteReported
};
