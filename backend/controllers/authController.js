const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const pool = require("../config/db");
const { signToken, publicUser } = require("../services/authService");
const { sendPasswordResetEmail } = require("../services/emailService");
const { getUserStats, getUserSubmissions } = require("../services/submissionService");
const { getRoomState } = require("../services/battleService");
const { flushAndSaveCoopDoc } = require("../services/coopService");
const {
    disconnectUserSockets,
    broadcastRoomState,
    broadcastHostEnded,
    emitInviteCancelled,
    cancelRoomEndTimer
} = require("../sockets/battleSocket");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_RE = /^[a-zA-Z0-9_]{3,20}$/;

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
            error: "Username must be 3 to 20 characters and use only letters, numbers and underscore."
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
            "SELECT email, username FROM users WHERE LOWER(email) = LOWER($1) OR LOWER(username) = LOWER($2) LIMIT 1",
            [cleanEmail, cleanUsername]
        );

        if (existing.rows.length > 0) {
            const row = existing.rows[0];
            if (String(row.email).toLowerCase() === cleanEmail) {
                return res.status(409).json({ error: "This email is already registered." });
            }
            return res.status(409).json({ error: "This username is already taken." });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const inserted = await pool.query(
            `INSERT INTO users (username, full_name, email, password)
             VALUES ($1, $2, $3, $4)
             RETURNING id, username, full_name, email, bio, avatar_url, preferred_language, role, xp, level, token_version, created_at`,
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
    const rawIdentifier =
        typeof req.body?.identifier === "string"
            ? req.body.identifier
            : req.body?.email;
    const { password } = req.body || {};

    if (typeof rawIdentifier !== "string" || typeof password !== "string" || !rawIdentifier.trim() || !password) {
        return res.status(400).json({ error: "Email or username and password are required." });
    }

    const cleanIdentifier = rawIdentifier.trim();
    const isEmailLookup = cleanIdentifier.includes("@");

    try {
        const result = await pool.query(
            isEmailLookup
                ? `SELECT id, username, full_name, email, password, bio, avatar_url, preferred_language, role, xp, level, token_version, created_at
                   FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1`
                : `SELECT id, username, full_name, email, password, bio, avatar_url, preferred_language, role, xp, level, token_version, created_at
                   FROM users WHERE LOWER(username) = LOWER($1) LIMIT 1`,
            [cleanIdentifier]
        );

        const row = result.rows[0];
        // Same message whether the account does not exist or the password is wrong.
        if (!row) {
            return res.status(401).json({ error: "Invalid email/username or password." });
        }

        const ok = await bcrypt.compare(password, row.password);
        if (!ok) {
            return res.status(401).json({ error: "Invalid email/username or password." });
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
            `SELECT id, username, full_name, email, bio, avatar_url, preferred_language, role, xp, level, created_at
             FROM users WHERE id = $1 LIMIT 1`,
            [req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "User not found." });
        }

        const [stats, recentSubmissions, contestRes] = await Promise.all([
            getUserStats(req.user.id),
            getUserSubmissions(req.user.id, 10),
            pool.query(
                `SELECT c.id, c.title, cp.score, cp.problems_solved, cp.penalty_time_seconds,
                        to_char(c.start_time AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS start_time_iso
                 FROM contest_participants cp
                 JOIN contests c ON c.id = cp.contest_id
                 WHERE cp.user_id = $1
                 ORDER BY c.start_time DESC
                 LIMIT 20`,
                [req.user.id]
            )
        ]);

        if (!stats) {
            return res.status(404).json({ error: "User not found." });
        }

        const user = publicUser(result.rows[0]);
        user.xp = stats.xp;
        user.level = stats.level;

        const contestHistory = contestRes.rows.map((row) => ({
            contestId: row.id,
            title: row.title,
            score: Number(row.score) || 0,
            problemsSolved: Number(row.problems_solved) || 0,
            penaltyTimeSeconds: Number(row.penalty_time_seconds) || 0,
            startTime: row.start_time_iso
        }));

        return res.status(200).json({ user, stats, recentSubmissions, contestHistory });
    } catch (error) {
        console.error("Me error:", error.message);
        return res.status(500).json({ error: "Could not load your profile. Please try again." });
    }
}

