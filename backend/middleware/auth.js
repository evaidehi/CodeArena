const { verifyToken } = require("../services/authService");

// Reads "Authorization: Bearer <token>" and puts the logged-in user on req.user.
function requireAuth(req, res, next) {
    const header = req.headers.authorization || "";
    const [scheme, token] = header.split(" ");

    if (scheme !== "Bearer" || !token) {
        return res.status(401).json({ error: "You must be logged in." });
    }

    try {
        const payload = verifyToken(token);
        req.user = { id: payload.userId, username: payload.username };
        return next();
    } catch (error) {
        return res.status(401).json({ error: "Your session is invalid or expired. Please log in again." });
    }
}

module.exports = { requireAuth };

