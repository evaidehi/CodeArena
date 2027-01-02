const express = require("express");
const {
    register,
    login,
    me,
    updateProfile,
    uploadAvatar,
    updateLanguage,
    changePassword,
    deleteAccount,
    forgotPassword,
    resetPassword,
    leaderboard
} = require("../controllers/authController");
const { requireAuth } = require("../middleware/auth");
const { createRateLimiter } = require("../middleware/rateLimit");

const router = express.Router();
const authLimiter = createRateLimiter({
    windowMs: 60000,
    max: 15,
    message: "Too many authentication attempts. Please wait a minute."
});

const resetLimiter = createRateLimiter({
    windowMs: 60000,
    max: 5,
    message: "Too many password reset requests. Please wait a minute."
});

router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);
router.post("/forgot-password", resetLimiter, forgotPassword);
router.post("/reset-password", resetLimiter, resetPassword);
router.get("/me", requireAuth, me);
router.patch("/profile", requireAuth, updateProfile);
router.put("/language", requireAuth, updateLanguage);
router.post("/avatar", express.json({ limit: "4mb" }), requireAuth, authLimiter, uploadAvatar);
router.post("/change-password", requireAuth, authLimiter, changePassword);
router.delete("/account", requireAuth, authLimiter, deleteAccount);
router.get("/leaderboard", leaderboard);

module.exports = router;
