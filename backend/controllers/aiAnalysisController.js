const pool = require("../config/db");
const { getProblemBySlug } = require("../services/problemService");
const {
    analyzeCode,
    getStepByStepHint,
    explainUserCode,
    debugUserCode,
    generateTestCases,
    mentorChat
} = require("../services/aiAnalysisService");

const ALLOWED_LANGUAGES = ["javascript", "python", "cpp", "java"];
const MAX_CODE_LENGTH = 20000;

// Blocks ALL AI features if the user is in a live contest or live battle (or passed contest/battle params).
async function checkAiBlockedForUser(userId, body = {}) {
    const { contestId, battleCode, battleId } = body || {};

    if (contestId !== undefined && contestId !== null && String(contestId).trim() !== "") {
        return "AI features are disabled during contests.";
    }
    if (
        (battleId !== undefined && battleId !== null && String(battleId).trim() !== "") ||
        (battleCode !== undefined && battleCode !== null && String(battleCode).trim() !== "")
    ) {
        return "AI features are disabled during battles.";
    }

    const activeRes = await pool.query(
        `SELECT
            EXISTS (
                SELECT 1 FROM contest_participants cp
                JOIN contests c ON c.id = cp.contest_id
                WHERE cp.user_id = $1
                  AND (NOW() AT TIME ZONE 'UTC') >= c.start_time
                  AND (NOW() AT TIME ZONE 'UTC') < c.end_time
            ) AS in_live_contest,
            EXISTS (
                SELECT 1 FROM battle_participants bp
                JOIN battle_rooms br ON br.id = bp.battle_id
                WHERE bp.user_id = $1
                  AND bp.status IN ('Joined', 'Finished')
                  AND br.status = 'Live'
                  AND br.closed_by_host = FALSE
                  AND (br.ended_at IS NULL OR (NOW() AT TIME ZONE 'UTC') < br.ended_at)
            ) AS in_live_battle`,
        [userId]
    );

    const row = activeRes.rows[0];
    if (row?.in_live_contest) {
        return "AI features are disabled while you are in a live contest.";
    }
    if (row?.in_live_battle) {
        return "AI features are disabled while you are in a live battle.";
    }
    return null;
}

function handleAiError(res, error, fallbackMsg) {
    if (error.code === "MISSING_KEY") {
        console.error("AI error: GEMINI_API_KEY is missing");
        return res.status(503).json({
            error: "AI is not set up yet. Add GEMINI_API_KEY to backend/.env and restart the backend."
        });
    }
    if (error.code === "QUOTA") {
        return res.status(429).json({ error: error.message });
    }
    if (error.code === "UPSTREAM") {
        console.error("AI upstream error:", error.message);
        return res.status(502).json({ error: "AI request failed. Please try again in a moment." });
    }
    console.error("AI controller error:", error.message);
    return res.status(500).json({ error: fallbackMsg });
}

function validateSlug(req, res) {
    const slug = String(req.params.slug || "").trim().toLowerCase();
    if (!slug || !/^[a-z0-9-]{1,120}$/.test(slug)) {
        res.status(400).json({ error: "Invalid problem name." });
        return null;
    }
    return slug;
}

function validateCodeAndLang(req, res) {
    const { code, language } = req.body || {};
    if (typeof code !== "string" || !code.trim()) {
        res.status(400).json({ error: "Write some code first." });
        return null;
    }
    if (code.length > MAX_CODE_LENGTH) {
        res.status(400).json({ error: "Code is too long. Please keep it under 20000 characters." });
        return null;
    }
    if (!ALLOWED_LANGUAGES.includes(language)) {
        res.status(400).json({ error: "This language is not supported." });
        return null;
    }
    return { code, language };
}

// POST /api/problems/:slug/analyze
async function analyze(req, res) {
    const slug = validateSlug(req, res);
    if (!slug) return;

    const blockedMsg = await checkAiBlockedForUser(req.user.id, req.body);
    if (blockedMsg) return res.status(403).json({ error: blockedMsg });

    const validated = validateCodeAndLang(req, res);
    if (!validated) return;

    try {
        const problem = await getProblemBySlug(slug);
        if (!problem) return res.status(404).json({ error: "Problem not found." });

        const analysis = await analyzeCode({ problem, ...validated });
        return res.status(200).json({ analysis });
    } catch (error) {
        return handleAiError(res, error, "Could not analyze your code. Please try again.");
    }
}

