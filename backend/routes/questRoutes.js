const express = require("express");
const {
    listQuests,
    claim,
    claimBonus,
    listAchievements,
    dailyChallenge
} = require("../controllers/questController");
const { requireAuth, optionalAuth } = require("../middleware/auth");

const router = express.Router();

router.get("/", optionalAuth, listQuests);
router.get("/achievements", requireAuth, listAchievements);
router.get("/daily-challenge", optionalAuth, dailyChallenge);
router.post("/daily-bonus", requireAuth, claimBonus);
router.post("/:id/claim", requireAuth, claim);

module.exports = router;
