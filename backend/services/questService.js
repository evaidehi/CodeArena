const pool = require("../config/db");
const { levelForXp } = require("../config/xpConfig");
const { ensureTodayDailyChallenge } = require("./dailyService");

const EASY_DAILY_CODES = [
    "daily_easy_1",
    "daily_easy_arrays",
    "daily_easy_strings",
    "daily_easy_dp_tree",
    "daily_easy_clean"
];

const SOCIAL_DAILY_CODES = [
    "daily_battle_submit",
    "daily_coop_submit",
    "daily_community_post",
    "daily_community_comment",
    "daily_community_engage"
];

const DAILY_ALL_3_BONUS_XP = 25;

async function getPeriodKeys(overrideDailyKey = null) {
    if (overrideDailyKey && /^\d{4}-\d{2}-\d{2}$/.test(overrideDailyKey)) {
        const res = await pool.query(
            `SELECT $1::text AS daily_key,
                    to_char($1::date, 'IYYY-"W"IW') AS weekly_key,
                    to_char((($1::date + INTERVAL '1 day') AT TIME ZONE 'Asia/Kolkata') AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS resets_at_iso`,
            [overrideDailyKey]
        );
        return {
            dailyKey: res.rows[0].daily_key,
            weeklyKey: res.rows[0].weekly_key,
            milestoneKey: "lifetime",
            resetsAt: res.rows[0].resets_at_iso
        };
    }

    const res = await pool.query(
        `SELECT to_char((NOW() AT TIME ZONE 'Asia/Kolkata')::date, 'YYYY-MM-DD') AS daily_key,
                to_char((NOW() AT TIME ZONE 'Asia/Kolkata')::date, 'IYYY-"W"IW') AS weekly_key,
                to_char((((NOW() AT TIME ZONE 'Asia/Kolkata')::date + INTERVAL '1 day') AT TIME ZONE 'Asia/Kolkata') AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS resets_at_iso`
    );
    return {
        dailyKey: res.rows[0].daily_key,
        weeklyKey: res.rows[0].weekly_key,
        milestoneKey: "lifetime",
        resetsAt: res.rows[0].resets_at_iso
    };
}

function getSelectedDailyCodes(dailyKey) {
    const dayIndex = Math.abs(Math.floor(new Date(`${dailyKey}T00:00:00Z`).getTime() / 86400000));
    const easyCode = EASY_DAILY_CODES[dayIndex % EASY_DAILY_CODES.length];
    const socialCode = SOCIAL_DAILY_CODES[dayIndex % SOCIAL_DAILY_CODES.length];
    return [easyCode, "daily_challenge", socialCode];
}

function periodKeyForType(questType, keys) {
    if (questType === "Daily") return keys.dailyKey;
    if (questType === "Weekly") return keys.weeklyKey;
    return keys.milestoneKey;
}

