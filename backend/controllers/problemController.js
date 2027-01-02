const {
    listProblems,
    getProblemBySlug,
    listSavedProblems,
    saveProblem,
    unsaveProblem
} = require("../services/problemService");
const { analyzeCode } = require("../services/aiAnalysisService");
const { saveSubmission, getEditorState, saveDraft } = require("../services/submissionService");
const { runJudge, runSample } = require("../services/judgeService");

const DIFFICULTIES = ["Easy", "Medium", "Hard"];
const ALLOWED_LANGUAGES = ["javascript", "python", "cpp", "java"];
const MAX_CODE_LENGTH = 20000;

// GET /api/problems?difficulty=&topic=&q=
async function list(req, res) {
    const { difficulty, topic, q } = req.query;

    if (difficulty !== undefined && !DIFFICULTIES.includes(difficulty)) {
        return res.status(400).json({ error: "Difficulty must be Easy, Medium or Hard." });
    }

    try {
        const problems = await listProblems({
            difficulty: typeof difficulty === "string" ? difficulty : undefined,
            topic: typeof topic === "string" && topic.trim() ? topic.trim() : undefined,
            q: typeof q === "string" && q.trim() ? q.trim() : undefined
        });

        return res.status(200).json({ problems });
    } catch (error) {
        console.error("List problems error:", error.message);
        return res.status(500).json({ error: "Could not load problems. Please try again." });
    }
}

// GET /api/problems/:slug
async function getOne(req, res) {
    const slug = String(req.params.slug || "").trim().toLowerCase();

    if (!slug || !/^[a-z0-9-]{1,120}$/.test(slug)) {
        return res.status(400).json({ error: "Invalid problem name." });
    }

    try {
        const problem = await getProblemBySlug(slug);

        if (!problem) {
            return res.status(404).json({ error: "Problem not found." });
        }

        return res.status(200).json({ problem });
    } catch (error) {
        console.error("Get problem error:", error.message);
        return res.status(500).json({ error: "Could not load this problem. Please try again." });
    }
}

// POST /api/problems/:slug/submit  (logged-in users only)
// Body: { code, language }
// Reviews the code with AI, saves the submission, and updates XP, streak and solved count.
async function submit(req, res) {
    const slug = String(req.params.slug || "").trim().toLowerCase();

    if (!slug || !/^[a-z0-9-]{1,120}$/.test(slug)) {
        return res.status(400).json({ error: "Invalid problem name." });
    }

    const { code, language } = req.body || {};

    if (typeof code !== "string" || !code.trim()) {
        return res.status(400).json({ error: "Write some code first, then submit." });
    }
    if (code.length > MAX_CODE_LENGTH) {
        return res.status(400).json({ error: "Code is too long. Please keep it under 20000 characters." });
    }
    if (!ALLOWED_LANGUAGES.includes(language)) {
        return res.status(400).json({ error: "This language is not supported for submission." });
    }

    try {
        const problem = await getProblemBySlug(slug);

        if (!problem) {
            return res.status(404).json({ error: "Problem not found." });
        }

        // 1. Run the real test cases first. This decides Accepted or not.
        const judge = await runJudge({ problem, code, language });

        // 2. Get AI feedback and complexity for the result card.
        let analysis = null;
        let analysisUnavailable = false;
        try {
            analysis = await analyzeCode({ problem, code, language });
        } catch (aiError) {
            analysisUnavailable = true;
            console.error("Submit AI review error:", aiError.message);
        }

        if (analysis) {
            // The real judge decides pass or fail, not the AI.
            analysis.isAccepted = judge.accepted === true;
            if (!judge.accepted) analysis.verdict = judge.verdict;
        }

        const saved = await saveSubmission({
            userId: req.user.id,
            problem,
            code,
            language,
            isAccepted: judge.accepted === true,
            status: judge.verdict,
            executionTimeMs: Math.round((Number(judge.time) || 0) * 1000),
            memoryUsedKb: Number(judge.memory) || null
        });

        return res.status(201).json({ analysis, analysisUnavailable, judge, ...saved });
    } catch (error) {
        if (error.code === "MISSING_KEY") {
            console.error("Submit error: GEMINI_API_KEY is missing");
            return res.status(503).json({
                error: "AI analysis is not set up yet. Add GEMINI_API_KEY to backend/.env and restart the backend."
            });
        }
        if (error.code === "UNSUPPORTED") {
            return res.status(400).json({ error: error.message || "This problem does not have a real code checker yet." });
        }
        if (error.code === "JUDGE_UNAVAILABLE") {
            console.error("Submit judge unavailable:", error.message);
            return res.status(503).json({
                error: "The code checker (Judge0) is not running. Start Judge0 and try again."
            });
        }
        if (error.code === "JUDGE_ERROR") {
            console.error("Submit judge error:", error.message);
            return res.status(502).json({ error: "The code checker could not run your code. Please try again." });
        }
        if (error.code === "UPSTREAM") {
            console.error("Submit AI error:", error.message);
            return res.status(502).json({ error: "AI review failed. Please try again in a moment." });
        }
        if (error.code === "NO_USER") {
            return res.status(404).json({ error: "User not found." });
        }
        console.error("Submit error:", error.message);
        return res.status(500).json({ error: "Could not save your submission. Please try again." });
    }
}

