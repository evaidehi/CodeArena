const {
    listContests,
    getContestById,
    getContestLeaderboard,
    registerForContest,
    verifyContestSubmissionEligibility,
    saveContestSubmission
} = require("../services/contestService");
const { runJudge } = require("../services/judgeService");
const { syncUserQuestsAndAchievements } = require("../services/questService");

const ALLOWED_LANGUAGES = ["javascript", "python", "cpp", "java"];
const MAX_CODE_LENGTH = 20000;

function parseContestId(raw) {
    const id = Number(raw);
    return Number.isInteger(id) && id > 0 ? id : null;
}

// GET /api/contests
async function list(req, res) {
    try {
        const contests = await listContests(req.user ? req.user.id : null);
        return res.status(200).json({ contests });
    } catch (error) {
        console.error("List contests error:", error.message);
        return res.status(500).json({ error: "Could not load contests." });
    }
}

// GET /api/contests/:id
async function getOne(req, res) {
    const contestId = parseContestId(req.params.id);
    if (!contestId) {
        return res.status(400).json({ error: "Invalid contest id." });
    }

    try {
        const contest = await getContestById(contestId, req.user ? req.user.id : null);
        if (!contest) {
            return res.status(404).json({ error: "Contest not found." });
        }
        return res.status(200).json({ contest });
    } catch (error) {
        console.error("Get contest error:", error.message);
        return res.status(500).json({ error: "Could not load this contest." });
    }
}

// GET /api/contests/:id/leaderboard
async function leaderboard(req, res) {
    const contestId = parseContestId(req.params.id);
    if (!contestId) {
        return res.status(400).json({ error: "Invalid contest id." });
    }

    try {
        const rows = await getContestLeaderboard(contestId);
        return res.status(200).json({ leaderboard: rows });
    } catch (error) {
        console.error("Contest leaderboard error:", error.message);
        return res.status(500).json({ error: "Could not load leaderboard." });
    }
}

// POST /api/contests/:id/register
async function register(req, res) {
    const contestId = parseContestId(req.params.id);
    if (!contestId) {
        return res.status(400).json({ error: "Invalid contest id." });
    }

    try {
        const result = await registerForContest(contestId, req.user.id);
        return res.status(200).json(result);
    } catch (error) {
        if (error.code === "NOT_FOUND") {
            return res.status(404).json({ error: error.message });
        }
        if (error.code === "CONTEST_ENDED" || error.code === "INELIGIBLE") {
            return res.status(403).json({ error: error.message });
        }
        console.error("Contest register error:", error.message);
        return res.status(500).json({ error: "Could not register for this contest." });
    }
}

// POST /api/contests/:id/submit
// Body: { problemSlug, code, language }
// AI review is disabled during contests. Only Judge0 decides pass or fail.
async function submit(req, res) {
    const contestId = parseContestId(req.params.id);
    if (!contestId) {
        return res.status(400).json({ error: "Invalid contest id." });
    }

    const { problemSlug, code, language } = req.body || {};
    const slug = String(problemSlug || "").trim().toLowerCase();

    if (!slug || !/^[a-z0-9-]{1,120}$/.test(slug)) {
        return res.status(400).json({ error: "Invalid problem name." });
    }
    if (typeof code !== "string" || !code.trim()) {
        return res.status(400).json({ error: "Write some code first, then submit." });
    }
    if (code.length > MAX_CODE_LENGTH) {
        return res.status(400).json({ error: "Code is too long. Please keep it under 20000 characters." });
    }
    if (!ALLOWED_LANGUAGES.includes(language)) {
        return res.status(400).json({ error: "This language is not supported." });
    }

    try {
        const { contest, contestProblem } = await verifyContestSubmissionEligibility({
            contestId,
            userId: req.user.id,
            problemSlug: slug
        });

        const judge = await runJudge({ problem: contestProblem, code, language });

        const saved = await saveContestSubmission({
            contestId,
            contestStartTimeIso: contest.startTimeIso,
            userId: req.user.id,
            problem: contestProblem,
            points: contestProblem.points,
            code,
            language,
            isAccepted: judge.accepted === true,
            status: judge.verdict,
            executionTimeMs: Math.round((Number(judge.time) || 0) * 1000),
            memoryUsedKb: Number(judge.memory) || null
        });

        await syncUserQuestsAndAchievements(req.user.id).catch(() => {});

        return res.status(201).json({
            analysis: null,
            aiDisabled: true,
            judge,
            ...saved
        });
    } catch (error) {
        if (error.code === "NOT_FOUND" || error.code === "PROBLEM_NOT_IN_CONTEST") {
            return res.status(404).json({ error: error.message });
        }
        if (error.code === "NOT_LIVE" || error.code === "NOT_REGISTERED") {
            return res.status(403).json({ error: error.message });
        }
        if (error.code === "UNSUPPORTED") {
            return res.status(400).json({ error: error.message });
        }
        if (error.code === "JUDGE_UNAVAILABLE") {
            return res.status(503).json({
                error: "The code checker (Judge0) is not running. Start Judge0 and try again."
            });
        }
        if (error.code === "JUDGE_ERROR") {
            return res.status(502).json({ error: "The code checker could not run your code. Please try again." });
        }
        console.error("Contest submit error:", error.message);
        return res.status(500).json({ error: "Could not save your contest submission." });
    }
}

module.exports = { list, getOne, leaderboard, register, submit };
