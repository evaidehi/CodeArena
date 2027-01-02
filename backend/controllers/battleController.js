const {
    listRooms,
    listPastBattles,
    createRoom,
    getRoomState,
    joinRoom,
    startRoom,
    hostEndRoom,
    verifyBattleSubmit,
    saveBattleSubmission,
    inviteFriend,
    listMyInvites,
    respondToInvite
} = require("../services/battleService");
const {
    acquireSubmitLock,
    releaseSubmitLock,
    getOrLoadCoopSession,
    updateSessionMeta,
    getAuthorCharCounts,
    awardCoopXp
} = require("../services/coopService");
const { runJudge, runSample } = require("../services/judgeService");
const { syncUserQuestsAndAchievements } = require("../services/questService");
const {
    broadcastRoomState,
    broadcastCoopMeta,
    emitInviteToUser,
    emitInviteCancelled,
    broadcastHostEnded,
    scheduleRoomEnd,
    cancelRoomEndTimer
} = require("../sockets/battleSocket");

const ALLOWED_LANGUAGES = ["javascript", "python", "cpp", "java"];
const MAX_CODE_LENGTH = 20000;

async function list(req, res) {
    try {
        const rooms = await listRooms(req.user ? req.user.id : null);
        return res.status(200).json({ rooms });
    } catch (error) {
        console.error("List battle rooms error:", error.message);
        return res.status(500).json({ error: "Could not load battle rooms." });
    }
}

async function create(req, res) {
    const { title, roomType, battleMode, problemSlug, durationMinutes, maxPlayers } = req.body || {};

    const cleanTitle = typeof title === "string" ? title.trim() : "";
    if (!cleanTitle || cleanTitle.length > 150) {
        return res.status(400).json({ error: "Room name must be 1 to 150 characters." });
    }

    const cleanType = roomType === "Private" ? "Private" : "Public";
    const cleanMode = battleMode === "Coop" ? "Coop" : "Competitive";
    const cleanSlug = String(problemSlug || "").trim().toLowerCase();
    if (!cleanSlug || !/^[a-z0-9-]{1,120}$/.test(cleanSlug)) {
        return res.status(400).json({ error: "Please select a valid problem." });
    }

    const duration = Number(durationMinutes);
    if (!Number.isInteger(duration) || duration < 5 || duration > 180) {
        return res.status(400).json({ error: "Duration must be between 5 and 180 minutes." });
    }

    const maxP = Number(maxPlayers);
    if (!Number.isInteger(maxP) || maxP < 2 || maxP > 20) {
        return res.status(400).json({ error: "Max players must be between 2 and 20." });
    }

    try {
        const roomCode = await createRoom({
            hostId: req.user.id,
            title: cleanTitle,
            roomType: cleanType,
            battleMode: cleanMode,
            problemSlug: cleanSlug,
            durationMinutes: duration,
            maxPlayers: maxP
        });
        if (cleanMode === "Coop") {
            await getOrLoadCoopSession(roomCode);
        }
        const room = await getRoomState(roomCode, req.user.id);
        return res.status(201).json({ room });
    } catch (error) {
        if (error.code === "NOT_FOUND") return res.status(404).json({ error: error.message });
        console.error("Create battle room error:", error.message);
        return res.status(500).json({ error: "Could not create battle room." });
    }
}

async function getOne(req, res) {
    const cleanCode = String(req.params.code || "").trim().toUpperCase();
    if (!cleanCode || !/^[A-Z0-9-]{3,20}$/.test(cleanCode)) {
        return res.status(400).json({ error: "Invalid room code." });
    }

    try {
        const room = await getRoomState(cleanCode, req.user ? req.user.id : null);
        if (!room) {
            return res.status(404).json({ error: "Battle room not found." });
        }
        return res.status(200).json({ room });
    } catch (error) {
        console.error("Get battle room error:", error.message);
        return res.status(500).json({ error: "Could not load battle room." });
    }
}

async function join(req, res) {
    const cleanCode = String(req.params.code || "").trim().toUpperCase();
    if (!cleanCode || !/^[A-Z0-9-]{3,20}$/.test(cleanCode)) {
        return res.status(400).json({ error: "Invalid room code." });
    }

    try {
        const room = await joinRoom({ roomCode: cleanCode, userId: req.user.id });
        broadcastRoomState(cleanCode, room);
        return res.status(200).json({ room });
    } catch (error) {
        if (error.code === "NOT_FOUND") return res.status(404).json({ error: error.message });
        if (error.code === "FULL" || error.code === "ENDED") return res.status(403).json({ error: error.message });
        console.error("Join battle room error:", error.message);
        return res.status(500).json({ error: "Could not join battle room." });
    }
}

async function start(req, res) {
    const cleanCode = String(req.params.code || "").trim().toUpperCase();
    try {
        const room = await startRoom({ roomCode: cleanCode, hostId: req.user.id });
        scheduleRoomEnd(cleanCode, room.endedAt);
        broadcastRoomState(cleanCode, room);
        return res.status(200).json({ room });
    } catch (error) {
        if (error.code === "NOT_FOUND") return res.status(404).json({ error: error.message });
        if (error.code === "FORBIDDEN") return res.status(403).json({ error: error.message });
        if (error.code === "INVALID_STATE") return res.status(400).json({ error: error.message });
        console.error("Start battle room error:", error.message);
        return res.status(500).json({ error: "Could not start battle." });
    }
}

