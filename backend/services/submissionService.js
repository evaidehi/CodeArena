const pool = require("../config/db");
const { levelForXp } = require("../config/xpConfig");
const { ensureTodayDailyChallenge } = require("./dailyService");
const { syncUserQuestsAndAchievements } = require("./questService");

// Returns the date string shifted by some days, using UTC so day counts stay stable.
function addDays(dateStr, days) {
    const date = new Date(`${dateStr}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() + days);
    return date.toISOString().slice(0, 10);
}

const ALLOWED_SUBMISSION_STATUSES = new Set([
    "Accepted",
    "Wrong Answer",
    "Time Limit Exceeded",
    "Memory Limit Exceeded",
    "Runtime Error",
    "Compilation Error"
]);

// Saves one Practice submission (already judged). Updates XP, streak and solved count.
async function saveSubmission({ userId, problem, code, language, isAccepted, status: rawStatus, executionTimeMs, memoryUsedKb }) {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const userResult = await client.query(
            `SELECT xp, current_streak, longest_streak,
                    to_char(last_active_date, 'YYYY-MM-DD') AS last_active,
                    to_char((NOW() AT TIME ZONE 'Asia/Kolkata')::date, 'YYYY-MM-DD') AS today
             FROM users
             WHERE id = $1
             FOR UPDATE`,
            [userId]
        );

        if (userResult.rows.length === 0) {
            const error = new Error("User not found");
            error.code = "NO_USER";
            throw error;
        }

        const user = userResult.rows[0];
        const status = ALLOWED_SUBMISSION_STATUSES.has(rawStatus)
            ? rawStatus
            : (isAccepted ? "Accepted" : "Wrong Answer");

        const inserted = await client.query(
            `INSERT INTO submissions (user_id, problem_id, code, language, status, execution_time, memory_used)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             RETURNING id, status, submitted_at`,
            [
                userId,
                problem.id,
                code,
                language,
                status,
                Number.isFinite(executionTimeMs) ? executionTimeMs : null,
                Number.isFinite(memoryUsedKb) ? memoryUsedKb : null
            ]
        );

        // XP is given only for the first accepted solve of a problem.
        // Daily Challenge XP (40 XP) is claimed once via the Daily Quest so it is never given twice.
        let xpEarned = 0;
        let firstSolve = false;

        if (isAccepted) {
            const candidateXp = Math.max(0, Number(problem.xpReward) || 0);
            if (candidateXp > 0) {
                const txRes = await client.query(
                    `INSERT INTO xp_transactions (user_id, amount, source_type, source_id, description)
                     VALUES ($1, $2, 'Problem', $3, $4)
                     ON CONFLICT (user_id, source_type, source_id) WHERE source_id IS NOT NULL
                     DO NOTHING
                     RETURNING id`,
                    [userId, candidateXp, problem.id, `Solved ${problem.title}`]
                );
                if (txRes.rows.length > 0) {
                    firstSolve = true;
                    xpEarned += candidateXp;
                }
            }
        }

        const newXp = (Number(user.xp) || 0) + xpEarned;
        const newLevel = levelForXp(newXp);

        // Streak counts active days (Asia/Kolkata) on accepted submissions; a missed day resets current streak to 0/1.
        let currentStreak = Number(user.current_streak) || 0;
        const activeTodayOrYesterday =
            user.last_active === user.today || user.last_active === addDays(user.today, -1);
        if (!activeTodayOrYesterday) {
            currentStreak = 0;
        }

        let nextLastActive = user.last_active;
        if (isAccepted) {
            if (!user.last_active) {
                currentStreak = 1;
            } else if (user.last_active !== user.today) {
                if (user.last_active === addDays(user.today, -1)) {
                    currentStreak += 1;
                } else {
                    currentStreak = 1;
                }
            }
            if (currentStreak < 1) currentStreak = 1;
            nextLastActive = user.today;
        }

        const longestStreak = Math.max(Number(user.longest_streak) || 0, currentStreak);

        await client.query(
            `UPDATE users
             SET xp = $1,
                 level = $2,
                 current_streak = $3,
                 longest_streak = $4,
                 last_active_date = COALESCE($5::date, last_active_date),
                 preferred_language = $6,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $7`,
            [newXp, newLevel, currentStreak, longestStreak, nextLastActive || null, language, userId]
        );

        await client.query(
            `INSERT INTO user_code_drafts (user_id, problem_id, language, code, updated_at)
             VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)
             ON CONFLICT (user_id, problem_id, language)
             DO UPDATE SET code = EXCLUDED.code, updated_at = CURRENT_TIMESTAMP`,
            [userId, problem.id, language, code]
        );

        const counts = await client.query(
            `SELECT COUNT(*)::int AS total,
                    COUNT(*) FILTER (WHERE status = 'Accepted')::int AS accepted,
                    COUNT(DISTINCT problem_id) FILTER (WHERE status = 'Accepted')::int AS solved
             FROM submissions
             WHERE user_id = $1 AND contest_id IS NULL`,
            [userId]
        );

        await client.query("COMMIT");

        await syncUserQuestsAndAchievements(userId).catch((err) => {
            console.error("Sync quests/achievements error:", err.message);
        });

        return {
            submission: {
                id: inserted.rows[0].id,
                status,
                submittedAt: inserted.rows[0].submitted_at
            },
            xpEarned,
            firstSolve,
            stats: {
                xp: newXp,
                level: newLevel,
                solvedProblems: counts.rows[0].solved,
                totalSubmissions: counts.rows[0].total,
                acceptedSubmissions: counts.rows[0].accepted,
                currentStreak,
                longestStreak
            }
        };
    } catch (error) {
        await client.query("ROLLBACK").catch(() => {});
        throw error;
    } finally {
        client.release();
    }
}

// Real stats for one user: solved count, submission count, streak and last 365 days activity.
async function getUserStats(userId) {
    const userResult = await pool.query(
        `SELECT xp, level, current_streak, longest_streak,
                to_char(last_active_date, 'YYYY-MM-DD') AS last_active,
                to_char((NOW() AT TIME ZONE 'Asia/Kolkata')::date, 'YYYY-MM-DD') AS today
         FROM users
         WHERE id = $1
         LIMIT 1`,
        [userId]
    );

    if (userResult.rows.length === 0) {
        return null;
    }

    const user = userResult.rows[0];

    const counts = await pool.query(
        `SELECT COUNT(*)::int AS total,
                COUNT(*) FILTER (WHERE status = 'Accepted')::int AS accepted,
                COUNT(DISTINCT problem_id) FILTER (WHERE status = 'Accepted')::int AS solved
         FROM submissions
         WHERE user_id = $1 AND contest_id IS NULL`,
        [userId]
    );

    const activityResult = await pool.query(
        `SELECT to_char((submitted_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata')::date, 'YYYY-MM-DD') AS day,
                COUNT(*)::int AS count
         FROM submissions
         WHERE user_id = $1
           AND contest_id IS NULL
           AND (submitted_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata')::date >= ((NOW() AT TIME ZONE 'Asia/Kolkata')::date - INTERVAL '364 days')
         GROUP BY 1
         ORDER BY 1 ASC`,
        [userId]
    );

    const saved = Number(user.current_streak) || 0;
    const activeTodayOrYesterday =
        user.last_active === user.today || user.last_active === addDays(user.today, -1);

    return {
        xp: Number(user.xp) || 0,
        level: Number(user.level) || 1,
        solvedProblems: counts.rows[0].solved,
        totalSubmissions: counts.rows[0].total,
        acceptedSubmissions: counts.rows[0].accepted,
        currentStreak: activeTodayOrYesterday ? saved : 0,
        longestStreak: Number(user.longest_streak) || 0,
        activity: activityResult.rows.map((row) => ({
            date: row.day,
            count: row.count
        }))
    };
}

// Recent Practice submissions of one user, newest first.
// Only the result summary is returned, not the saved code.
async function getUserSubmissions(userId, limit = 50) {
    const safeLimit = Math.min(100, Math.max(1, Number(limit) || 50));

    const result = await pool.query(
        `SELECT s.id, s.problem_id, p.slug AS problem_slug, p.title AS problem_title,
                s.language, s.status, s.execution_time, s.memory_used, s.submitted_at
         FROM submissions s
         JOIN problems p ON p.id = s.problem_id
         WHERE s.user_id = $1 AND s.contest_id IS NULL
         ORDER BY s.submitted_at DESC, s.id DESC
         LIMIT $2`,
        [userId, safeLimit]
    );

    return result.rows.map((row) => ({
        id: row.id,
        problemId: row.problem_id,
        problemSlug: row.problem_slug,
        problemTitle: row.problem_title,
        language: row.language,
        status: row.status,
        accepted: row.status === "Accepted",
        executionTimeMs: row.execution_time === null ? null : Number(row.execution_time),
        memoryUsedKb: row.memory_used === null ? null : Number(row.memory_used),
        submittedAt: row.submitted_at
    }));
}

// One Practice submission detail for the owning user only.
async function getSubmissionById(userId, submissionId) {
    const result = await pool.query(
        `SELECT s.id, s.problem_id, p.slug AS problem_slug, p.title AS problem_title,
                s.language, s.status, s.code, s.execution_time, s.memory_used, s.submitted_at
         FROM submissions s
         JOIN problems p ON p.id = s.problem_id
         WHERE s.id = $1 AND s.user_id = $2 AND s.contest_id IS NULL
         LIMIT 1`,
        [submissionId, userId]
    );

    if (result.rows.length === 0) return null;
    const row = result.rows[0];

    return {
        id: row.id,
        problemId: row.problem_id,
        problemSlug: row.problem_slug,
        problemTitle: row.problem_title,
        language: row.language,
        status: row.status,
        accepted: row.status === "Accepted",
        code: row.code,
        executionTimeMs: row.execution_time === null ? null : Number(row.execution_time),
        memoryUsedKb: row.memory_used === null ? null : Number(row.memory_used),
        submittedAt: row.submitted_at
    };
}

async function getEditorState(userId, problemId) {
    const [userRes, draftsRes, subsRes] = await Promise.all([
        pool.query("SELECT preferred_language FROM users WHERE id = $1 LIMIT 1", [userId]),
        pool.query(
            `SELECT language, code
             FROM user_code_drafts
             WHERE user_id = $1 AND problem_id = $2`,
            [userId, problemId]
        ),
        pool.query(
            `SELECT DISTINCT ON (language) language, code
             FROM submissions
             WHERE user_id = $1 AND problem_id = $2 AND contest_id IS NULL
             ORDER BY language, submitted_at DESC, id DESC`,
            [userId, problemId]
        )
    ]);

    const preferredLanguage = userRes.rows[0]?.preferred_language || "javascript";
    const draftsByLang = {};
    for (const r of draftsRes.rows) {
        draftsByLang[r.language] = r.code;
    }
    const latestSubmissionsByLang = {};
    for (const r of subsRes.rows) {
        latestSubmissionsByLang[r.language] = r.code;
    }

    return { preferredLanguage, draftsByLang, latestSubmissionsByLang };
}

async function saveDraft({ userId, problemId, language, code }) {
    await pool.query(
        `INSERT INTO user_code_drafts (user_id, problem_id, language, code, updated_at)
         VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)
         ON CONFLICT (user_id, problem_id, language)
         DO UPDATE SET code = EXCLUDED.code, updated_at = CURRENT_TIMESTAMP`,
        [userId, problemId, language, code]
    );
    await pool.query(
        "UPDATE users SET preferred_language = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2",
        [language, userId]
    );
    return { saved: true };
}

module.exports = {
    saveSubmission,
    getUserStats,
    getUserSubmissions,
    getSubmissionById,
    getEditorState,
    saveDraft
};