async function updateProfile(req, res) {
    const { username, fullName, bio } = req.body || {};

    const cleanFullName = typeof fullName === "string" ? fullName.trim() : "";
    const cleanBio = typeof bio === "string" ? bio.trim() : "";
    const cleanUsername = typeof username === "string" ? username.trim() : null;

    if (cleanUsername !== null && !USERNAME_RE.test(cleanUsername)) {
        return res.status(400).json({
            error: "Username must be 3 to 20 characters and use only letters, numbers and underscore."
        });
    }
    if (cleanFullName.length > 100) {
        return res.status(400).json({ error: "Full name must be 100 characters or fewer." });
    }
    if (cleanBio.length > 500) {
        return res.status(400).json({ error: "Bio must be 500 characters or fewer." });
    }

    try {
        if (cleanUsername !== null) {
            const dup = await pool.query(
                "SELECT id FROM users WHERE LOWER(username) = LOWER($1) AND id <> $2 LIMIT 1",
                [cleanUsername, req.user.id]
            );
            if (dup.rows.length > 0) {
                return res.status(409).json({ error: "This username is already taken." });
            }
        }

        const result = await pool.query(
            `UPDATE users
             SET username = COALESCE($1, username),
                 full_name = $2,
                 bio = $3,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $4
             RETURNING id, username, full_name, email, bio, avatar_url, preferred_language, role, xp, level, created_at`,
            [cleanUsername, cleanFullName || null, cleanBio || null, req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "User not found." });
        }

        return res.status(200).json({ user: publicUser(result.rows[0]) });
    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({ error: "This username is already taken." });
        }
        console.error("Update profile error:", error.message);
        return res.status(500).json({ error: "Could not update profile." });
    }
}

async function changePassword(req, res) {
    const { currentPassword, newPassword } = req.body || {};

    if (typeof currentPassword !== "string" || !currentPassword) {
        return res.status(400).json({ error: "Current password is required." });
    }
    if (typeof newPassword !== "string" || newPassword.length < 8) {
        return res.status(400).json({ error: "New password must be at least 8 characters." });
    }

    try {
        const result = await pool.query(
            "SELECT id, password FROM users WHERE id = $1 LIMIT 1",
            [req.user.id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: "User not found." });
        }

        const ok = await bcrypt.compare(currentPassword, result.rows[0].password);
        if (!ok) {
            return res.status(401).json({ error: "Current password is incorrect." });
        }

        const newHash = await bcrypt.hash(newPassword, 10);
        await pool.query(
            "UPDATE users SET password = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2",
            [newHash, req.user.id]
        );

        return res.status(200).json({ updated: true });
    } catch (error) {
        console.error("Change password error:", error.message);
        return res.status(500).json({ error: "Could not change password." });
    }
}

async function leaderboard(req, res) {
    try {
        const result = await pool.query(
            `SELECT id, username, full_name, xp, level
             FROM users
             ORDER BY xp DESC, id ASC
             LIMIT 10`
        );
        return res.status(200).json({
            leaderboard: result.rows.map((row, idx) => ({
                rank: idx + 1,
                id: row.id,
                username: row.username,
                fullName: row.full_name,
                xp: Number(row.xp) || 0,
                level: Number(row.level) || 1
            }))
        });
    } catch (error) {
        console.error("Leaderboard error:", error.message);
        return res.status(500).json({ error: "Could not load leaderboard." });
    }
}

async function uploadAvatar(req, res) {
    const { dataUrl } = req.body || {};

    if (dataUrl === null || dataUrl === "") {
        try {
            const cleared = await pool.query(
                `UPDATE users SET avatar_url = NULL, updated_at = CURRENT_TIMESTAMP
                 WHERE id = $1
                 RETURNING id, username, full_name, email, bio, avatar_url, preferred_language, role, xp, level, created_at`,
                [req.user.id]
            );
            if (cleared.rows.length === 0) return res.status(404).json({ error: "User not found." });
            return res.status(200).json({ user: publicUser(cleared.rows[0]) });
        } catch (error) {
            console.error("Clear avatar error:", error.message);
            return res.status(500).json({ error: "Could not remove avatar." });
        }
    }

    if (typeof dataUrl !== "string") {
        return res.status(400).json({ error: "Image data is required." });
    }

    const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl.trim());
    if (!match) {
        return res.status(400).json({ error: "Only JPG, PNG, or WebP images are allowed." });
    }

    const mime = match[1];
    const buffer = Buffer.from(match[2], "base64");
    const MAX_BYTES = 2 * 1024 * 1024;
    if (buffer.length === 0 || buffer.length > MAX_BYTES) {
        return res.status(400).json({ error: "Image must be 2 MB or smaller." });
    }

    // Validate magic bytes so spoofed extensions/MIME headers are rejected
    const isJpeg = mime === "image/jpeg" && buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    const isPng = mime === "image/png" && buffer.length >= 4 && buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
    const isWebp =
        mime === "image/webp" &&
        buffer.length >= 12 &&
        buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
        buffer.subarray(8, 12).toString("ascii") === "WEBP";

    if (!isJpeg && !isPng && !isWebp) {
        return res.status(400).json({ error: "Invalid image file content." });
    }

    try {
        const result = await pool.query(
            `UPDATE users
             SET avatar_url = $1, updated_at = CURRENT_TIMESTAMP
             WHERE id = $2
             RETURNING id, username, full_name, email, bio, avatar_url, preferred_language, role, xp, level, created_at`,
            [dataUrl.trim(), req.user.id]
        );
        if (result.rows.length === 0) return res.status(404).json({ error: "User not found." });
        return res.status(200).json({ user: publicUser(result.rows[0]) });
    } catch (error) {
        console.error("Upload avatar error:", error.message);
        return res.status(500).json({ error: "Could not save profile picture." });
    }
}