// POST /api/problems/:slug/ai/hint
async function hint(req, res) {
    const slug = validateSlug(req, res);
    if (!slug) return;

    const blockedMsg = await checkAiBlockedForUser(req.user.id, req.body);
    if (blockedMsg) return res.status(403).json({ error: blockedMsg });

    const { code = "", language = "javascript", step = 1 } = req.body || {};
    if (typeof code !== "string" || code.length > MAX_CODE_LENGTH) {
        return res.status(400).json({ error: "Invalid code." });
    }

    try {
        const problem = await getProblemBySlug(slug);
        if (!problem) return res.status(404).json({ error: "Problem not found." });

        const result = await getStepByStepHint({ problem, code, language, step });
        return res.status(200).json({ hint: result });
    } catch (error) {
        return handleAiError(res, error, "Could not generate a hint right now.");
    }
}

// POST /api/problems/:slug/ai/explain
async function explain(req, res) {
    const slug = validateSlug(req, res);
    if (!slug) return;

    const blockedMsg = await checkAiBlockedForUser(req.user.id, req.body);
    if (blockedMsg) return res.status(403).json({ error: blockedMsg });

    const validated = validateCodeAndLang(req, res);
    if (!validated) return;

    try {
        const problem = await getProblemBySlug(slug);
        if (!problem) return res.status(404).json({ error: "Problem not found." });

        const explanation = await explainUserCode({ problem, ...validated });
        return res.status(200).json({ explanation });
    } catch (error) {
        return handleAiError(res, error, "Could not explain your code right now.");
    }
}

// POST /api/problems/:slug/ai/debug
async function debug(req, res) {
    const slug = validateSlug(req, res);
    if (!slug) return;

    const blockedMsg = await checkAiBlockedForUser(req.user.id, req.body);
    if (blockedMsg) return res.status(403).json({ error: blockedMsg });

    const validated = validateCodeAndLang(req, res);
    if (!validated) return;

    const { judgeError } = req.body || {};

    try {
        const problem = await getProblemBySlug(slug);
        if (!problem) return res.status(404).json({ error: "Problem not found." });

        const debugResult = await debugUserCode({ problem, ...validated, judgeError });
        return res.status(200).json({ debug: debugResult });
    } catch (error) {
        return handleAiError(res, error, "Could not debug your code right now.");
    }
}

// POST /api/problems/:slug/ai/test-cases
async function testCases(req, res) {
    const slug = validateSlug(req, res);
    if (!slug) return;

    const blockedMsg = await checkAiBlockedForUser(req.user.id, req.body);
    if (blockedMsg) return res.status(403).json({ error: blockedMsg });

    try {
        const problem = await getProblemBySlug(slug);
        if (!problem) return res.status(404).json({ error: "Problem not found." });

        const generated = await generateTestCases({ problem });
        return res.status(200).json({ testCases: generated });
    } catch (error) {
        return handleAiError(res, error, "Could not generate test cases right now.");
    }
}

// POST /api/ai/mentor/chat
async function mentorChatHandler(req, res) {
    const blockedMsg = await checkAiBlockedForUser(req.user.id, req.body);
    if (blockedMsg) return res.status(403).json({ error: blockedMsg });

    const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
    if (!message || message.length > 2000) {
        return res.status(400).json({ error: "Message must be between 1 and 2000 characters." });
    }

    const rawHistory = Array.isArray(req.body?.history) ? req.body.history.slice(-10) : [];
    const history = rawHistory
        .filter((m) => m && typeof m.content === "string" && m.content.trim())
        .map((m) => ({
            role: m.role === "assistant" ? "assistant" : "user",
            content: m.content.trim().slice(0, 1500)
        }));

    const rawCtx = req.body?.context;
    let context = null;
    if (rawCtx && (rawCtx.page === "workspace" || rawCtx.page === "arena")) {
        context = {
            page: rawCtx.page,
            problemTitle: typeof rawCtx.problemTitle === "string" ? rawCtx.problemTitle.slice(0, 150) : "",
            language: ALLOWED_LANGUAGES.includes(rawCtx.language) ? rawCtx.language : "",
            code: typeof rawCtx.code === "string" ? rawCtx.code.slice(0, MAX_CODE_LENGTH) : "",
            lastVerdict: typeof rawCtx.lastVerdict === "string" ? rawCtx.lastVerdict.slice(0, 80) : "",
            lastError: typeof rawCtx.lastError === "string" ? rawCtx.lastError.slice(0, 2000) : ""
        };
    }

    try {
        const reply = await mentorChat({ message, history, context });
        return res.status(200).json({ reply });
    } catch (error) {
        return handleAiError(res, error, "AI Mentor is unavailable right now.");
    }
}

module.exports = {
    analyze,
    hint,
    explain,
    debug,
    testCases,
    mentorChatHandler
};
