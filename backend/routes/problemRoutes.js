const express = require("express");
const { list, getOne, run, submit } = require("../controllers/problemController");
const { analyze } = require("../controllers/aiAnalysisController");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.get("/", list);
router.get("/:slug", getOne);
router.post("/:slug/analyze", requireAuth, analyze);
router.post("/:slug/run", requireAuth, run);
router.post("/:slug/submit", requireAuth, submit);

module.exports = router;
