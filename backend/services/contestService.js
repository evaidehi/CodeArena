const pool = require("../config/db");

const ALLOWED_SUBMISSION_STATUSES = new Set([
    "Accepted",
    "Wrong Answer",
    "Time Limit Exceeded",
    "Memory Limit Exceeded",
    "Runtime Error",
    "Compilation Error"
]);

function computeEligibility(contest, user) {
    if (!user) {
        return { eligible: false, reason: "Log in to check your eligibility and register." };
    }
    const levelsNeeded = Math.max(0, Number(contest.minLevel) - Number(user.level || 1));
    const xpNeeded = Math.max(0, Number(contest.minXp) - Number(user.xp || 0));
    const eligible = levelsNeeded === 0 && xpNeeded === 0;

    if (eligible) return { eligible: true, reason: "" };

    const parts = [];
    if (levelsNeeded > 0) {
        parts.push(`reach Level ${contest.minLevel} (+${levelsNeeded} more)`);
    }
    if (xpNeeded > 0) {
        parts.push(`earn ${xpNeeded.toLocaleString()} more XP`);
    }
    return { eligible: false, reason: `To participate, ${parts.join(" and ")}.` };
}

function mapContestRow(row, user) {
    const startMs = new Date(row.start_time_iso).getTime();
    const endMs = new Date(row.end_time_iso).getTime();
    const durationMinutes = Math.max(1, Math.round((endMs - startMs) / 60000));

    const contest = {
        id: row.id,
        title: row.title,
        description: row.description,
        status: row.live_status, // 'Ongoing' | 'Upcoming' | 'Past'
        startTime: row.start_time_iso,
        endTime: row.end_time_iso,
        durationMinutes,
        minXp: Number(row.min_xp) || 0,
        minLevel: Number(row.min_level) || 1,
        levelLabel: row.level_label || "All Levels",
        prizeXp: Number(row.prize_xp) || 0,
        participantCount: Number(row.participant_count) || 0,
        problemCount: Number(row.problem_count) || 0,
        isRegistered: Boolean(row.is_registered)
    };

    const eligibility = computeEligibility(contest, user);
    contest.eligible = eligibility.eligible;
    contest.eligibilityReason = eligibility.reason;

    return contest;
}

async function getUserStatsForEligibility(userId) {
    if (!userId) return null;
    const res = await pool.query(
        "SELECT id, xp, level FROM users WHERE id = $1 LIMIT 1",
        [userId]
    );
    return res.rows[0] || null;
}

async function listContests(userId) {
    const user = await getUserStatsForEligibility(userId);

    const result = await pool.query(
        `SELECT c.id, c.title, c.description,
                to_char(c.start_time AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS start_time_iso,
                to_char(c.end_time AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS end_time_iso,
                CASE
                    WHEN (NOW() AT TIME ZONE 'UTC') < c.start_time THEN 'Upcoming'
                    WHEN (NOW() AT TIME ZONE 'UTC') < c.end_time THEN 'Ongoing'
                    ELSE 'Past'
                END AS live_status,
                c.min_xp, c.min_level, c.level_label, c.prize_xp,
                (SELECT COUNT(*)::int FROM contest_participants cp WHERE cp.contest_id = c.id) AS participant_count,
                (SELECT COUNT(*)::int FROM contest_problems cpr WHERE cpr.contest_id = c.id) AS problem_count,
                EXISTS (
                    SELECT 1 FROM contest_participants cp
                    WHERE cp.contest_id = c.id AND cp.user_id = $1
                ) AS is_registered
         FROM contests c
         ORDER BY
            CASE
                WHEN (NOW() AT TIME ZONE 'UTC') >= c.start_time AND (NOW() AT TIME ZONE 'UTC') < c.end_time THEN 0
                WHEN (NOW() AT TIME ZONE 'UTC') < c.start_time THEN 1
                ELSE 2
            END ASC,
            c.start_time ASC`,
        [userId || null]
    );

    return result.rows.map((row) => mapContestRow(row, user));
}