async function computeUserMetrics(userId, dailyKey, weeklyKey, dailyChallengeProblemId) {
    const res = await pool.query(
        `SELECT
            (SELECT current_streak FROM users WHERE id = $1) AS current_streak,
            (SELECT longest_streak FROM users WHERE id = $1) AS longest_streak,
            (SELECT COUNT(DISTINCT s.problem_id)::int FROM submissions s
             JOIN problems p ON p.id = s.problem_id
             WHERE s.user_id = $1 AND s.contest_id IS NULL AND s.status = 'Accepted'
               AND p.difficulty = 'Easy'
               AND ((s.submitted_at AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Kolkata')::date = $2::date
               AND NOT EXISTS (
                   SELECT 1 FROM submissions prev
                   WHERE prev.user_id = $1 AND prev.problem_id = s.problem_id
                     AND prev.contest_id IS NULL AND prev.status = 'Accepted'
                     AND ((prev.submitted_at AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Kolkata')::date < $2::date
               )) AS daily_new_easy_solve,
            (SELECT COUNT(DISTINCT s.problem_id)::int FROM submissions s
             JOIN problems p ON p.id = s.problem_id
             WHERE s.user_id = $1 AND s.contest_id IS NULL AND s.status = 'Accepted'
               AND p.difficulty = 'Easy'
               AND p.topic IN ('Arrays', 'Searching', 'Binary Search')
               AND ((s.submitted_at AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Kolkata')::date = $2::date
               AND NOT EXISTS (
                   SELECT 1 FROM submissions prev
                   WHERE prev.user_id = $1 AND prev.problem_id = s.problem_id
                     AND prev.contest_id IS NULL AND prev.status = 'Accepted'
                     AND ((prev.submitted_at AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Kolkata')::date < $2::date
               )) AS daily_new_easy_arrays_search,
            (SELECT COUNT(DISTINCT s.problem_id)::int FROM submissions s
             JOIN problems p ON p.id = s.problem_id
             WHERE s.user_id = $1 AND s.contest_id IS NULL AND s.status = 'Accepted'
               AND p.difficulty = 'Easy'
               AND p.topic IN ('Strings', 'Stack & Queue')
               AND ((s.submitted_at AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Kolkata')::date = $2::date
               AND NOT EXISTS (
                   SELECT 1 FROM submissions prev
                   WHERE prev.user_id = $1 AND prev.problem_id = s.problem_id
                     AND prev.contest_id IS NULL AND prev.status = 'Accepted'
                     AND ((prev.submitted_at AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Kolkata')::date < $2::date
               )) AS daily_new_easy_strings_stack,
            (SELECT COUNT(DISTINCT s.problem_id)::int FROM submissions s
             JOIN problems p ON p.id = s.problem_id
             WHERE s.user_id = $1 AND s.contest_id IS NULL AND s.status = 'Accepted'
               AND p.difficulty = 'Easy'
               AND p.topic IN ('Dynamic Programming', 'Trees', 'Linked List')
               AND ((s.submitted_at AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Kolkata')::date = $2::date
               AND NOT EXISTS (
                   SELECT 1 FROM submissions prev
                   WHERE prev.user_id = $1 AND prev.problem_id = s.problem_id
                     AND prev.contest_id IS NULL AND prev.status = 'Accepted'
                     AND ((prev.submitted_at AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Kolkata')::date < $2::date
               )) AS daily_new_easy_dp_tree_list,
            (SELECT COUNT(DISTINCT s.problem_id)::int FROM submissions s
             JOIN problems p ON p.id = s.problem_id
             WHERE s.user_id = $1 AND s.contest_id IS NULL AND s.status = 'Accepted'
               AND p.difficulty = 'Easy'
               AND ((s.submitted_at AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Kolkata')::date = $2::date
               AND NOT EXISTS (
                   SELECT 1 FROM submissions prev
                   WHERE prev.user_id = $1 AND prev.problem_id = s.problem_id
                     AND prev.contest_id IS NULL
                     AND prev.id < s.id
               )) AS daily_new_easy_first_try,
            (SELECT CASE WHEN $4::int IS NOT NULL AND EXISTS (
                SELECT 1 FROM submissions
                WHERE user_id = $1 AND contest_id IS NULL AND problem_id = $4 AND status = 'Accepted'
                  AND ((submitted_at AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Kolkata')::date = $2::date
            ) THEN 1 ELSE 0 END) AS daily_challenge_solved,
            (SELECT COUNT(*)::int FROM battle_submissions bs
             WHERE bs.user_id = $1
               AND ((bs.submitted_at AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Kolkata')::date = $2::date) AS daily_battle_submissions,
            (SELECT COUNT(*)::int FROM battle_submissions bs
             JOIN battle_rooms br ON br.id = bs.battle_id
             WHERE bs.user_id = $1 AND br.battle_mode = 'Coop'
               AND ((bs.submitted_at AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Kolkata')::date = $2::date) AS daily_coop_submissions,
            (SELECT COUNT(*)::int FROM community_posts cp
             WHERE cp.user_id = $1
               AND ((cp.created_at AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Kolkata')::date = $2::date) AS daily_community_posts,
            (SELECT COUNT(*)::int FROM community_comments cc
             WHERE cc.user_id = $1
               AND ((cc.created_at AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Kolkata')::date = $2::date) AS daily_community_comments,
            (SELECT (
                (SELECT COUNT(*)::int FROM community_comments cc WHERE cc.user_id = $1 AND ((cc.created_at AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Kolkata')::date = $2::date)
                +
                (SELECT COUNT(*)::int FROM community_post_likes cl WHERE cl.user_id = $1 AND ((cl.created_at AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Kolkata')::date = $2::date)
            )) AS daily_community_likes_or_comments,
            (SELECT COUNT(DISTINCT problem_id)::int FROM submissions
             WHERE user_id = $1 AND contest_id IS NULL AND status = 'Accepted'
               AND to_char(((submitted_at AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Kolkata')::date, 'IYYY-"W"IW') = $3) AS weekly_accepted_practice,
            (SELECT COUNT(*)::int FROM battle_submissions
             WHERE user_id = $1
               AND to_char(((submitted_at AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Kolkata')::date, 'IYYY-"W"IW') = $3) AS weekly_battle_submissions,
            (SELECT COUNT(DISTINCT problem_id)::int FROM submissions
             WHERE user_id = $1 AND contest_id IS NULL AND status = 'Accepted') AS total_solved,
            (SELECT COUNT(*)::int FROM battle_submissions WHERE user_id = $1) AS battle_submissions,
            (SELECT COUNT(*)::int FROM submissions WHERE user_id = $1 AND contest_id IS NOT NULL) AS contest_submissions,
            (SELECT COUNT(*)::int FROM user_quests WHERE user_id = $1 AND status = 'Claimed') AS quests_claimed`,
        [userId, dailyKey, weeklyKey, dailyChallengeProblemId || null]
    );

    const row = res.rows[0] || {};
    return {
        current_streak: Number(row.current_streak) || 0,
        longest_streak: Number(row.longest_streak) || 0,
        daily_new_easy_solve: Number(row.daily_new_easy_solve) || 0,
        daily_new_easy_arrays_search: Number(row.daily_new_easy_arrays_search) || 0,
        daily_new_easy_strings_stack: Number(row.daily_new_easy_strings_stack) || 0,
        daily_new_easy_dp_tree_list: Number(row.daily_new_easy_dp_tree_list) || 0,
        daily_new_easy_first_try: Number(row.daily_new_easy_first_try) || 0,
        daily_challenge_solved: Number(row.daily_challenge_solved) || 0,
        daily_battle_submissions: Number(row.daily_battle_submissions) || 0,
        daily_coop_submissions: Number(row.daily_coop_submissions) || 0,
        daily_community_posts: Number(row.daily_community_posts) || 0,
        daily_community_comments: Number(row.daily_community_comments) || 0,
        daily_community_likes_or_comments: Number(row.daily_community_likes_or_comments) || 0,
        weekly_accepted_practice: Number(row.weekly_accepted_practice) || 0,
        weekly_battle_submissions: Number(row.weekly_battle_submissions) || 0,
        total_solved: Number(row.total_solved) || 0,
        battle_submissions: Number(row.battle_submissions) || 0,
        contest_submissions: Number(row.contest_submissions) || 0,
        quests_claimed: Number(row.quests_claimed) || 0
    };
}