async function updateLanguage(req, res) {
    const lang = String((req.body && req.body.language) || "").trim().toLowerCase();
    if (!["javascript", "python", "cpp", "java"].includes(lang)) {
        return res.status(400).json({ error: "Unsupported language." });
    }
    try {
        const result = await pool.query(
            `UPDATE users
             SET preferred_language = $1, updated_at = CURRENT_TIMESTAMP
             WHERE id = $2
             RETURNING id, username, full_name, email, bio, avatar_url, preferred_language, role, xp, level, created_at`,
            [lang, req.user.id]
        );
        if (result.rows.length === 0) return res.status(404).json({ error: "User not found." });
        return res.status(200).json({ user: publicUser(result.rows[0]) });
    } catch (error) {
        console.error("Update language error:", error.message);
        return res.status(500).json({ error: "Could not save preferred language." });
    }
}

async function deleteAccount(req, res) {
    const { password, confirmation } = req.body || {};

    if (typeof password !== "string" || !password) {
        return res.status(400).json({ error: "Current password is required." });
    }
    if (String(confirmation || "").trim() !== "DELETE") {
        return res.status(400).json({ error: "Please type DELETE to confirm account deletion." });
    }

    const client = await pool.connect();
    const endedRooms = [];
    const transferredRooms = [];

    try {
        await client.query("BEGIN");

        const userRes = await client.query(
            "SELECT id, password, role FROM users WHERE id = $1 FOR UPDATE",
            [req.user.id]
        );
        if (userRes.rows.length === 0) {
            await client.query("ROLLBACK");
            return res.status(404).json({ error: "User not found." });
        }

        const user = userRes.rows[0];
        const ok = await bcrypt.compare(password, user.password);
        if (!ok) {
            await client.query("ROLLBACK");
            return res.status(401).json({ error: "Current password is incorrect." });
        }

        if (user.role === "admin") {
            const adminCountRes = await client.query(
                "SELECT COUNT(*)::int AS c FROM users WHERE role = 'admin'"
            );
            if ((adminCountRes.rows[0]?.c || 0) <= 1) {
                await client.query("ROLLBACK");
                return res.status(400).json({ error: "The last admin cannot delete their account." });
            }
        }

        // Handle any active battle/co-op rooms hosted by this user
        const hostedRes = await client.query(
            `SELECT id, room_code, battle_mode
             FROM battle_rooms
             WHERE host_id = $1
               AND status IN ('Waiting', 'Live')
               AND closed_by_host = FALSE
             FOR UPDATE`,
            [user.id]
        );

        for (const room of hostedRes.rows) {
            const nextHostRes = await client.query(
                `SELECT user_id FROM battle_participants
                 WHERE battle_id = $1 AND user_id <> $2 AND status IN ('Joined', 'Finished')
                 ORDER BY joined_at ASC
                 LIMIT 1`,
                [room.id, user.id]
            );

            if (nextHostRes.rows.length > 0) {
                await client.query(
                    "UPDATE battle_rooms SET host_id = $1 WHERE id = $2",
                    [nextHostRes.rows[0].user_id, room.id]
                );
                transferredRooms.push(room.room_code);
            } else {
                if (room.battle_mode === "Coop") {
                    await flushAndSaveCoopDoc(room.room_code);
                }
                const invRes = await client.query(
                    "SELECT user_id FROM battle_participants WHERE battle_id = $1 AND status = 'Invited'",
                    [room.id]
                );
                await client.query(
                    "DELETE FROM battle_participants WHERE battle_id = $1 AND status = 'Invited'",
                    [room.id]
                );
                await client.query(
                    `UPDATE battle_rooms
                     SET status = 'Ended',
                         closed_by_host = TRUE,
                         ended_at = COALESCE(ended_at, NOW() AT TIME ZONE 'UTC')
                     WHERE id = $1`,
                    [room.id]
                );
                endedRooms.push({
                    roomCode: room.room_code,
                    cancelledInviteeIds: invRes.rows.map((r) => r.user_id)
                });
            }
        }

        // Remove pending battle invites for this user before deleting user
        await client.query(
            "DELETE FROM battle_participants WHERE user_id = $1 AND status = 'Invited'",
            [user.id]
        );

        // Deleting from users cascades all personal data and sets NULL on shared battle/contest history
        await client.query("DELETE FROM users WHERE id = $1", [user.id]);

        await client.query("COMMIT");
    } catch (error) {
        await client.query("ROLLBACK").catch(() => {});
        console.error("Delete account error:", error.message);
        return res.status(500).json({ error: "Could not delete your account." });
    } finally {
        client.release();
    }

    // Immediately disconnect open sockets and notify affected active rooms
    await disconnectUserSockets(req.user.id);
    for (const item of endedRooms) {
        cancelRoomEndTimer(item.roomCode);
        for (const uid of item.cancelledInviteeIds) {
            emitInviteCancelled(uid, item.roomCode);
        }
        const finalState = await getRoomState(item.roomCode, null, { includeClosed: true }).catch(() => null);
        if (finalState) {
            broadcastHostEnded(item.roomCode, finalState);
            broadcastRoomState(item.roomCode, finalState);
        }
    }
    for (const code of transferredRooms) {
        const nextState = await getRoomState(code, null).catch(() => null);
        if (nextState) {
            broadcastRoomState(code, nextState);
        }
    }

    return res.status(200).json({ deleted: true });
}

