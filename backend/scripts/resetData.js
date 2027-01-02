const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });
const pool = require("../config/db");

const TABLES_TO_CLEAR = [
    "battle_code_sessions",
    "battle_participants",
    "battle_submissions",
    "battle_rooms",
    "community_comments",
    "community_post_likes",
    "community_posts",
    "contest_participants",
    "contest_problems",
    "submissions",
    "contests",
    "daily_challenges",
    "friendships",
    "saved_problems",
    "user_achievements",
    "user_quests",
    "xp_transactions",
    "users"
];

function ensureLocalhost() {
    const host = process.env.DATABASE_URL
        ? new URL(process.env.DATABASE_URL).hostname
        : (process.env.DB_HOST || "");
    if (host !== "localhost" && host !== "127.0.0.1") {
        throw new Error(`Refusing to reset non-local database host "${host}".`);
    }
}

async function resetData() {
    ensureLocalhost();

    if (!process.argv.includes("--confirm")) {
        console.error("Safety stop: pass --confirm to execute database reset.");
        process.exit(1);
    }

    const client = await pool.connect();
    try {
        await client.query("BEGIN");

        // Truncate without CASCADE so PostgreSQL guarantees kept tables are never touched.
        await client.query(`TRUNCATE TABLE ${TABLES_TO_CLEAR.join(", ")} RESTART IDENTITY`);

        // Re-seed one live contest with 3 problems
        const contestRes = await client.query(
            `INSERT INTO contests (title, description, start_time, end_time, min_xp, min_level, status)
             VALUES (
                'CodeArena Live Sprint',
                'A live competitive programming sprint with 3 algorithmic problems.',
                (NOW() AT TIME ZONE 'UTC') - INTERVAL '10 minutes',
                (NOW() AT TIME ZONE 'UTC') + INTERVAL '2 hours',
                0,
                1,
                'Ongoing'
             )
             RETURNING id`
        );
        const contestId = contestRes.rows[0].id;

        const problemsRes = await client.query(
            `SELECT id, slug FROM problems
             WHERE slug IN ('two-sum', 'valid-parentheses', 'binary-search')
             ORDER BY id ASC`
        );

        const pointsMap = {
            "two-sum": 100,
            "valid-parentheses": 150,
            "binary-search": 200
        };

        const problemCodes = ["A", "B", "C"];
        let displayOrder = 1;
        for (const prob of problemsRes.rows) {
            await client.query(
                `INSERT INTO contest_problems (contest_id, problem_id, problem_code, points, display_order)
                 VALUES ($1, $2, $3, $4, $5)`,
                [
                    contestId,
                    prob.id,
                    problemCodes[displayOrder - 1] || `P${displayOrder}`,
                    pointsMap[prob.slug] || 100,
                    displayOrder
                ]
            );
            displayOrder += 1;
        }

        await client.query("COMMIT");
        console.log(`Reset complete: cleared ${TABLES_TO_CLEAR.length} tables and seeded 1 live contest (${problemsRes.rows.length} problems).`);
    } catch (error) {
        await client.query("ROLLBACK").catch(() => {});
        console.error("Reset failed (rolled back):", error.message);
        process.exitCode = 1;
    } finally {
        client.release();
        await pool.end();
    }
}

resetData();