async function getContestLeaderboard(contestId) {
    const result = await pool.query(
        `SELECT cp.user_id,
                COALESCE(u.username, 'Deleted user') AS username,
                u.full_name,
                cp.score, cp.problems_solved, cp.penalty_time_seconds, cp.registered_at
         FROM contest_participants cp
         LEFT JOIN users u ON u.id = cp.user_id
         WHERE cp.contest_id = $1
         ORDER BY cp.score DESC, cp.penalty_time_seconds ASC, cp.problems_solved DESC, cp.registered_at ASC`,
        [contestId]
    );

    return result.rows.map((row, idx) => ({
        rank: idx + 1,
        userId: row.user_id,
        username: row.username,
        fullName: row.full_name || null,
        score: Number(row.score) || 0,
        problemsSolved: Number(row.problems_solved) || 0,
        penaltyTimeSeconds: Number(row.penalty_time_seconds) || 0
    }));
}

async function getContestById(contestId, userId) {
    const user = await getUserStatsForEligibility(userId);

    const result = await pool.query(
        `SELECT c.id, c.title, c.description,
                to_char(c.start_time AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS start_time_iso,
                to_char(c.end_time AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS end_time_iso,
                CASE
                    WHEN (NOW() AT TIME ZONE 'UTC') < c.start_time THEN 'Upcoming'
                    WHEN (NOW() AT TIME ZONE 'UTC') < c.end_time THEN 'Ongoing'
                    ELSE 'Past'
                END AS live_status,
                c.min_xp, c.min_level, c.level_label, c.prize_xp,
                (SELECT COUNT(*)::int FROM contest_participants cp WHERE cp.contest_id = c.id) AS participant_count,
                (SELECT COUNT(*)::int FROM contest_problems cpr WHERE cpr.contest_id = c.id) AS problem_count,
                EXISTS (
                    SELECT 1 FROM contest_participants cp
                    WHERE cp.contest_id = c.id AND cp.user_id = $2
                ) AS is_registered
         FROM contests c
         WHERE c.id = $1
         LIMIT 1`,
        [contestId, userId || null]
    );

    if (result.rows.length === 0) return null;

    const contest = mapContestRow(result.rows[0], user);
    const problemsHidden = contest.status === "Upcoming";
    let problems = [];

    if (!problemsHidden) {
        const probResult = await pool.query(
            `SELECT cp.problem_code, cp.points, cp.display_order,
                    p.id AS problem_id, p.slug, p.title, p.difficulty, p.topic
             FROM contest_problems cp
             JOIN problems p ON p.id = cp.problem_id
             WHERE cp.contest_id = $1
             ORDER BY cp.display_order ASC, cp.id ASC`,
            [contestId]
        );

        let solvedSet = new Set();
        if (userId) {
            const solvedRes = await pool.query(
                `SELECT DISTINCT problem_id
                 FROM submissions
                 WHERE contest_id = $1 AND user_id = $2 AND status = 'Accepted'`,
                [contestId, userId]
            );
            solvedSet = new Set(solvedRes.rows.map((r) => r.problem_id));
        }

        problems = probResult.rows.map((row) => ({
            problemId: row.problem_id,
            slug: row.slug,
            title: row.title,
            difficulty: row.difficulty,
            topic: row.topic,
            problemCode: row.problem_code,
            points: Number(row.points) || 0,
            displayOrder: Number(row.display_order) || 1,
            solved: solvedSet.has(row.problem_id)
        }));
    }

    const leaderboard = await getContestLeaderboard(contestId);

    return {
        ...contest,
        problemsHidden,
        problems,
        leaderboard
    };
}

