const { getProblemBySlug } = require("../services/problemService");
const { analyzeCode } = require("../services/aiAnalysisService");

const ALLOWED_LANGUAGES = ["javascript", "python", "cpp", "java"];
const MAX_CODE_LENGTH = 20000;

// POST /api/problems/:slug/analyze  (logged-in users only)
// Body: { code, language }
async function analyze(req, res) {
    const slug = String(req.params.slug || "").trim().toLowerCase();

    if (!slug || !/^[a-z0-9-]{1,120}$/.test(slug)) {
        return res.status(400).json({ error: "Invalid problem name." });
    }

    const { code, language, contestId } = req.body || {};

    if (contestId !== undefined && contestId !== null && String(contestId).trim() !== "") {
        return res.status(403).json({ error: "AI analysis is disabled during contests." });
    }

    if (typeof code !== "string" || !code.trim()) {
        return res.status(400).json({ error: "Write some code first, then ask for analysis." });
    }
    if (code.length > MAX_CODE_LENGTH) {
        return res.status(400).json({ error: "Code is too long. Please keep it under 20000 characters." });
    }
    if (!ALLOWED_LANGUAGES.includes(language)) {
        return res.status(400).json({ error: "This language is not supported for analysis." });
    }

    try {
        const problem = await getProblemBySlug(slug);

        if (!problem) {
            return res.status(404).json({ error: "Problem not found." });
        }

        const analysis = await analyzeCode({ problem, code, language });
        return res.status(200).json({ analysis });
    } catch (error) {
        if (error.code === "MISSING_KEY") {
            console.error("AI analysis error: GEMINI_API_KEY is missing");
            return res.status(503).json({
                error: "AI analysis is not set up yet. Add GEMINI_API_KEY to backend/.env and restart the backend."
            });
        }
        if (error.code === "UPSTREAM") {
            console.error("AI analysis upstream error:", error.message);
            return res.status(502).json({ error: "AI analysis failed. Please try again in a moment." });
        }
        console.error("AI analysis error:", error.message);
        return res.status(500).json({ error: "Could not analyze your code. Please try again." });
    }
}

module.exports = { analyze };
