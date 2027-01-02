const express = require("express");
const { list, create, remove, like, comment, reportPost, reportComment } = require("../controllers/communityController");
const { requireAuth } = require("../middleware/auth");
const { createRateLimiter } = require("../middleware/rateLimit");

const router = express.Router();
const writeLimiter = createRateLimiter({
    windowMs: 60000,
    max: 30,
    message: "Too many community actions. Please wait a minute."
});

router.use(requireAuth);

router.get("/posts", list);
router.post("/posts", writeLimiter, create);
router.delete("/posts/:id", remove);
router.post("/posts/:id/like", like);
router.post("/posts/:id/comments", writeLimiter, comment);
router.post("/posts/:id/report", writeLimiter, reportPost);
router.post("/comments/:id/report", writeLimiter, reportComment);

module.exports = router;
