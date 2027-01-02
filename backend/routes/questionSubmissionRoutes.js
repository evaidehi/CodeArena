const express = require("express");
const { create, listMine } = require("../controllers/questionSubmissionController");
const { requireAuth } = require("../middleware/auth");
const { createRateLimiter } = require("../middleware/rateLimit");

const router = express.Router();
const submitLimiter = createRateLimiter({
    windowMs: 60000,
    max: 10,
    message: "Too many question submissions. Please wait a minute."
});

router.use(requireAuth);

router.get("/mine", listMine);
router.post("/", submitLimiter, create);

module.exports = router;
