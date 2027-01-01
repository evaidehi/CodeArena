const jwt = require("jsonwebtoken");

const JWT_EXPIRES_IN = "7d";

function getJwtSecret() {
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is missing from .env");
    }
    return process.env.JWT_SECRET;
}

function signToken(user) {
    return jwt.sign(
        { userId: user.id, username: user.username },
        getJwtSecret(),
        { expiresIn: JWT_EXPIRES_IN }
    );
}

function verifyToken(token) {
    return jwt.verify(token, getJwtSecret());
}

// Only these fields are safe to send to the browser. Never send the password hash.
function publicUser(row) {
    return {
        id: row.id,
        username: row.username,
        fullName: row.full_name,
        email: row.email,
        avatarUrl: row.avatar_url,
        xp: row.xp,
        level: row.level,
        rating: row.rating,
        createdAt: row.created_at
    };
}

module.exports = { signToken, verifyToken, publicUser };
