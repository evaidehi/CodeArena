const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });
const pool = require("../config/db");

async function main() {
    const identifier = String(process.argv[2] || "").trim();
    if (!identifier) {
        console.error("Usage: node backend/scripts/makeAdmin.js <email-or-username>");
        process.exit(1);
    }

    const res = await pool.query(
        `UPDATE users
         SET role = 'admin', updated_at = CURRENT_TIMESTAMP
         WHERE LOWER(email) = LOWER($1) OR LOWER(username) = LOWER($1)
         RETURNING id, username, email, role`,
        [identifier]
    );

    if (res.rows.length === 0) {
        console.error(`No user found matching "${identifier}".`);
        process.exit(1);
    }

    console.log("Promoted user to admin:", res.rows[0]);
    await pool.end();
}

main().catch((err) => {
    console.error("makeAdmin failed:", err.message);
    process.exit(1);
});
