const pool = require("../config/db");
const { levelForXp } = require("../config/xpConfig");
const { runRawProgramOnTests } = require("./judgeService");

const CONTRIBUTION_XP = 100;
const MAX_PENDING_PER_USER = 3;

function slugifyTitle(title) {
    const base = String(title || "problem")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 80);
    return base || "community-problem";
}

function buildGenericStarterCode(language) {
    return {
        javascript: `const fs = require("fs");\nconst input = fs.readFileSync(0, "utf8").trim();\n// Write your solution here and print the result with console.log\n`,
        python: `import sys\ndata = sys.stdin.read().strip()\n# Write your solution here and print the result\n`,
        cpp: `#include <iostream>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    // Write your solution here\n    return 0;\n}\n`,
        java: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your solution here\n    }\n}\n`,
        submittedLanguage: language
    };
}

async function submitQuestion({
    userId,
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
}) {
    const userRes = await pool.query(
        "SELECT id, level FROM users WHERE id = $1 LIMIT 1",
        [userId]
    );
    if (userRes.rows.length === 0) {
        const err = new Error("User not found.");
        err.code = "NOT_FOUND";
        throw err;
    }
    if ((Number(userRes.rows[0].level) || 1) < 3) {
        const err = new Error("You must be at least Level 3 to submit a community question.");
        err.code = "LEVEL_TOO_LOW";
        throw err;
    }

    const pendingRes = await pool.query(
        "SELECT COUNT(*)::int AS c FROM question_submissions WHERE user_id = $1 AND status = 'Pending'",
        [userId]
    );
    if ((pendingRes.rows[0]?.c || 0) >= MAX_PENDING_PER_USER) {
        const err = new Error(`You can have at most ${MAX_PENDING_PER_USER} pending question submissions.`);
        err.code = "PENDING_LIMIT";
        throw err;
    }

    const allTests = [
        ...examples.map((e) => ({ input: e.input, output: e.output })),
        ...hiddenTests.map((h) => ({ input: h.input, output: h.output }))
    ];

    const judgeRes = await runRawProgramOnTests({
        code: referenceSolution,
        language: referenceLanguage,
        tests: allTests
    });

    const inserted = await pool.query(
        `INSERT INTO question_submissions (
            user_id, title, statement, difficulty, topic,
            input_format, output_format, constraints,
            examples, hidden_tests, reference_solution, reference_language,
            judge_passed, judge_summary, status
         )
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10::jsonb,$11,$12,$13,$14,'Pending')
         RETURNING id, title, difficulty, topic, judge_passed, judge_summary, status, created_at`,
        [
            userId,
            title,
            statement,
            difficulty,
            topic,
            inputFormat || "Standard input",
            outputFormat || "Standard output",
            constraints || "",
            JSON.stringify(examples),
            JSON.stringify(hiddenTests),
            referenceSolution,
            referenceLanguage,
            judgeRes.passedAll,
            judgeRes.summary
        ]
    );

    const row = inserted.rows[0];
    return {
        id: row.id,
        title: row.title,
        difficulty: row.difficulty,
        topic: row.topic,
        judgePassed: Boolean(row.judge_passed),
        judgeSummary: row.judge_summary,
        status: row.status,
        createdAt: row.created_at
    };
}

async function listMyQuestionSubmissions(userId) {
    const res = await pool.query(
        `SELECT qs.id, qs.title, qs.difficulty, qs.topic, qs.reference_language,
                qs.judge_passed, qs.judge_summary, qs.status, qs.rejection_reason,
                qs.approved_problem_id, qs.created_at, qs.reviewed_at,
                p.slug AS approved_slug
         FROM question_submissions qs
         LEFT JOIN problems p ON p.id = qs.approved_problem_id
         WHERE qs.user_id = $1
         ORDER BY qs.created_at DESC, qs.id DESC`,
        [userId]
    );

    return res.rows.map((r) => ({
        id: r.id,
        title: r.title,
        difficulty: r.difficulty,
        topic: r.topic,
        referenceLanguage: r.reference_language,
        judgePassed: Boolean(r.judge_passed),
        judgeSummary: r.judge_summary,
        status: r.status,
        rejectionReason: r.rejection_reason,
        approvedProblemId: r.approved_problem_id,
        approvedSlug: r.approved_slug,
        createdAt: r.created_at,
        reviewedAt: r.reviewed_at
    }));
}

async function adminListSubmissions(statusFilter) {
    const params = [];
    let where = "";
    if (statusFilter && ["Pending", "Approved", "Rejected"].includes(statusFilter)) {
        params.push(statusFilter);
        where = "WHERE qs.status = $1";
    }

    const res = await pool.query(
        `SELECT qs.*, u.username AS author_username
         FROM question_submissions qs
         JOIN users u ON u.id = qs.user_id
         ${where}
         ORDER BY
            CASE qs.status WHEN 'Pending' THEN 0 WHEN 'Approved' THEN 1 ELSE 2 END ASC,
            qs.created_at DESC`,
        params
    );

    return res.rows.map((r) => ({
        id: r.id,
        userId: r.user_id,
        authorUsername: r.author_username,
        title: r.title,
        statement: r.statement,
        difficulty: r.difficulty,
        topic: r.topic,
        inputFormat: r.input_format,
        outputFormat: r.output_format,
        constraints: r.constraints,
        examples: r.examples,
        hiddenTests: r.hidden_tests,
        referenceSolution: r.reference_solution,
        referenceLanguage: r.reference_language,
        judgePassed: Boolean(r.judge_passed),
        judgeSummary: r.judge_summary,
        status: r.status,
        rejectionReason: r.rejection_reason,
        approvedProblemId: r.approved_problem_id,
        createdAt: r.created_at,
        reviewedAt: r.reviewed_at
    }));
}

async function adminUpdateSubmission(id, updates) {
    const existing = await pool.query(
        "SELECT * FROM question_submissions WHERE id = $1 LIMIT 1",
        [id]
    );
    if (existing.rows.length === 0) {
        const err = new Error("Submission not found.");
        err.code = "NOT_FOUND";
        throw err;
    }
    const cur = existing.rows[0];

    const title = typeof updates.title === "string" && updates.title.trim() ? updates.title.trim().slice(0, 150) : cur.title;
    const statement = typeof updates.statement === "string" && updates.statement.trim() ? updates.statement.trim() : cur.statement;
    const difficulty = ["Easy", "Medium", "Hard"].includes(updates.difficulty) ? updates.difficulty : cur.difficulty;
    const topic = typeof updates.topic === "string" && updates.topic.trim() ? updates.topic.trim().slice(0, 100) : cur.topic;
    const constraints = typeof updates.constraints === "string" ? updates.constraints.trim() : cur.constraints;
    const examples = Array.isArray(updates.examples) && updates.examples.length > 0 ? updates.examples : cur.examples;
    const hiddenTests = Array.isArray(updates.hiddenTests) && updates.hiddenTests.length > 0 ? updates.hiddenTests : cur.hidden_tests;
    const referenceSolution = typeof updates.referenceSolution === "string" && updates.referenceSolution.trim()
        ? updates.referenceSolution
        : cur.reference_solution;
    const referenceLanguage = ["javascript", "python", "cpp", "java"].includes(updates.referenceLanguage)
        ? updates.referenceLanguage
        : cur.reference_language;

    await pool.query(
        `UPDATE question_submissions
         SET title = $1, statement = $2, difficulty = $3, topic = $4,
             constraints = $5, examples = $6::jsonb, hidden_tests = $7::jsonb,
             reference_solution = $8, reference_language = $9, updated_at = CURRENT_TIMESTAMP
         WHERE id = $10`,
        [
            title,
            statement,
            difficulty,
            topic,
            constraints,
            JSON.stringify(examples),
            JSON.stringify(hiddenTests),
            referenceSolution,
            referenceLanguage,
            id
        ]
    );

    return { updated: true };
}

async function adminApproveSubmission({ id, adminId }) {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");

        const subRes = await client.query(
            "SELECT * FROM question_submissions WHERE id = $1 FOR UPDATE",
            [id]
        );
        if (subRes.rows.length === 0) {
            const err = new Error("Submission not found.");
            err.code = "NOT_FOUND";
            throw err;
        }
        const sub = subRes.rows[0];
        if (sub.status === "Approved") {
            const err = new Error("Submission is already approved.");
            err.code = "ALREADY_APPROVED";
            throw err;
        }

        let slug = slugifyTitle(sub.title);
        const dup = await client.query("SELECT 1 FROM problems WHERE slug = $1 LIMIT 1", [slug]);
        if (dup.rows.length > 0) {
            slug = `${slug}-${sub.id}`;
        }

        const xpByDiff = sub.difficulty === "Hard" ? 40 : sub.difficulty === "Medium" ? 20 : 10;
        const starter = buildGenericStarterCode(sub.reference_language);

        const probRes = await client.query(
            `INSERT INTO problems (
                slug, title, description, difficulty, topic,
                input_format, output_format, constraints, xp_reward,
                starter_code, hints, is_hidden, is_approved
             )
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::jsonb,'[]'::jsonb,FALSE,TRUE)
             RETURNING id, slug`,
            [
                slug,
                sub.title,
                sub.statement,
                sub.difficulty,
                sub.topic,
                sub.input_format || "Standard input",
                sub.output_format || "Standard output",
                sub.constraints || "",
                xpByDiff,
                JSON.stringify(starter)
            ]
        );
        const problemId = probRes.rows[0].id;

        let orderIdx = 1;
        for (const ex of (Array.isArray(sub.examples) ? sub.examples : [])) {
            await client.query(
                `INSERT INTO test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
                 VALUES ($1, $2, $3, FALSE, $4, $5)`,
                [problemId, String(ex.input || ""), String(ex.output || ""), ex.explanation || null, orderIdx++]
            );
        }
        for (const ht of (Array.isArray(sub.hidden_tests) ? sub.hidden_tests : [])) {
            await client.query(
                `INSERT INTO test_cases (problem_id, input, expected_output, is_hidden, order_index)
                 VALUES ($1, $2, $3, TRUE, $4)`,
                [problemId, String(ht.input || ""), String(ht.output || ""), orderIdx++]
            );
        }

        await client.query(
            `UPDATE question_submissions
             SET status = 'Approved',
                 approved_problem_id = $1,
                 reviewed_by = $2,
                 reviewed_at = CURRENT_TIMESTAMP,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $3`,
            [problemId, adminId, sub.id]
        );

        let xpAwarded = 0;
        const tx = await client.query(
            `INSERT INTO xp_transactions (user_id, amount, source_type, source_id, description)
             VALUES ($1, $2, 'QuestionContribution', $3, $4)
             ON CONFLICT (user_id, source_type, source_id) WHERE source_id IS NOT NULL
             DO NOTHING
             RETURNING id`,
            [sub.user_id, CONTRIBUTION_XP, sub.id, `Approved community problem: ${sub.title}`]
        );
        if (tx.rows.length > 0) {
            xpAwarded = CONTRIBUTION_XP;
            const uRes = await client.query("SELECT xp FROM users WHERE id = $1 FOR UPDATE", [sub.user_id]);
            const newXp = (Number(uRes.rows[0]?.xp) || 0) + CONTRIBUTION_XP;
            await client.query(
                "UPDATE users SET xp = $1, level = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3",
                [newXp, levelForXp(newXp), sub.user_id]
            );
        }

        await client.query("COMMIT");
        return {
            approved: true,
            problemId,
            slug: probRes.rows[0].slug,
            xpAwarded
        };
    } catch (error) {
        await client.query("ROLLBACK").catch(() => {});
        throw error;
    } finally {
        client.release();
    }
}

async function adminRejectSubmission({ id, adminId, reason }) {
    const res = await pool.query(
        `UPDATE question_submissions
         SET status = 'Rejected',
             rejection_reason = $1,
             reviewed_by = $2,
             reviewed_at = CURRENT_TIMESTAMP,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $3
         RETURNING id, status`,
        [reason, adminId, id]
    );
    if (res.rows.length === 0) {
        const err = new Error("Submission not found.");
        err.code = "NOT_FOUND";
        throw err;
    }
    return { rejected: true };
}

async function adminListProblems() {
    const res = await pool.query(
        `SELECT id, slug, title, difficulty, topic, is_hidden, is_approved, created_at
         FROM problems
         ORDER BY id DESC`
    );
    return res.rows.map((r) => ({
        id: r.id,
        slug: r.slug,
        title: r.title,
        difficulty: r.difficulty,
        topic: r.topic,
        isHidden: Boolean(r.is_hidden),
        isApproved: Boolean(r.is_approved),
        createdAt: r.created_at
    }));
}

async function adminSetProblemHidden({ problemId, isHidden }) {
    const res = await pool.query(
        `UPDATE problems SET is_hidden = $1 WHERE id = $2 RETURNING id, slug, is_hidden`,
        [Boolean(isHidden), problemId]
    );
    if (res.rows.length === 0) {
        const err = new Error("Problem not found.");
        err.code = "NOT_FOUND";
        throw err;
    }
    return { id: res.rows[0].id, slug: res.rows[0].slug, isHidden: Boolean(res.rows[0].is_hidden) };
}

async function adminListReports() {
    const res = await pool.query(
        `SELECT cr.id, cr.target_type, cr.target_id, cr.reason, cr.status, cr.created_at,
                rep.username AS reporter_username,
                p.title AS post_title, p.content AS post_content, pu.username AS post_author,
                c.content AS comment_content, cu.username AS comment_author
         FROM community_reports cr
         JOIN users rep ON rep.id = cr.reporter_id
         LEFT JOIN community_posts p ON cr.target_type = 'post' AND p.id = cr.target_id
         LEFT JOIN users pu ON pu.id = p.user_id
         LEFT JOIN community_comments c ON cr.target_type = 'comment' AND c.id = cr.target_id
         LEFT JOIN users cu ON cu.id = c.user_id
         WHERE cr.status = 'Pending'
         ORDER BY cr.created_at DESC`
    );

    return res.rows.map((r) => ({
        id: r.id,
        targetType: r.target_type,
        targetId: r.target_id,
        reason: r.reason,
        status: r.status,
        reporterUsername: r.reporter_username,
        targetAuthor: r.target_type === "post" ? r.post_author : r.comment_author,
        targetPreview: r.target_type === "post"
            ? `${r.post_title ? `${r.post_title}: ` : ""}${r.post_content || "[deleted]"}`
            : (r.comment_content || "[deleted]"),
        createdAt: r.created_at
    }));
}

async function adminDeleteReportedContent({ reportId }) {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        const repRes = await client.query(
            "SELECT id, target_type, target_id FROM community_reports WHERE id = $1 LIMIT 1",
            [reportId]
        );
        if (repRes.rows.length === 0) {
            const err = new Error("Report not found.");
            err.code = "NOT_FOUND";
            throw err;
        }
        const rep = repRes.rows[0];
        if (rep.target_type === "post") {
            await client.query("DELETE FROM community_posts WHERE id = $1", [rep.target_id]);
        } else {
            await client.query("DELETE FROM community_comments WHERE id = $1", [rep.target_id]);
        }
        await client.query(
            `UPDATE community_reports
             SET status = 'Resolved'
             WHERE target_type = $1 AND target_id = $2`,
            [rep.target_type, rep.target_id]
        );
        await client.query("COMMIT");
        return { deleted: true };
    } catch (error) {
        await client.query("ROLLBACK").catch(() => {});
        throw error;
    } finally {
        client.release();
    }
}

module.exports = {
    submitQuestion,
    listMyQuestionSubmissions,
    adminListSubmissions,
    adminUpdateSubmission,
    adminApproveSubmission,
    adminRejectSubmission,
    adminListProblems,
    adminSetProblemHidden,
    adminListReports,
    adminDeleteReportedContent
};