function metricForAchievement(code, metrics) {
    if (code === "ach_first_solve" || code === "ach_solver_5") return metrics.total_solved;
    if (code === "ach_streak_3" || code === "ach_streak_7") return Math.max(metrics.current_streak, metrics.longest_streak);
    if (code === "ach_battle_1") return metrics.battle_submissions;
    if (code === "ach_contest_1") return metrics.contest_submissions;
    return 0;
}

// Recomputes quest & achievement progress from real DB activity and auto-unlocks achievements (XP given once).
async function syncUserQuestsAndAchievements(userId, overrideDailyKey = null) {
    if (!userId) return;

    const userExists = await pool.query("SELECT 1 FROM users WHERE id = $1 LIMIT 1", [userId]);
    if (userExists.rows.length === 0) return;

    const [keys, dailyChallenge] = await Promise.all([
        getPeriodKeys(overrideDailyKey),
        ensureTodayDailyChallenge()
    ]);

    const selectedDailyCodes = new Set(getSelectedDailyCodes(keys.dailyKey));

    const metrics = await computeUserMetrics(
        userId,
        keys.dailyKey,
        keys.weeklyKey,
        dailyChallenge?.problem?.id || null
    );

    const questsRes = await pool.query(
        "SELECT id, code, quest_type, metric_type, target_count FROM quests WHERE is_active = TRUE"
    );

    for (const q of questsRes.rows) {
        if (q.quest_type === "Daily" && !selectedDailyCodes.has(q.code)) {
            continue;
        }
        const pKey = periodKeyForType(q.quest_type, keys);
        const rawVal = Number(metrics[q.metric_type]) || 0;
        const clamped = Math.min(q.target_count, Math.max(0, rawVal));
        const nextStatus = clamped >= q.target_count ? "Completed" : "In Progress";

        await pool.query(
            `INSERT INTO user_quests (user_id, quest_id, period_key, current_progress, status)
             VALUES ($1, $2, $3, $4, $5)
             ON CONFLICT (user_id, quest_id, period_key)
             DO UPDATE SET
                current_progress = EXCLUDED.current_progress,
                status = CASE
                    WHEN user_quests.status = 'Claimed' THEN 'Claimed'
                    ELSE EXCLUDED.status
                END,
                updated_at = CURRENT_TIMESTAMP`,
            [userId, q.id, pKey, clamped, nextStatus]
        );
    }

    const achRes = await pool.query(
        "SELECT id, code, title, target_value, xp_reward FROM achievements"
    );

    for (const ach of achRes.rows) {
        const progress = Math.min(ach.target_value, Math.max(0, metricForAchievement(ach.code, metrics)));
        const unlocked = progress >= ach.target_value;

        await pool.query(
            `INSERT INTO user_achievements (user_id, achievement_id, current_progress, unlocked_at)
             VALUES ($1, $2, $3, $4)
             ON CONFLICT (user_id, achievement_id)
             DO UPDATE SET
                current_progress = GREATEST(user_achievements.current_progress, EXCLUDED.current_progress),
                unlocked_at = COALESCE(user_achievements.unlocked_at, EXCLUDED.unlocked_at)`,
            [userId, ach.id, progress, unlocked ? new Date() : null]
        );

        if (unlocked && ach.xp_reward > 0) {
            const client = await pool.connect();
            try {
                await client.query("BEGIN");
                const tx = await client.query(
                    `INSERT INTO xp_transactions (user_id, amount, source_type, source_id, description)
                     VALUES ($1, $2, 'Achievement', $3, $4)
                     ON CONFLICT (user_id, source_type, source_id) WHERE source_id IS NOT NULL
                     DO NOTHING
                     RETURNING id`,
                    [userId, ach.xp_reward, ach.id, `Achievement unlocked: ${ach.title}`]
                );
                if (tx.rows.length > 0) {
                    const uRes = await client.query("SELECT xp FROM users WHERE id = $1 FOR UPDATE", [userId]);
                    const newXp = (Number(uRes.rows[0]?.xp) || 0) + ach.xp_reward;
                    await client.query(
                        "UPDATE users SET xp = $1, level = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3",
                        [newXp, levelForXp(newXp), userId]
                    );
                }
                await client.query("COMMIT");
            } catch (err) {
                await client.query("ROLLBACK").catch(() => {});
                console.error("Achievement XP error:", err.message);
            } finally {
                client.release();
            }
        }
    }
}

