const express = require("express");
const { mentorChatHandler } = require("../controllers/aiAnalysisController");
const { requireAuth } = require("../middleware/auth");
const { createRateLimiter } = require("../middleware/rateLimit");

const router = express.Router();

const aiChatLimiter = createRateLimiter({
    windowMs: 60000,
    max: 15,
    message: "Too many AI Mentor requests. Please wait a minute."
});

router.post("/mentor/chat", requireAuth, aiChatLimiter, mentorChatHandler);

module.exports = router;