async function runCoop(req, res) {
    const cleanCode = String(req.params.code || "").trim().toUpperCase();
    try {
        const { roomCode, battleMode, problem } = await verifyBattleSubmit({
            roomCode: cleanCode,
            userId: req.user.id
        });
        if (battleMode !== "Coop") {
            return res.status(400).json({ error: "Shared run is only for Co-op rooms." });
        }

        const entry = await getOrLoadCoopSession(roomCode);
        const bodyCode = req.body && typeof req.body.code === "string" ? req.body.code : "";
        const bodyLang = req.body && typeof req.body.language === "string" ? req.body.language : "";
        const sharedCode = bodyCode.trim() ? bodyCode : entry.ydoc.getText("codemirror").toString();
        const language = ALLOWED_LANGUAGES.includes(bodyLang)
            ? bodyLang
            : (ALLOWED_LANGUAGES.includes(entry.language) ? entry.language : "javascript");
        const customInput = entry.customInput && entry.customInput.trim() ? entry.customInput : undefined;

        if (!sharedCode.trim()) {
            return res.status(400).json({ error: "Write some code first, then click Run." });
        }

        const runResult = await runSample({
            problem,
            code: sharedCode,
            language,
            customInput
        });

        const payload = {
            type: "run",
            verdict: runResult.verdict,
            passedCount: runResult.passedCount,
            totalCount: runResult.totalCount,
            message: runResult.message,
            results: runResult.results
        };

        const meta = await updateSessionMeta(roomCode, { lastResult: payload });
        broadcastCoopMeta(roomCode, meta);
        return res.status(200).json({ result: payload });
    } catch (error) {
        if (error.code === "NOT_FOUND") return res.status(404).json({ error: error.message });
        if (error.code === "NOT_LIVE" || error.code === "NOT_PARTICIPANT") {
            return res.status(403).json({ error: error.message });
        }
        if (error.code === "JUDGE_UNAVAILABLE") {
            return res.status(503).json({ error: "The code checker (Judge0) is not running. Start Judge0 and try again." });
        }
        console.error("Co-op run error:", error.message);
        return res.status(500).json({ error: "Could not run Co-op code." });
    }
}

async function submit(req, res) {
    const cleanCode = String(req.params.code || "").trim().toUpperCase();
    const { code, language } = req.body || {};

    let lockAcquired = false;
    try {
        const { battleId, roomCode, battleMode, problem } = await verifyBattleSubmit({
            roomCode: cleanCode,
            userId: req.user.id
        });

        let finalCode = code;
        let finalLang = language;
        let coopEntry = null;

        if (battleMode === "Coop") {
            if (!acquireSubmitLock(roomCode)) {
                return res.status(409).json({ error: "A submission is already running for this room. Please wait." });
            }
            lockAcquired = true;

            coopEntry = await getOrLoadCoopSession(roomCode);
            const bodyCode = typeof code === "string" ? code : "";
            const ydocCode = coopEntry.ydoc.getText("codemirror").toString();
            finalCode = bodyCode.trim() ? bodyCode : ydocCode;
            finalLang = ALLOWED_LANGUAGES.includes(language)
                ? language
                : (ALLOWED_LANGUAGES.includes(coopEntry.language) ? coopEntry.language : "javascript");
        }

        if (typeof finalCode !== "string" || !finalCode.trim()) {
            return res.status(400).json({ error: "Write some code first, then submit." });
        }
        if (finalCode.length > MAX_CODE_LENGTH) {
            return res.status(400).json({ error: "Code is too long. Please keep it under 20000 characters." });
        }
        if (!ALLOWED_LANGUAGES.includes(finalLang)) {
            return res.status(400).json({ error: "This language is not supported." });
        }

        const judge = await runJudge({ problem, code: finalCode, language: finalLang });

        const saved = await saveBattleSubmission({
            battleId,
            roomCode,
            userId: req.user.id,
            problemId: problem.id,
            code: finalCode,
            language: finalLang,
            isAccepted: judge.accepted === true,
            status: judge.verdict,
            executionTimeMs: Math.round((Number(judge.time) || 0) * 1000),
            memoryUsedKb: Number(judge.memory) || null
        });

        let xpAwarded = [];
        if (battleMode === "Coop" && coopEntry) {
            if (judge.accepted === true) {
                const charCounts = getAuthorCharCounts(coopEntry);
                xpAwarded = await awardCoopXp({ battleId, problem, charCounts });
            }

            const resultPayload = {
                type: "submit",
                verdict: judge.verdict,
                reason: judge.reason,
                passed: judge.passed,
                total: judge.total,
                xpAwarded
            };
            const meta = await updateSessionMeta(roomCode, { lastResult: resultPayload });
            broadcastCoopMeta(roomCode, meta);
        }

        const updatedRoom = await getRoomState(roomCode, req.user.id);
        broadcastRoomState(roomCode, updatedRoom);
        await syncUserQuestsAndAchievements(req.user.id).catch(() => {});

        return res.status(201).json({
            aiDisabled: true,
            analysis: null,
            judge,
            xpAwarded,
            ...saved
        });
    } catch (error) {
        if (error.code === "NOT_FOUND") return res.status(404).json({ error: error.message });
        if (error.code === "NOT_LIVE" || error.code === "NOT_PARTICIPANT") {
            return res.status(403).json({ error: error.message });
        }
        if (error.code === "JUDGE_UNAVAILABLE") {
            return res.status(503).json({ error: "The code checker (Judge0) is not running. Start Judge0 and try again." });
        }
        if (error.code === "JUDGE_ERROR") {
            console.error("Battle judge error:", error.message);
            return res.status(502).json({ error: "The code checker could not run your code. Please try again." });
        }
        console.error("Battle submit error:", error.message);
        return res.status(500).json({ error: "Could not submit battle code." });
    } finally {
        if (lockAcquired) {
            releaseSubmitLock(cleanCode);
        }
    }
}