async function listQuestsForUser(userId = null, overrideDailyKey = null) {
    const keys = await getPeriodKeys(overrideDailyKey);
    const selectedCodes = getSelectedDailyCodes(keys.dailyKey);

    if (userId) {
        await syncUserQuestsAndAchievements(userId, overrideDailyKey);
    }

    const res = await pool.query(
        `SELECT q.id, q.code, q.title, q.description, q.quest_type, q.target_count, q.xp_reward, q.reward_label,
                COALESCE(uq.current_progress, 0) AS current_progress,
                COALESCE(uq.status, 'In Progress') AS status,
                uq.claimed_at
         FROM quests q
         LEFT JOIN user_quests uq
           ON uq.quest_id = q.id
          AND uq.user_id = $1
          AND uq.period_key = CASE q.quest_type
                WHEN 'Daily' THEN $2
                WHEN 'Weekly' THEN $3
                ELSE 'lifetime'
              END
         WHERE q.is_active = TRUE
           AND (q.quest_type <> 'Daily' OR q.code = ANY($4::text[]))
         ORDER BY
            CASE q.quest_type WHEN 'Daily' THEN 0 WHEN 'Weekly' THEN 1 ELSE 2 END ASC,
            q.id ASC`,
        [userId || null, keys.dailyKey, keys.weeklyKey, selectedCodes]
    );

    const mapped = res.rows.map((row) => ({
        id: row.id,
        code: row.code,
        title: row.title,
        description: row.description,
        questType: row.quest_type,
        current: Number(row.current_progress) || 0,
        target: Number(row.target_count) || 1,
        xpReward: Number(row.xp_reward) || 0,
        rewardLabel: row.reward_label || `+${row.xp_reward} XP`,
        status: row.status,
        claimedAt: row.claimed_at
    }));

    const daily = selectedCodes
        .map((code) => mapped.find((q) => q.code === code))
        .filter(Boolean);

    const all3Done = daily.length === 3 && daily.every((q) => q.status === "Completed" || q.status === "Claimed");
    let bonusClaimed = false;

    if (userId) {
        const dc = await ensureTodayDailyChallenge();
        if (dc) {
            const bRes = await pool.query(
                `SELECT 1 FROM xp_transactions
                 WHERE user_id = $1 AND source_type = 'Daily' AND source_id = $2
                 LIMIT 1`,
                [userId, dc.id]
            );
            bonusClaimed = bRes.rows.length > 0;
        }
    }

    return {
        daily,
        weekly: mapped.filter((q) => q.questType === "Weekly"),
        milestones: mapped.filter((q) => q.questType === "Milestone"),
        dailyBonus: {
            xp: DAILY_ALL_3_BONUS_XP,
            eligible: all3Done && !bonusClaimed,
            claimed: bonusClaimed
        },
        resetsAt: keys.resetsAt,
        periodKeys: keys
    };
}

