const pool = require("../config/db");
const { verifyToken } = require("../services/authService");

// Reads "Authorization: Bearer <token>", verifies JWT, and confirms user still exists in DB.
async function requireAuth(req, res, next) {
    const header = req.headers.authorization || "";
    const [scheme, token] = header.split(" ");

    if (scheme !== "Bearer" || !token) {
        return res.status(401).json({ error: "You must be logged in." });
    }

    try {
        const payload = verifyToken(token);
        const userRes = await pool.query(
            "SELECT id, username, role, token_version FROM users WHERE id = $1 LIMIT 1",
            [payload.userId]
        );
        if (userRes.rows.length === 0) {
            return res.status(401).json({ error: "Your session is invalid or expired. Please log in again." });
        }
        const dbVersion = Number(userRes.rows[0].token_version) || 0;
        const tokVersion = Number(payload.tokenVersion) || 0;
        if (dbVersion !== tokVersion) {
            return res.status(401).json({ error: "Your session is invalid or expired. Please log in again." });
        }
        req.user = {
            id: userRes.rows[0].id,
            username: userRes.rows[0].username,
            role: userRes.rows[0].role || "user"
        };
        return next();
    } catch (error) {
        return res.status(401).json({ error: "Your session is invalid or expired. Please log in again." });
    }
}

// Attaches req.user if a valid Bearer token is present; otherwise leaves req.user = null.
function optionalAuth(req, res, next) {
    const header = req.headers.authorization || "";
    const [scheme, token] = header.split(" ");

    if (scheme !== "Bearer" || !token) {
        req.user = null;
        return next();
    }

    try {
        const payload = verifyToken(token);
        req.user = { id: payload.userId, username: payload.username };
    } catch {
        req.user = null;
    }
    return next();
}

// Always checks the database role so nobody can spoof admin in a JWT or request body.
async function requireAdmin(req, res, next) {
    if (!req.user || !req.user.id) {
        return res.status(401).json({ error: "You must be logged in." });
    }
    try {
        const result = await pool.query(
            "SELECT role FROM users WHERE id = $1 LIMIT 1",
            [req.user.id]
        );
        if (result.rows.length === 0) {
            return res.status(401).json({ error: "User not found." });
        }
        if (result.rows[0].role !== "admin") {
            return res.status(403).json({ error: "Admin access required." });
        }
        req.user.role = "admin";
        return next();
    } catch (error) {
        console.error("Admin check error:", error.message);
        return res.status(500).json({ error: "Could not verify admin access." });
    }
}

module.exports = { requireAuth, optionalAuth, requireAdmin };

