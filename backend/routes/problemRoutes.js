const express = require("express");
const {
    list,
    getOne,
    run,
    submit,
    listSaved,
    saveOne,
    unsaveOne
} = require("../controllers/problemController");
const { analyze } = require("../controllers/aiAnalysisController");
const { requireAuth } = require("../middleware/auth");
const { createRateLimiter } = require("../middleware/rateLimit");

const router = express.Router();
const judgeLimiter = createRateLimiter({
    windowMs: 60000,
    max: 30,
    message: "Too many code runs or submissions. Please wait a minute."
});

router.get("/", list);
router.get("/saved", requireAuth, listSaved);
router.get("/:slug", getOne);
router.post("/:slug/save", requireAuth, saveOne);
router.put("/:slug/save", requireAuth, saveOne);
router.delete("/:slug/save", requireAuth, unsaveOne);
router.post("/:slug/analyze", requireAuth, judgeLimiter, analyze);
router.post("/:slug/run", requireAuth, judgeLimiter, run);
router.post("/:slug/submit", requireAuth, judgeLimiter, submit);

module.exports = router;
