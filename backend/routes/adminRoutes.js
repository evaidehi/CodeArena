const express = require("express");
const {
    listSubmissions,
    updateSubmission,
    approveSubmission,
    rejectSubmission,
    listProblems,
    toggleProblemHidden,
    listReports,
    deleteReported
} = require("../controllers/adminController");
const { requireAuth, requireAdmin } = require("../middleware/auth");

const router = express.Router();

router.use(requireAuth, requireAdmin);

router.get("/questions", listSubmissions);
router.patch("/questions/:id", updateSubmission);
router.post("/questions/:id/approve", approveSubmission);
router.post("/questions/:id/reject", rejectSubmission);

router.get("/problems", listProblems);
router.patch("/problems/:id/visibility", toggleProblemHidden);

router.get("/reports", listReports);
router.delete("/reports/:id/content", deleteReported);

module.exports = router;
