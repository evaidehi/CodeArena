const express = require("express");
const { listMine, getOneMine } = require("../controllers/submissionController");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.get("/", requireAuth, listMine);
router.get("/:id", requireAuth, getOneMine);

module.exports = router;
