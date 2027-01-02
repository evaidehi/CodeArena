const http = require("http");
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const pool = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const problemRoutes = require("./routes/problemRoutes");
const submissionRoutes = require("./routes/submissionRoutes");
const contestRoutes = require("./routes/contestRoutes");
const communityRoutes = require("./routes/communityRoutes");
const friendRoutes = require("./routes/friendRoutes");
const battleRoutes = require("./routes/battleRoutes");
const questRoutes = require("./routes/questRoutes");
const questionSubmissionRoutes = require("./routes/questionSubmissionRoutes");
const adminRoutes = require("./routes/adminRoutes");
const arenaRoutes = require("./routes/arenaRoutes");
const aiRoutes = require("./routes/aiRoutes");
const { initBattleSocket } = require("./sockets/battleSocket");

const ALLOWED_ORIGINS = (process.env.FRONTEND_URL || "http://localhost:3000")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

const app = express();

app.use(cors({ origin: ALLOWED_ORIGINS, credentials: true }));
app.use((req, res, next) => {
    if (req.path === "/api/auth/avatar") {
        return express.json({ limit: "4mb" })(req, res, next);
    }
    return express.json({ limit: "200kb" })(req, res, next);
});

app.get("/", (req, res) => {
    res.send("Welcome to CodeArena Backend!");
});

app.get("/db-test", async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW()");
        res.json({
            message: "Database connected successfully!",
            time: result.rows[0].now
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.use("/api/auth", authRoutes);
app.use("/api/problems", problemRoutes);
app.use("/api/submissions", submissionRoutes);
app.use("/api/contests", contestRoutes);
app.use("/api/community", communityRoutes);
app.use("/api/friends", friendRoutes);
app.use("/api/battles", battleRoutes);
app.use("/api/quests", questRoutes);
app.use("/api/question-submissions", questionSubmissionRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/arena", arenaRoutes);
app.use("/api/ai", aiRoutes);

const server = http.createServer(app);
initBattleSocket(server);

const PORT = process.env.PORT || 4000;

server.listen(PORT, () => {
    console.log(`CodeArena backend running on port ${PORT}`);
});