async function claimQuestReward({ userId, questId }) {
    await syncUserQuestsAndAchievements(userId);
    const keys = await getPeriodKeys();

    const qRes = await pool.query(
        "SELECT id, code, title, quest_type, xp_reward FROM quests WHERE id = $1 AND is_active = TRUE LIMIT 1",
        [questId]
    );
    if (qRes.rows.length === 0) {
        const err = new Error("Quest not found.");
        err.code = "NOT_FOUND";
        throw err;
    }
    const quest = qRes.rows[0];
    if (quest.quest_type === "Daily" && !getSelectedDailyCodes(keys.dailyKey).includes(quest.code)) {
        const err = new Error("This daily quest is not active today.");
        err.code = "NOT_FOUND";
        throw err;
    }

    const periodKey = periodKeyForType(quest.quest_type, keys);
    const sourceType = quest.quest_type === "Milestone" ? "Milestone" : "Quest";

    const client = await pool.connect();
    try {
        await client.query("BEGIN");

        const uqRes = await client.query(
            `SELECT id, status FROM user_quests
             WHERE user_id = $1 AND quest_id = $2 AND period_key = $3
             FOR UPDATE`,
            [userId, quest.id, periodKey]
        );
        if (uqRes.rows.length === 0) {
            const err = new Error("Complete this quest before claiming its reward.");
            err.code = "NOT_COMPLETED";
            throw err;
        }
        const uq = uqRes.rows[0];

        if (uq.status === "Claimed") {
            const err = new Error("Reward already claimed.");
            err.code = "ALREADY_CLAIMED";
            throw err;
        }
        if (uq.status !== "Completed") {
            const err = new Error("Complete this quest before claiming its reward.");
            err.code = "NOT_COMPLETED";
            throw err;
        }

        let xpAwarded = 0;
        if (quest.xp_reward > 0) {
            const tx = await client.query(
                `INSERT INTO xp_transactions (user_id, amount, source_type, source_id, description)
                 VALUES ($1, $2, $3, $4, $5)
                 ON CONFLICT (user_id, source_type, source_id) WHERE source_id IS NOT NULL
                 DO NOTHING
                 RETURNING id`,
                [userId, quest.xp_reward, sourceType, uq.id, `Claimed ${quest.quest_type} quest: ${quest.title}`]
            );
            if (tx.rows.length === 0) {
                const err = new Error("Reward already claimed.");
                err.code = "ALREADY_CLAIMED";
                throw err;
            }
            xpAwarded = Number(quest.xp_reward) || 0;
        }

        await client.query(
            `UPDATE user_quests
             SET status = 'Claimed', claimed_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
             WHERE id = $1`,
            [uq.id]
        );

        const uRes = await client.query("SELECT xp, level FROM users WHERE id = $1 FOR UPDATE", [userId]);
        const newXp = (Number(uRes.rows[0]?.xp) || 0) + xpAwarded;
        const newLevel = levelForXp(newXp);
        await client.query(
            "UPDATE users SET xp = $1, level = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3",
            [newXp, newLevel, userId]
        );

        await client.query("COMMIT");

        await syncUserQuestsAndAchievements(userId);

        return {
            claimed: true,
            xpAwarded,
            xp: newXp,
            level: newLevel
        };
    } catch (error) {
        await client.query("ROLLBACK").catch(() => {});
        throw error;
    } finally {
        client.release();
    }
}

