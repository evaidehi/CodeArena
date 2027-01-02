const pool = require("../config/db");

// Returns today's date (YYYY-MM-DD) and next midnight ISO in Asia/Kolkata.
async function getIstDayInfo() {
    const res = await pool.query(
        `SELECT to_char((NOW() AT TIME ZONE 'Asia/Kolkata')::date, 'YYYY-MM-DD') AS today_ist,
                to_char((((NOW() AT TIME ZONE 'Asia/Kolkata')::date + INTERVAL '1 day') AT TIME ZONE 'Asia/Kolkata') AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS resets_at_iso`
    );
    return {
        todayIst: res.rows[0].today_ist,
        resetsAt: res.rows[0].resets_at_iso
    };
}

// Ensures there is exactly one Daily Challenge for today's IST date, same for everyone.
async function ensureTodayDailyChallenge() {
    const { todayIst, resetsAt } = await getIstDayInfo();

    let res = await pool.query(
        `SELECT dc.id, to_char(dc.challenge_date, 'YYYY-MM-DD') AS challenge_date,
                dc.bonus_xp, p.id AS problem_id, p.slug, p.title, p.difficulty, p.topic, p.xp_reward
         FROM daily_challenges dc
         JOIN problems p ON p.id = dc.problem_id
         WHERE dc.challenge_date = $1::date
         LIMIT 1`,
        [todayIst]
    );

    if (res.rows.length === 0) {
        const probsRes = await pool.query(
            "SELECT id FROM problems ORDER BY id ASC"
        );
        if (probsRes.rows.length === 0) {
            return null;
        }
        const dayIndex = Math.floor(new Date(`${todayIst}T00:00:00Z`).getTime() / 86400000);
        const picked = probsRes.rows[Math.abs(dayIndex) % probsRes.rows.length];

        await pool.query(
            `INSERT INTO daily_challenges (challenge_date, problem_id, bonus_xp)
             VALUES ($1::date, $2, 50)
             ON CONFLICT (challenge_date) DO NOTHING`,
            [todayIst, picked.id]
        );

        res = await pool.query(
            `SELECT dc.id, to_char(dc.challenge_date, 'YYYY-MM-DD') AS challenge_date,
                    dc.bonus_xp, p.id AS problem_id, p.slug, p.title, p.difficulty, p.topic, p.xp_reward
             FROM daily_challenges dc
             JOIN problems p ON p.id = dc.problem_id
             WHERE dc.challenge_date = $1::date
             LIMIT 1`,
            [todayIst]
        );
    }

    if (res.rows.length === 0) return null;
    const row = res.rows[0];
    return {
        id: row.id,
        challengeDate: row.challenge_date,
        resetsAt,
        bonusXp: Number(row.bonus_xp) || 50,
        problem: {
            id: row.problem_id,
            slug: row.slug,
            title: row.title,
            difficulty: row.difficulty,
            topic: row.topic,
            xpReward: Number(row.xp_reward) || 0
        }
    };
}

async function getTodayDailyChallenge(userId = null) {
    const challenge = await ensureTodayDailyChallenge();
    if (!challenge) return null;

    let solvedToday = false;
    let bonusClaimed = false;

    if (userId) {
        const statusRes = await pool.query(
            `SELECT
                EXISTS (
                    SELECT 1 FROM submissions
                    WHERE user_id = $1
                      AND problem_id = $2
                      AND contest_id IS NULL
                      AND status = 'Accepted'
                      AND ((submitted_at AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Kolkata')::date = $3::date
                ) AS solved_today,
                EXISTS (
                    SELECT 1 FROM xp_transactions
                    WHERE user_id = $1
                      AND source_type = 'Daily'
                      AND source_id = $4
                ) AS bonus_claimed`,
            [userId, challenge.problem.id, challenge.challengeDate, challenge.id]
        );
        solvedToday = Boolean(statusRes.rows[0]?.solved_today);
        bonusClaimed = Boolean(statusRes.rows[0]?.bonus_claimed);
    }

    return {
        ...challenge,
        solvedToday,
        bonusClaimed
    };
}

module.exports = {
    ensureTodayDailyChallenge,
    getTodayDailyChallenge
};
