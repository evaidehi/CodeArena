const express = require("express");
const { list, getOne, leaderboard, register, submit } = require("../controllers/contestController");
const { requireAuth, optionalAuth } = require("../middleware/auth");
const { createRateLimiter } = require("../middleware/rateLimit");

const router = express.Router();
const contestJudgeLimiter = createRateLimiter({
    windowMs: 60000,
    max: 30,
    message: "Too many contest submissions. Please wait a minute."
});

router.get("/", optionalAuth, list);
router.get("/:id", optionalAuth, getOne);
router.get("/:id/leaderboard", leaderboard);
router.post("/:id/register", requireAuth, register);
router.post("/:id/submit", requireAuth, contestJudgeLimiter, submit);

module.exports = router;
