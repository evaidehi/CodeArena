const {
    submitQuestion,
    listMyQuestionSubmissions
} = require("../services/questionSubmissionService");

const ALLOWED_DIFFS = ["Easy", "Medium", "Hard"];
const ALLOWED_LANGS = ["javascript", "python", "cpp", "java"];

async function create(req, res) {
    const {
        title,
        statement,
        difficulty,
        topic,
        inputFormat,
        outputFormat,
        constraints,
        examples,
        hiddenTests,
        referenceSolution,
        referenceLanguage
    } = req.body || {};

    if (typeof title !== "string" || title.trim().length < 3 || title.trim().length > 150) {
        return res.status(400).json({ error: "Title must be between 3 and 150 characters." });
    }
    if (typeof statement !== "string" || statement.trim().length < 10 || statement.trim().length > 10000) {
        return res.status(400).json({ error: "Statement must be between 10 and 10000 characters." });
    }
    if (!ALLOWED_DIFFS.includes(difficulty)) {
        return res.status(400).json({ error: "Difficulty must be Easy, Medium, or Hard." });
    }
    if (typeof topic !== "string" || !topic.trim() || topic.trim().length > 100) {
        return res.status(400).json({ error: "Topic is required." });
    }
    if (!Array.isArray(examples) || examples.length === 0 || examples.length > 5) {
        return res.status(400).json({ error: "Provide 1 to 5 visible examples." });
    }
    if (!Array.isArray(hiddenTests) || hiddenTests.length === 0 || hiddenTests.length > 15) {
        return res.status(400).json({ error: "Provide 1 to 15 hidden test cases." });
    }
    if (typeof referenceSolution !== "string" || !referenceSolution.trim() || referenceSolution.length > 20000) {
        return res.status(400).json({ error: "Reference solution is required (max 20000 characters)." });
    }
    if (!ALLOWED_LANGS.includes(referenceLanguage)) {
        return res.status(400).json({ error: "Unsupported reference language." });
    }

    try {
        const submission = await submitQuestion({
            userId: req.user.id,
            title: title.trim(),
            statement: statement.trim(),
            difficulty,
            topic: topic.trim(),
            inputFormat: typeof inputFormat === "string" ? inputFormat.trim() : "",
            outputFormat: typeof outputFormat === "string" ? outputFormat.trim() : "",
            constraints: typeof constraints === "string" ? constraints.trim() : "",
            examples: examples.map((e) => ({
                input: String(e.input ?? ""),
                output: String(e.output ?? ""),
                explanation: e.explanation ? String(e.explanation) : ""
            })),
            hiddenTests: hiddenTests.map((h) => ({
                input: String(h.input ?? ""),
                output: String(h.output ?? "")
            })),
            referenceSolution,
            referenceLanguage
        });

        return res.status(201).json({ submission });
    } catch (error) {
        if (error.code === "LEVEL_TOO_LOW") return res.status(403).json({ error: error.message });
        if (error.code === "PENDING_LIMIT") return res.status(400).json({ error: error.message });
        if (error.code === "UNSUPPORTED") return res.status(400).json({ error: error.message });
        if (error.code === "JUDGE_UNAVAILABLE") {
            return res.status(503).json({ error: "Judge0 is unavailable right now. Please try again." });
        }
        if (error.code === "JUDGE_ERROR") {
            return res.status(502).json({ error: error.message || "Judge0 failed to check your reference solution." });
        }
        console.error("Submit question error:", error.message);
        return res.status(500).json({ error: "Could not submit question." });
    }
}

async function listMine(req, res) {
    try {
        const submissions = await listMyQuestionSubmissions(req.user.id);
        return res.status(200).json({ submissions });
    } catch (error) {
        console.error("List my question submissions error:", error.message);
        return res.status(500).json({ error: "Could not load your question submissions." });
    }
}

module.exports = { create, listMine };