// POST /api/problems/:slug/run  (logged-in users only)
// Body: { code, language, customInput? }
// Runs the code on Judge0 against visible sample tests or a custom input. Does not save or award XP.
async function run(req, res) {
    const slug = String(req.params.slug || "").trim().toLowerCase();

    if (!slug || !/^[a-z0-9-]{1,120}$/.test(slug)) {
        return res.status(400).json({ error: "Invalid problem name." });
    }

    const { code, language, customInput } = req.body || {};

    if (typeof code !== "string" || !code.trim()) {
        return res.status(400).json({ error: "Write some code first, then run." });
    }
    if (code.length > MAX_CODE_LENGTH) {
        return res.status(400).json({ error: "Code is too long. Please keep it under 20000 characters." });
    }
    if (!ALLOWED_LANGUAGES.includes(language)) {
        return res.status(400).json({ error: "This language is not supported." });
    }
    if (customInput !== undefined && customInput !== null && typeof customInput !== "string") {
        return res.status(400).json({ error: "Invalid custom input." });
    }
    if (typeof customInput === "string" && customInput.length > MAX_CODE_LENGTH) {
        return res.status(400).json({ error: "Custom input is too long." });
    }

    try {
        const problem = await getProblemBySlug(slug);

        if (!problem) {
            return res.status(404).json({ error: "Problem not found." });
        }

        const result = await runSample({
            problem,
            code,
            language,
            customInput: typeof customInput === "string" ? customInput : undefined
        });

        return res.status(200).json(result);
    } catch (error) {
        if (error.code === "UNSUPPORTED") {
            return res.status(400).json({ error: error.message || "This problem does not have a real code checker yet." });
        }
        if (error.code === "JUDGE_UNAVAILABLE") {
            console.error("Run judge unavailable:", error.message);
            return res.status(503).json({
                error: "The code checker (Judge0) is not running. Start Judge0 and try again."
            });
        }
        if (error.code === "JUDGE_ERROR") {
            console.error("Run judge error:", error.message);
            return res.status(502).json({ error: "The code checker could not run your code. Please try again." });
        }
        console.error("Run error:", error.message);
        return res.status(500).json({ error: "Could not run your code. Please try again." });
    }
}

// GET /api/problems/saved
async function listSaved(req, res) {
    try {
        const problems = await listSavedProblems(req.user.id);
        return res.status(200).json({ problems });
    } catch (error) {
        console.error("List saved problems error:", error.message);
        return res.status(500).json({ error: "Could not load saved problems." });
    }
}

// POST /api/problems/:slug/save
async function saveOne(req, res) {
    const slug = String(req.params.slug || "").trim().toLowerCase();
    if (!slug || !/^[a-z0-9-]{1,120}$/.test(slug)) {
        return res.status(400).json({ error: "Invalid problem name." });
    }

    try {
        const result = await saveProblem(req.user.id, slug);
        if (!result) {
            return res.status(404).json({ error: "Problem not found." });
        }
        return res.status(200).json(result);
    } catch (error) {
        console.error("Save problem error:", error.message);
        return res.status(500).json({ error: "Could not save this problem." });
    }
}

// DELETE /api/problems/:slug/save
async function unsaveOne(req, res) {
    const slug = String(req.params.slug || "").trim().toLowerCase();
    if (!slug || !/^[a-z0-9-]{1,120}$/.test(slug)) {
        return res.status(400).json({ error: "Invalid problem name." });
    }

    try {
        const result = await unsaveProblem(req.user.id, slug);
        if (!result) {
            return res.status(404).json({ error: "Problem not found." });
        }
        return res.status(200).json(result);
    } catch (error) {
        console.error("Unsave problem error:", error.message);
        return res.status(500).json({ error: "Could not remove this saved problem." });
    }
}

async function editorState(req, res) {
    const slug = String(req.params.slug || "").trim().toLowerCase();
    if (!slug || !/^[a-z0-9-]{1,120}$/.test(slug)) {
        return res.status(400).json({ error: "Invalid problem name." });
    }
    try {
        const problem = await getProblemBySlug(slug);
        if (!problem) return res.status(404).json({ error: "Problem not found." });
        const state = await getEditorState(req.user.id, problem.id);
        return res.status(200).json(state);
    } catch (error) {
        console.error("Editor state error:", error.message);
        return res.status(500).json({ error: "Could not load saved editor state." });
    }
}

async function saveDraftOne(req, res) {
    const slug = String(req.params.slug || "").trim().toLowerCase();
    if (!slug || !/^[a-z0-9-]{1,120}$/.test(slug)) {
        return res.status(400).json({ error: "Invalid problem name." });
    }
    const { language, code } = req.body || {};
    if (!ALLOWED_LANGUAGES.includes(language)) {
        return res.status(400).json({ error: "Unsupported language." });
    }
    if (typeof code !== "string" || code.length > MAX_CODE_LENGTH) {
        return res.status(400).json({ error: "Invalid draft code." });
    }
    try {
        const problem = await getProblemBySlug(slug);
        if (!problem) return res.status(404).json({ error: "Problem not found." });
        const result = await saveDraft({ userId: req.user.id, problemId: problem.id, language, code });
        return res.status(200).json(result);
    } catch (error) {
        console.error("Save draft error:", error.message);
        return res.status(500).json({ error: "Could not save draft." });
    }
}

module.exports = { list, getOne, run, submit, listSaved, saveOne, unsaveOne, editorState, saveDraftOne };
