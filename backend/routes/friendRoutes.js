const express = require("express");
const { list, search, sendRequest, respond, remove } = require("../controllers/friendController");
const { requireAuth } = require("../middleware/auth");
const { createRateLimiter } = require("../middleware/rateLimit");

const router = express.Router();
const friendLimiter = createRateLimiter({
    windowMs: 60000,
    max: 40,
    message: "Too many friend requests. Please wait a minute."
});

router.use(requireAuth);

router.get("/", list);
router.get("/search", search);
router.post("/request", friendLimiter, sendRequest);
router.post("/:id/respond", respond);
router.delete("/:id", remove);

module.exports = router;
