const express = require("express");
const {
    list,
    getOne,
    run,
    submit,
    listSaved,
    saveOne,
    unsaveOne,
    editorState,
    saveDraftOne
} = require("../controllers/problemController");
const {
    analyze,
    hint,
    explain,
    debug,
    testCases
} = require("../controllers/aiAnalysisController");
const { requireAuth } = require("../middleware/auth");
const { createRateLimiter } = require("../middleware/rateLimit");

const router = express.Router();
const judgeLimiter = createRateLimiter({
    windowMs: 60000,
    max: 30,
    message: "Too many code runs or submissions. Please wait a minute."
});
const aiLimiter = createRateLimiter({
    windowMs: 60000,
    max: 15,
    message: "Too many AI requests. Please wait a minute."
});

router.get("/", list);
router.get("/saved", requireAuth, listSaved);
router.get("/:slug", getOne);
router.get("/:slug/editor-state", requireAuth, editorState);
router.put("/:slug/draft", requireAuth, saveDraftOne);
router.post("/:slug/save", requireAuth, saveOne);
router.put("/:slug/save", requireAuth, saveOne);
router.delete("/:slug/save", requireAuth, unsaveOne);
router.post("/:slug/analyze", requireAuth, aiLimiter, analyze);
router.post("/:slug/ai/hint", requireAuth, aiLimiter, hint);
router.post("/:slug/ai/explain", requireAuth, aiLimiter, explain);
router.post("/:slug/ai/debug", requireAuth, aiLimiter, debug);
router.post("/:slug/ai/test-cases", requireAuth, aiLimiter, testCases);
router.post("/:slug/run", requireAuth, judgeLimiter, run);
router.post("/:slug/submit", requireAuth, judgeLimiter, submit);

module.exports = router;