async function listInvites(req, res) {
    try {
        const invites = await listMyInvites(req.user.id);
        return res.status(200).json({ invites });
    } catch (error) {
        console.error("List invites error:", error.message);
        return res.status(500).json({ error: "Could not load battle invites." });
    }
}

async function invite(req, res) {
    const cleanCode = String(req.params.code || "").trim().toUpperCase();
    const friendUserId = Number(req.body && req.body.friendUserId);
    if (!Number.isInteger(friendUserId) || friendUserId <= 0) {
        return res.status(400).json({ error: "Valid friendUserId is required." });
    }

    try {
        const invitePayload = await inviteFriend({
            roomCode: cleanCode,
            inviterId: req.user.id,
            friendUserId
        });
        emitInviteToUser(friendUserId, invitePayload);
        const updatedRoom = await getRoomState(cleanCode, req.user.id);
        if (updatedRoom) {
            broadcastRoomState(cleanCode, updatedRoom);
        }
        return res.status(200).json({ invited: true, invite: invitePayload });
    } catch (error) {
        if (error.code === "NOT_FOUND") return res.status(404).json({ error: error.message });
        if (error.code === "FORBIDDEN" || error.code === "NOT_FRIEND" || error.code === "FULL" || error.code === "ENDED") {
            return res.status(403).json({ error: error.message });
        }
        if (error.code === "ALREADY_IN_ROOM" || error.code === "ALREADY_INVITED") {
            return res.status(409).json({ error: error.message });
        }
        console.error("Invite friend error:", error.message);
        return res.status(500).json({ error: "Could not send invite." });
    }
}

async function respondInvite(req, res) {
    const cleanCode = String(req.params.code || "").trim().toUpperCase();
    const action = String((req.body && req.body.action) || "").trim().toLowerCase();
    if (action !== "accept" && action !== "decline") {
        return res.status(400).json({ error: "Action must be accept or decline." });
    }

    try {
        const result = await respondToInvite({
            roomCode: cleanCode,
            userId: req.user.id,
            action
        });
        if (result.joined && result.room) {
            broadcastRoomState(cleanCode, result.room);
        } else if (result.declined) {
            const updatedRoom = await getRoomState(cleanCode, req.user.id);
            if (updatedRoom) {
                broadcastRoomState(cleanCode, updatedRoom);
            }
        }
        return res.status(200).json(result);
    } catch (error) {
        if (error.code === "NOT_FOUND") return res.status(404).json({ error: error.message });
        if (error.code === "FULL" || error.code === "ENDED") return res.status(403).json({ error: error.message });
        console.error("Respond invite error:", error.message);
        return res.status(500).json({ error: "Could not respond to invite." });
    }
}

async function end(req, res) {
    const cleanCode = String(req.params.code || "").trim().toUpperCase();
    if (!cleanCode || !/^[A-Z0-9-]{3,20}$/.test(cleanCode)) {
        return res.status(400).json({ error: "Invalid room code." });
    }

    try {
        const result = await hostEndRoom({
            roomCode: cleanCode,
            hostId: req.user.id
        });
        cancelRoomEndTimer(cleanCode);
        for (const uid of result.cancelledInviteeIds) {
            emitInviteCancelled(uid, cleanCode);
        }
        broadcastHostEnded(cleanCode, result.room);
        broadcastRoomState(cleanCode, result.room);
        return res.status(200).json({ ended: true, room: result.room });
    } catch (error) {
        if (error.code === "NOT_FOUND") return res.status(404).json({ error: error.message });
        if (error.code === "FORBIDDEN") return res.status(403).json({ error: error.message });
        console.error("End battle room error:", error.message);
        return res.status(500).json({ error: "Could not end battle room." });
    }
}

async function past(req, res) {
    try {
        const battles = await listPastBattles(req.user.id);
        return res.status(200).json({ battles });
    } catch (error) {
        console.error("List past battles error:", error.message);
        return res.status(500).json({ error: "Could not load past battles." });
    }
}

module.exports = { list, past, create, getOne, join, start, end, runCoop, submit, listInvites, invite, respondInvite };
