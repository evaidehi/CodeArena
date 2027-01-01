const bcrypt = require("bcryptjs");
const pool = require("../config/db");
const { signToken, publicUser } = require("../services/authService");
const { getUserStats } = require("../services/submissionService");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_RE = /^[a-zA-Z0-9_]{3,30}$/;

async function register(req, res) {
    const { username, fullName, email, password } = req.body || {};

    if (typeof username !== "string" || typeof email !== "string" || typeof password !== "string") {
        return res.status(400).json({ error: "Username, email and password are required." });
    }

    const cleanUsername = username.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanFullName = typeof fullName === "string" ? fullName.trim() : null;

    if (!USERNAME_RE.test(cleanUsername)) {
        return res.status(400).json({
            error: "Username must be 3 to 30 characters and use only letters, numbers and underscore."
        });
    }
    if (!EMAIL_RE.test(cleanEmail)) {
        return res.status(400).json({ error: "Please enter a valid email address." });
    }
    if (password.length < 8) {
        return res.status(400).json({ error: "Password must be at least 8 characters." });
    }
    if (cleanFullName && cleanFullName.length > 100) {
        return res.status(400).json({ error: "Full name is too long." });
    }

    try {
        const existing = await pool.query(
            "SELECT email, username FROM users WHERE email = $1 OR username = $2 LIMIT 1",
            [cleanEmail, cleanUsername]
        );

        if (existing.rows.length > 0) {
            const row = existing.rows[0];
            if (row.email === cleanEmail) {
                return res.status(409).json({ error: "This email is already registered." });
            }
            return res.status(409).json({ error: "This username is already taken." });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const inserted = await pool.query(
            `INSERT INTO users (username, full_name, email, password)
             VALUES ($1, $2, $3, $4)
             RETURNING id, username, full_name, email, avatar_url, xp, level, rating, created_at`,
            [cleanUsername, cleanFullName || null, cleanEmail, passwordHash]
        );

        const user = publicUser(inserted.rows[0]);
        const token = signToken(inserted.rows[0]);

        return res.status(201).json({ user, token });
    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({ error: "Email or username already exists." });
        }
        console.error("Register error:", error.message);
        return res.status(500).json({ error: "Could not create the account. Please try again." });
    }
}

async function login(req, res) {
    const { email, password } = req.body || {};

    if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
        return res.status(400).json({ error: "Email and password are required." });
    }

    const cleanEmail = email.trim().toLowerCase();

    try {
        const result = await pool.query(
            `SELECT id, username, full_name, email, password, avatar_url, xp, level, rating, created_at
             FROM users WHERE email = $1 LIMIT 1`,
            [cleanEmail]
        );

        const row = result.rows[0];
        // Same message for wrong email and wrong password, so we do not reveal which emails exist.
        if (!row) {
            return res.status(401).json({ error: "Invalid email or password." });
        }

        const ok = await bcrypt.compare(password, row.password);
        if (!ok) {
            return res.status(401).json({ error: "Invalid email or password." });
        }

        const user = publicUser(row);
        const token = signToken(row);

        return res.status(200).json({ user, token });
    } catch (error) {
        console.error("Login error:", error.message);
        return res.status(500).json({ error: "Could not log in. Please try again." });
    }
}

// Returns the fresh profile of the logged-in user. requireAuth runs before this.
async function me(req, res) {
    try {
        const result = await pool.query(
            `SELECT id, username, full_name, email, avatar_url, xp, level, rating, created_at
             FROM users WHERE id = $1 LIMIT 1`,
            [req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "User not found." });
        }

        const stats = await getUserStats(req.user.id);
        if (!stats) {
            return res.status(404).json({ error: "User not found." });
        }

        const user = publicUser(result.rows[0]);
        user.xp = stats.xp;
        user.level = stats.level;

        return res.status(200).json({ user, stats });
    } catch (error) {
        console.error("Me error:", error.message);
        return res.status(500).json({ error: "Could not load your profile. Please try again." });
    }
}

module.exports = { register, login, me };