async function registerForContest(contestId, userId) {
    const contestRes = await pool.query(
        `SELECT id, min_xp, min_level,
                CASE
                    WHEN (NOW() AT TIME ZONE 'UTC') < start_time THEN 'Upcoming'
                    WHEN (NOW() AT TIME ZONE 'UTC') < end_time THEN 'Ongoing'
                    ELSE 'Past'
                END AS live_status
         FROM contests
         WHERE id = $1
         LIMIT 1`,
        [contestId]
    );

    if (contestRes.rows.length === 0) {
        const err = new Error("Contest not found.");
        err.code = "NOT_FOUND";
        throw err;
    }

    const contest = contestRes.rows[0];
    if (contest.live_status === "Past") {
        const err = new Error("Registration is closed because this contest has ended.");
        err.code = "CONTEST_ENDED";
        throw err;
    }

    const user = await getUserStatsForEligibility(userId);
    if (!user) {
        const err = new Error("User not found.");
        err.code = "NOT_FOUND";
        throw err;
    }

    if (Number(user.level) < Number(contest.min_level) || Number(user.xp) < Number(contest.min_xp)) {
        const err = new Error(
            `You need Level ${contest.min_level} and ${contest.min_xp} XP to register for this contest.`
        );
        err.code = "INELIGIBLE";
        throw err;
    }

    await pool.query(
        `INSERT INTO contest_participants (contest_id, user_id, status)
         VALUES ($1, $2, 'Registered')
         ON CONFLICT (contest_id, user_id) DO NOTHING`,
        [contestId, userId]
    );

    return { registered: true };
}

// Validates that the contest is live, the user is registered, and the problem belongs to the contest.
async function verifyContestSubmissionEligibility({ contestId, userId, problemSlug }) {
    const contestRes = await pool.query(
        `SELECT c.id, c.title,
                to_char(c.start_time AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS start_time_iso,
                CASE
                    WHEN (NOW() AT TIME ZONE 'UTC') < c.start_time THEN 'Upcoming'
                    WHEN (NOW() AT TIME ZONE 'UTC') < c.end_time THEN 'Ongoing'
                    ELSE 'Past'
                END AS live_status
         FROM contests c
         WHERE c.id = $1
         LIMIT 1`,
        [contestId]
    );

    if (contestRes.rows.length === 0) {
        const err = new Error("Contest not found.");
        err.code = "NOT_FOUND";
        throw err;
    }

    const contest = contestRes.rows[0];
    if (contest.live_status !== "Ongoing") {
        const err = new Error(
            contest.live_status === "Upcoming"
                ? "This contest has not started yet."
                : "This contest has already ended."
        );
        err.code = "NOT_LIVE";
        throw err;
    }

    const partRes = await pool.query(
        `SELECT id FROM contest_participants WHERE contest_id = $1 AND user_id = $2 LIMIT 1`,
        [contestId, userId]
    );
    if (partRes.rows.length === 0) {
        const err = new Error("You must register for this contest before submitting.");
        err.code = "NOT_REGISTERED";
        throw err;
    }

    const probRes = await pool.query(
        `SELECT cp.points, p.id, p.slug, p.title
         FROM contest_problems cp
         JOIN problems p ON p.id = cp.problem_id
         WHERE cp.contest_id = $1 AND p.slug = $2
         LIMIT 1`,
        [contestId, problemSlug]
    );
    if (probRes.rows.length === 0) {
        const err = new Error("This problem is not part of the contest.");
        err.code = "PROBLEM_NOT_IN_CONTEST";
        throw err;
    }

    return {
        contest: {
            id: contest.id,
            title: contest.title,
            startTimeIso: contest.start_time_iso
        },
        contestProblem: {
            id: probRes.rows[0].id,
            slug: probRes.rows[0].slug,
            title: probRes.rows[0].title,
            points: Number(probRes.rows[0].points) || 0
        }
    };
}

