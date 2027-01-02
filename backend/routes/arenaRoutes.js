const express = require("express");
const {
    listSnippets,
    create,
    update,
    remove,
    toggleShare,
    viewShared,
    forkShared,
    runCode
} = require("../controllers/arenaController");
const { requireAuth } = require("../middleware/auth");
const { createRateLimiter } = require("../middleware/rateLimit");

const router = express.Router();

const arenaRunLimiter = createRateLimiter({
    windowMs: 60000,
    max: 15,
    message: "Too many code runs. Please wait a minute."
});

const arenaWriteLimiter = createRateLimiter({
    windowMs: 60000,
    max: 40,
    message: "Too many snippet saves. Please wait a minute."
});

router.use(requireAuth);

router.post("/run", arenaRunLimiter, runCode);
router.get("/snippets", listSnippets);
router.post("/snippets", arenaWriteLimiter, create);
router.patch("/snippets/:id", arenaWriteLimiter, update);
router.delete("/snippets/:id", arenaWriteLimiter, remove);
router.patch("/snippets/:id/share", arenaWriteLimiter, toggleShare);
router.get("/share/:shareCode", viewShared);
router.post("/share/:shareCode/fork", arenaWriteLimiter, forkShared);

module.exports = router;
