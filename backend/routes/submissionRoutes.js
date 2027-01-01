const express = require("express");
const { listMine } = require("../controllers/submissionController");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.get("/", requireAuth, listMine);

module.exports = router;