// Saves a judged contest submission, awards points only on first Accepted,
// and computes penalty = seconds from contest start + 300 * earlier wrong tries (compile errors excluded).
async function saveContestSubmission({
    contestId,
    contestStartTimeIso,
    userId,
    problem,
    points,
    code,
    language,
    isAccepted,
    status: rawStatus,
    executionTimeMs,
    memoryUsedKb
}) {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const partRes = await client.query(
            `SELECT id, score, problems_solved, penalty_time_seconds
             FROM contest_participants
             WHERE contest_id = $1 AND user_id = $2
             FOR UPDATE`,
            [contestId, userId]
        );

        if (partRes.rows.length === 0) {
            const err = new Error("You must register for this contest before submitting.");
            err.code = "NOT_REGISTERED";
            throw err;
        }

        const status = ALLOWED_SUBMISSION_STATUSES.has(rawStatus)
            ? rawStatus
            : (isAccepted ? "Accepted" : "Wrong Answer");

        let pointsEarned = 0;
        let firstSolve = false;
        let penaltyAdded = 0;

        if (isAccepted) {
            const prevAcc = await client.query(
                `SELECT id FROM submissions
                 WHERE contest_id = $1 AND user_id = $2 AND problem_id = $3 AND status = 'Accepted'
                 LIMIT 1`,
                [contestId, userId, problem.id]
            );

            if (prevAcc.rows.length === 0) {
                firstSolve = true;
                pointsEarned = Math.max(0, Number(points) || 0);

                const wrongRes = await client.query(
                    `SELECT COUNT(*)::int AS wrong_count
                     FROM submissions
                     WHERE contest_id = $1 AND user_id = $2 AND problem_id = $3
                       AND status NOT IN ('Accepted', 'Compilation Error', 'Pending')`,
                    [contestId, userId, problem.id]
                );
                const wrongTries = wrongRes.rows[0].wrong_count;

                const nowRes = await client.query(
                    `SELECT GREATEST(0, FLOOR(EXTRACT(EPOCH FROM ((NOW() AT TIME ZONE 'UTC') - $1::timestamp))))::int AS solve_seconds`,
                    [contestStartTimeIso.replace("Z", "")]
                );
                const solveSeconds = nowRes.rows[0].solve_seconds;
                penaltyAdded = solveSeconds + 300 * wrongTries;
            }
        }

        const inserted = await client.query(
            `INSERT INTO submissions (user_id, problem_id, contest_id, code, language, status, score, execution_time, memory_used)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
             RETURNING id, status, score, submitted_at`,
            [
                userId,
                problem.id,
                contestId,
                code,
                language,
                status,
                pointsEarned,
                Number.isFinite(executionTimeMs) ? executionTimeMs : null,
                Number.isFinite(memoryUsedKb) ? memoryUsedKb : null
            ]
        );

        if (firstSolve) {
            await client.query(
                `UPDATE contest_participants
                 SET score = score + $1,
                     problems_solved = problems_solved + 1,
                     penalty_time_seconds = penalty_time_seconds + $2,
                     status = 'Participating'
                 WHERE contest_id = $3 AND user_id = $4`,
                [pointsEarned, penaltyAdded, contestId, userId]
            );
        } else {
            await client.query(
                `UPDATE contest_participants
                 SET status = CASE WHEN status = 'Registered' THEN 'Participating' ELSE status END
                 WHERE contest_id = $1 AND user_id = $2`,
                [contestId, userId]
            );
        }

        await client.query("COMMIT");

        const leaderboard = await getContestLeaderboard(contestId);

        return {
            submission: {
                id: inserted.rows[0].id,
                status: inserted.rows[0].status,
                score: inserted.rows[0].score,
                submittedAt: inserted.rows[0].submitted_at
            },
            pointsEarned,
            firstSolve,
            penaltyAdded,
            leaderboard
        };
    } catch (error) {
        await client.query("ROLLBACK").catch(() => { });
        throw error;
    } finally {
        client.release();
    }
}

module.exports = {
    listContests,
    getContestById,
    getContestLeaderboard,
    registerForContest,
    verifyContestSubmissionEligibility,
    saveContestSubmission
};
