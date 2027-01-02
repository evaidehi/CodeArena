const pool = require("../config/db");

// Lists approved, visible problems from the database. All filters are optional.
async function listProblems({ difficulty, topic, q } = {}) {
    const conditions = ["is_hidden = FALSE", "is_approved = TRUE"];
    const values = [];

    if (difficulty) {
        values.push(difficulty);
        conditions.push(`difficulty = $${values.length}`);
    }
    if (topic) {
        values.push(topic);
        conditions.push(`topic = $${values.length}`);
    }
    if (q) {
        values.push(`%${q}%`);
        const i = values.length;
        conditions.push(`(title ILIKE $${i} OR description ILIKE $${i} OR topic ILIKE $${i})`);
    }

    const where = `WHERE ${conditions.join(" AND ")}`;

    const result = await pool.query(
        `SELECT id, slug, title, description, difficulty, topic, xp_reward
         FROM problems
         ${where}
         ORDER BY id ASC`,
        values
    );

    return result.rows.map((row) => ({
        id: row.id,
        slug: row.slug,
        title: row.title,
        description: row.description,
        difficulty: row.difficulty,
        topic: row.topic,
        xpReward: row.xp_reward
    }));
}

// Returns one approved, visible problem with its visible examples, or null.
async function getProblemBySlug(slug) {
    const result = await pool.query(
        `SELECT id, slug, title, description, difficulty, topic,
                input_format, output_format, constraints, xp_reward,
                starter_code, hints
         FROM problems
         WHERE slug = $1 AND is_hidden = FALSE AND is_approved = TRUE
         LIMIT 1`,
        [slug]
    );

    if (result.rows.length === 0) {
        return null;
    }

    const row = result.rows[0];

    // Only visible test cases go to the browser. Hidden tests stay on the server.
    const examples = await pool.query(
        `SELECT id, input, expected_output, explanation
         FROM test_cases
         WHERE problem_id = $1 AND is_hidden = FALSE
         ORDER BY order_index ASC, id ASC`,
        [row.id]
    );

    // Acceptance rate is real: accepted practice submissions divided by all practice submissions.
    const stats = await pool.query(
        `SELECT COUNT(*)::int AS total,
                COUNT(*) FILTER (WHERE status = 'Accepted')::int AS accepted
         FROM submissions
         WHERE problem_id = $1 AND contest_id IS NULL`,
        [row.id]
    );

    const totalSubmissions = stats.rows[0].total;
    const acceptedSubmissions = stats.rows[0].accepted;
    const acceptanceRate = totalSubmissions > 0
        ? Math.round((acceptedSubmissions / totalSubmissions) * 1000) / 10
        : null;

    return {
        id: row.id,
        slug: row.slug,
        title: row.title,
        description: row.description,
        difficulty: row.difficulty,
        topic: row.topic,
        inputFormat: row.input_format,
        outputFormat: row.output_format,
        constraints: row.constraints,
        xpReward: row.xp_reward,
        totalSubmissions,
        acceptedSubmissions,
        acceptanceRate,
        starterCode: row.starter_code,
        hints: row.hints,
        examples: examples.rows.map((item) => ({
            id: item.id,
            input: item.input,
            output: item.expected_output,
            explanation: item.explanation
        }))
    };
}

async function listSavedProblems(userId) {
    const result = await pool.query(
        `SELECT p.id, p.slug, p.title, p.description, p.difficulty, p.topic, p.xp_reward,
                sp.created_at AS saved_at
         FROM saved_problems sp
         JOIN problems p ON p.id = sp.problem_id
         WHERE sp.user_id = $1
         ORDER BY sp.created_at DESC`,
        [userId]
    );

    return result.rows.map((row) => ({
        id: row.id,
        slug: row.slug,
        title: row.title,
        description: row.description,
        difficulty: row.difficulty,
        topic: row.topic,
        xpReward: row.xp_reward,
        savedAt: row.saved_at
    }));
}

async function saveProblem(userId, slug) {
    const found = await pool.query(
        "SELECT id FROM problems WHERE slug = $1 LIMIT 1",
        [slug]
    );
    if (found.rows.length === 0) return null;

    const problemId = found.rows[0].id;
    await pool.query(
        `INSERT INTO saved_problems (user_id, problem_id)
         VALUES ($1, $2)
         ON CONFLICT (user_id, problem_id) DO NOTHING`,
        [userId, problemId]
    );

    return { saved: true, problemId, slug };
}

async function unsaveProblem(userId, slug) {
    const found = await pool.query(
        "SELECT id FROM problems WHERE slug = $1 LIMIT 1",
        [slug]
    );
    if (found.rows.length === 0) return null;

    const problemId = found.rows[0].id;
    await pool.query(
        "DELETE FROM saved_problems WHERE user_id = $1 AND problem_id = $2",
        [userId, problemId]
    );

    return { saved: false, problemId, slug };
}

module.exports = {
    listProblems,
    getProblemBySlug,
    listSavedProblems,
    saveProblem,
    unsaveProblem
};