const FORGOT_GENERIC_MSG = "If an account with that email exists, a password reset link has been sent.";

async function forgotPassword(req, res) {
    const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ error: "Please enter a valid email address." });
    }

    try {
        const userRes = await pool.query(
            "SELECT id, username, email FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1",
            [email]
        );

        if (userRes.rows.length === 0) {
            return res.status(200).json({ message: FORGOT_GENERIC_MSG });
        }

        const user = userRes.rows[0];
        const rawToken = crypto.randomBytes(32).toString("hex");
        const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");

        await pool.query(
            "DELETE FROM password_reset_tokens WHERE user_id = $1 AND used_at IS NULL",
            [user.id]
        );
        await pool.query(
            `INSERT INTO password_reset_tokens (user_id, token_hash, expires_at)
             VALUES ($1, $2, NOW() + INTERVAL '15 minutes')`,
            [user.id, tokenHash]
        );

        try {
            await sendPasswordResetEmail({ to: user.email, username: user.username, token: rawToken });
        } catch (mailErr) {
            console.error(
                "Password reset email error:",
                mailErr.code || "MAIL_ERR",
                mailErr.responseCode || "",
                mailErr.message
            );
        }

        return res.status(200).json({ message: FORGOT_GENERIC_MSG });
    } catch (error) {
        console.error("Forgot password error:", error.message);
        return res.status(500).json({ error: "Could not process password reset request." });
    }
}

async function resetPassword(req, res) {
    const token = typeof req.body?.token === "string" ? req.body.token.trim() : "";
    const newPassword = typeof req.body?.newPassword === "string" ? req.body.newPassword : "";

    if (!token || !/^[a-f0-9]{64}$/i.test(token)) {
        return res.status(400).json({ error: "This password reset link is invalid or has expired." });
    }
    if (newPassword.length < 8 || newPassword.length > 128) {
        return res.status(400).json({ error: "New password must be between 8 and 128 characters." });
    }

    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    const client = await pool.connect();
    try {
        await client.query("BEGIN");

        const tokRes = await client.query(
            `UPDATE password_reset_tokens
             SET used_at = CURRENT_TIMESTAMP
             WHERE token_hash = $1
               AND used_at IS NULL
               AND expires_at > NOW()
             RETURNING id, user_id`,
            [tokenHash]
        );

        if (tokRes.rows.length === 0) {
            await client.query("ROLLBACK");
            return res.status(400).json({ error: "This password reset link is invalid or has expired." });
        }

        const userId = tokRes.rows[0].user_id;
        const passwordHash = await bcrypt.hash(newPassword, 10);

        await client.query(
            `UPDATE users
             SET password = $1,
                 token_version = COALESCE(token_version, 0) + 1,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $2`,
            [passwordHash, userId]
        );

        await client.query("COMMIT");
        await disconnectUserSockets(userId);
        return res.status(200).json({ message: "Your password has been reset. You can now log in." });
    } catch (error) {
        await client.query("ROLLBACK").catch(() => {});
        console.error("Reset password error:", error.message);
        return res.status(500).json({ error: "Could not reset password." });
    } finally {
        client.release();
    }
}

module.exports = { register, login, me, updateProfile, uploadAvatar, updateLanguage, changePassword, deleteAccount, forgotPassword, resetPassword, leaderboard };
