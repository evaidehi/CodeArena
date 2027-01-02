const express = require("express");
const {
    list,
    past,
    create,
    getOne,
    join,
    start,
    end,
    runCoop,
    submit,
    listInvites,
    invite,
    respondInvite
} = require("../controllers/battleController");
const { requireAuth, optionalAuth } = require("../middleware/auth");
const { createRateLimiter } = require("../middleware/rateLimit");

const router = express.Router();
const battleJudgeLimiter = createRateLimiter({
    windowMs: 60000,
    max: 30,
    message: "Too many battle submissions. Please wait a minute."
});
const inviteLimiter = createRateLimiter({
    windowMs: 60000,
    max: 20,
    message: "Too many invite actions. Please wait a minute."
});

router.get("/", optionalAuth, list);
router.post("/", requireAuth, create);
router.get("/invites", requireAuth, listInvites);
router.get("/past", requireAuth, past);
router.get("/:code", optionalAuth, getOne);
router.post("/:code/join", requireAuth, join);
router.post("/:code/start", requireAuth, start);
router.post("/:code/end", requireAuth, end);
router.post("/:code/invite", requireAuth, inviteLimiter, invite);
router.post("/:code/invite/respond", requireAuth, inviteLimiter, respondInvite);
router.post("/:code/coop-run", requireAuth, battleJudgeLimiter, runCoop);
router.post("/:code/submit", requireAuth, battleJudgeLimiter, submit);

module.exports = router;