async function claimDailyAllBonus({ userId }) {
    await syncUserQuestsAndAchievements(userId);
    const keys = await getPeriodKeys();
    const selectedCodes = getSelectedDailyCodes(keys.dailyKey);
    const dailyChallenge = await ensureTodayDailyChallenge();

    if (!dailyChallenge) {
        const err = new Error("Daily challenge is not ready.");
        err.code = "NOT_FOUND";
        throw err;
    }

    const client = await pool.connect();
    try {
        await client.query("BEGIN");

        const doneRes = await client.query(
            `SELECT COUNT(*)::int AS c
             FROM user_quests uq
             JOIN quests q ON q.id = uq.quest_id
             WHERE uq.user_id = $1
               AND uq.period_key = $2
               AND q.code = ANY($3::text[])
               AND uq.status IN ('Completed', 'Claimed')`,
            [userId, keys.dailyKey, selectedCodes]
        );

        if ((doneRes.rows[0]?.c || 0) < 3) {
            const err = new Error("Finish all 3 daily quests before claiming the bonus.");
            err.code = "NOT_COMPLETED";
            throw err;
        }

        const tx = await client.query(
            `INSERT INTO xp_transactions (user_id, amount, source_type, source_id, description)
             VALUES ($1, $2, 'Daily', $3, $4)
             ON CONFLICT (user_id, source_type, source_id) WHERE source_id IS NOT NULL
             DO NOTHING
             RETURNING id`,
            [userId, DAILY_ALL_3_BONUS_XP, dailyChallenge.id, `Completed all 3 daily quests (${keys.dailyKey})`]
        );

        if (tx.rows.length === 0) {
            const err = new Error("Daily all-3 bonus already claimed.");
            err.code = "ALREADY_CLAIMED";
            throw err;
        }

        const uRes = await client.query("SELECT xp FROM users WHERE id = $1 FOR UPDATE", [userId]);
        const newXp = (Number(uRes.rows[0]?.xp) || 0) + DAILY_ALL_3_BONUS_XP;
        const newLevel = levelForXp(newXp);
        await client.query(
            "UPDATE users SET xp = $1, level = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3",
            [newXp, newLevel, userId]
        );

        await client.query("COMMIT");
        return {
            claimed: true,
            xpAwarded: DAILY_ALL_3_BONUS_XP,
            xp: newXp,
            level: newLevel
        };
    } catch (error) {
        await client.query("ROLLBACK").catch(() => {});
        throw error;
    } finally {
        client.release();
    }
}

async function listAchievementsForUser(userId) {
    await syncUserQuestsAndAchievements(userId);

    const res = await pool.query(
        `SELECT a.id, a.code, a.title, a.description, a.category, a.target_value, a.xp_reward,
                COALESCE(ua.current_progress, 0) AS current_progress,
                ua.unlocked_at
         FROM achievements a
         LEFT JOIN user_achievements ua
           ON ua.achievement_id = a.id AND ua.user_id = $1
         ORDER BY (ua.unlocked_at IS NOT NULL) DESC, a.id ASC`,
        [userId]
    );

    return res.rows.map((row) => ({
        id: row.id,
        code: row.code,
        title: row.title,
        description: row.description,
        category: row.category,
        current: Number(row.current_progress) || 0,
        target: Number(row.target_value) || 1,
        xpReward: Number(row.xp_reward) || 0,
        unlocked: Boolean(row.unlocked_at),
        unlockedAt: row.unlocked_at
    }));
}

module.exports = {
    getSelectedDailyCodes,
    syncUserQuestsAndAchievements,
    listQuestsForUser,
    claimQuestReward,
    claimDailyAllBonus,
    listAchievementsForUser
};
