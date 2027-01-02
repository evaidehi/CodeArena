const Y = require("yjs");
const { Server } = require("socket.io");
const pool = require("../config/db");
const { verifyToken } = require("../services/authService");
const {
    getRoomState,
    joinRoom,
    startRoom,
    endRoom
} = require("../services/battleService");
const {
    getOrLoadCoopSession,
    applyClientUpdate,
    updateSessionMeta
} = require("../services/coopService");

const activeTimers = new Map();
const voiceRooms = new Map(); // roomCode -> Map<socketId, { socketId, userId, username, muted, speaking }>
let ioInstance = null;

function getVoicePeersList(roomCode) {
    const cleanCode = String(roomCode || "").toUpperCase();
    const map = voiceRooms.get(cleanCode);
    if (!map) return [];
    return Array.from(map.values());
}

function removeSocketFromAllVoiceRooms(socketId) {
    for (const [roomCode, map] of voiceRooms.entries()) {
        if (map.has(socketId)) {
            map.delete(socketId);
            if (ioInstance) {
                ioInstance.to(`battle:${roomCode}`).emit("voice:peer-left", { socketId });
                ioInstance.to(`battle:${roomCode}`).emit("voice:peers", { peers: getVoicePeersList(roomCode) });
            }
            if (map.size === 0) {
                voiceRooms.delete(roomCode);
            }
        }
    }
}

function toPublicBroadcast(state) {
    if (!state) return null;
    return {
        id: state.id,
        roomCode: state.roomCode,
        title: state.title,
        hostId: state.hostId,
        hostUsername: state.hostUsername,
        roomType: state.roomType,
        battleMode: state.battleMode || "Competitive",
        difficulty: state.difficulty,
        topic: state.topic,
        durationMinutes: state.durationMinutes,
        maxPlayers: state.maxPlayers,
        status: state.status,
        closedByHost: Boolean(state.closedByHost),
        startedAt: state.startedAt,
        endedAt: state.endedAt,
        invitedUserIds: state.invitedUserIds || [],
        problem: state.problem,
        scoreboard: state.scoreboard
    };
}

function cancelRoomEndTimer(roomCode) {
    const cleanCode = String(roomCode || "").toUpperCase();
    if (activeTimers.has(cleanCode)) {
        clearTimeout(activeTimers.get(cleanCode));
        activeTimers.delete(cleanCode);
    }
}

function scheduleRoomEnd(roomCode, endedAtIso) {
    const cleanCode = String(roomCode).toUpperCase();
    if (activeTimers.has(cleanCode)) {
        clearTimeout(activeTimers.get(cleanCode));
        activeTimers.delete(cleanCode);
    }

    if (!endedAtIso) return;
    const msLeft = new Date(endedAtIso).getTime() - Date.now();
    if (msLeft <= 0) {
        endRoom(cleanCode)
            .then((finalState) => {
                if (ioInstance && finalState) {
                    ioInstance.to(`battle:${cleanCode}`).emit("battle:state", toPublicBroadcast(finalState));
                }
            })
            .catch(() => { });
        return;
    }

    const timer = setTimeout(async () => {
        activeTimers.delete(cleanCode);
        try {
            const finalState = await endRoom(cleanCode);
            if (ioInstance && finalState) {
                ioInstance.to(`battle:${cleanCode}`).emit("battle:state", toPublicBroadcast(finalState));
            }
        } catch (err) {
            console.error("Battle end timer error:", err.message);
        }
    }, msLeft);

    if (timer.unref) timer.unref();
    activeTimers.set(cleanCode, timer);
}

function broadcastRoomState(roomCode, state) {
    if (!ioInstance || !state) return;
    const cleanCode = String(roomCode).toUpperCase();
    ioInstance.to(`battle:${cleanCode}`).emit("battle:state", toPublicBroadcast(state));
}

function broadcastCoopMeta(roomCode, meta) {
    if (!ioInstance || !meta) return;
    const cleanCode = String(roomCode).toUpperCase();
    ioInstance.to(`battle:${cleanCode}`).emit("coop:meta-update", meta);
}

function emitInviteToUser(userId, invite) {
    if (!ioInstance || !userId || !invite) return;
    ioInstance.to(`user:${userId}`).emit("battle:invite", invite);
}

function emitInviteCancelled(userId, roomCode) {
    if (!ioInstance || !userId || !roomCode) return;
    ioInstance.to(`user:${userId}`).emit("battle:invite-cancelled", {
        roomCode: String(roomCode).toUpperCase()
    });
}

function broadcastHostEnded(roomCode, state) {
    if (!ioInstance || !roomCode) return;
    const cleanCode = String(roomCode).toUpperCase();
    if (voiceRooms.has(cleanCode)) {
        voiceRooms.delete(cleanCode);
        ioInstance.to(`battle:${cleanCode}`).emit("voice:peers", { peers: [] });
    }
    ioInstance.to(`battle:${cleanCode}`).emit("battle:ended-by-host", {
        roomCode: cleanCode,
        message: "Host ended the room",
        room: toPublicBroadcast(state)
    });
}

async function disconnectUserSockets(userId) {
    if (!ioInstance || !userId) return;
    try {
        const sockets = await ioInstance.in(`user:${userId}`).fetchSockets();
        for (const s of sockets) {
            removeSocketFromAllVoiceRooms(s.id);
            s.disconnect(true);
        }
    } catch {
        // Ignore socket disconnect errors
    }
}

function initBattleSocket(httpServer) {
    const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:3000")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

    const io = new Server(httpServer, {
        cors: {
            origin: allowedOrigins,
            methods: ["GET", "POST"]
        }
    });

    // Authenticate every socket connection with JWT and confirm user still exists.
    io.use(async (socket, next) => {
        const token = socket.handshake.auth && socket.handshake.auth.token;
        if (!token || typeof token !== "string") {
            return next(new Error("Authentication required."));
        }
        try {
            const payload = verifyToken(token);
            const userRes = await pool.query(
                "SELECT id, username, token_version FROM users WHERE id = $1 LIMIT 1",
                [payload.userId]
            );
            if (userRes.rows.length === 0) {
                return next(new Error("Invalid or expired session."));
            }
            const dbVersion = Number(userRes.rows[0].token_version) || 0;
            const tokVersion = Number(payload.tokenVersion) || 0;
            if (dbVersion !== tokVersion) {
                return next(new Error("Invalid or expired session."));
            }
            socket.user = { id: userRes.rows[0].id, username: userRes.rows[0].username };
            return next();
        } catch {
            return next(new Error("Invalid or expired session."));
        }
    });

    io.on("connection", (socket) => {
        socket.join(`user:${socket.user.id}`);

        socket.on("battle:join", async ({ roomCode, asSpectator } = {}, ack) => {
            const cleanCode = String(roomCode || "").trim().toUpperCase();
            if (!cleanCode) {
                if (typeof ack === "function") ack({ error: "Room code is required." });
                return;
            }

            try {
                const state = asSpectator
                    ? await getRoomState(cleanCode, socket.user.id)
                    : await joinRoom({ roomCode: cleanCode, userId: socket.user.id });

                if (!state) {
                    if (typeof ack === "function") ack({ error: "Battle room not found." });
                    return;
                }

                socket.join(`battle:${cleanCode}`);
                if (state.status === "Live" && state.endedAt) {
                    scheduleRoomEnd(cleanCode, state.endedAt);
                }

                broadcastRoomState(cleanCode, state);
                if (typeof ack === "function") ack({ ok: true, room: toPublicBroadcast(state) });
            } catch (error) {
                if (typeof ack === "function") ack({ error: error.message || "Could not join room." });
            }
        });

        socket.on("battle:start", async ({ roomCode } = {}, ack) => {
            const cleanCode = String(roomCode || "").trim().toUpperCase();
            try {
                const state = await startRoom({ roomCode: cleanCode, hostId: socket.user.id });
                scheduleRoomEnd(cleanCode, state.endedAt);
                broadcastRoomState(cleanCode, state);
                if (typeof ack === "function") ack({ ok: true, room: toPublicBroadcast(state) });
            } catch (error) {
                if (typeof ack === "function") ack({ error: error.message || "Could not start battle." });
            }
        });

        // Co-op Yjs sync request (available to participants and read-only spectators)
        socket.on("coop:sync-request", async ({ roomCode } = {}, ack) => {
            const cleanCode = String(roomCode || "").trim().toUpperCase();
            try {
                const entry = await getOrLoadCoopSession(cleanCode);
                if (!entry) {
                    if (typeof ack === "function") ack({ error: "Co-op session not found." });
                    return;
                }
                const stateBytes = Buffer.from(Y.encodeStateAsUpdate(entry.ydoc));
                socket.emit("coop:sync-state", {
                    update: Array.from(stateBytes),
                    language: entry.language,
                    customInput: entry.customInput,
                    lastResult: entry.lastResult
                });
                if (typeof ack === "function") ack({ ok: true });
            } catch (error) {
                if (typeof ack === "function") ack({ error: error.message || "Sync failed." });
            }
        });

        // Co-op Yjs incremental update — strictly rejects spectators and non-Live rooms
        socket.on("coop:yjs-update", async ({ roomCode, update } = {}, ack) => {
            const cleanCode = String(roomCode || "").trim().toUpperCase();
            if (!Array.isArray(update) && !(update instanceof Uint8Array) && !Buffer.isBuffer(update)) {
                if (typeof ack === "function") ack({ error: "Invalid Yjs update." });
                return;
            }

            try {
                const state = await getRoomState(cleanCode, socket.user.id);
                if (!state || state.battleMode !== "Coop") {
                    if (typeof ack === "function") ack({ error: "Co-op room not found." });
                    return;
                }
                if (!state.isParticipant) {
                    if (typeof ack === "function") ack({ error: "Spectators are read-only." });
                    return;
                }
                if (state.status !== "Live") {
                    if (typeof ack === "function") ack({ error: "Battle is not live." });
                    return;
                }

                await applyClientUpdate(cleanCode, socket.user.id, update);
                socket.to(`battle:${cleanCode}`).emit("coop:yjs-update", { update });
                if (typeof ack === "function") ack({ ok: true });
            } catch (error) {
                if (typeof ack === "function") ack({ error: error.message || "Update failed." });
            }
        });

        // Co-op awareness (cursors & selections) — spectators cannot broadcast edit cursors
        socket.on("coop:awareness-update", async ({ roomCode, update } = {}) => {
            const cleanCode = String(roomCode || "").trim().toUpperCase();
            if (!cleanCode || !update) return;
            try {
                const state = await getRoomState(cleanCode, socket.user.id);
                if (!state || !state.isParticipant) return;
                socket.to(`battle:${cleanCode}`).emit("coop:awareness-update", { update });
            } catch {
                // Ignore transient awareness relay errors
            }
        });

        // Co-op shared language & custom input
        socket.on("coop:meta-update", async ({ roomCode, language, customInput } = {}, ack) => {
            const cleanCode = String(roomCode || "").trim().toUpperCase();
            try {
                const state = await getRoomState(cleanCode, socket.user.id);
                if (!state || state.battleMode !== "Coop" || !state.isParticipant || state.status !== "Live") {
                    if (typeof ack === "function") ack({ error: "Only live participants can update shared settings." });
                    return;
                }
                const meta = await updateSessionMeta(cleanCode, { language, customInput });
                broadcastCoopMeta(cleanCode, meta);
                if (typeof ack === "function") ack({ ok: true, meta });
            } catch (error) {
                if (typeof ack === "function") ack({ error: error.message || "Could not update room state." });
            }
        });

        // Co-op WebRTC Voice Chat signaling (participants only, max 4)
        socket.on("voice:join", async ({ roomCode } = {}, ack) => {
            const cleanCode = String(roomCode || "").trim().toUpperCase();
            try {
                const state = await getRoomState(cleanCode, socket.user.id);
                if (!state || state.battleMode !== "Coop" || state.closedByHost || state.status === "Ended") {
                    if (typeof ack === "function") ack({ error: "Co-op room is not active." });
                    return;
                }
                if (!state.isParticipant) {
                    if (typeof ack === "function") ack({ error: "Only Co-op participants can join voice chat." });
                    return;
                }

                let roomMap = voiceRooms.get(cleanCode);
                if (!roomMap) {
                    roomMap = new Map();
                    voiceRooms.set(cleanCode, roomMap);
                }

                // Replace any stale socket for the same userId
                for (const [sid, peer] of roomMap.entries()) {
                    if (peer.userId === socket.user.id && sid !== socket.id) {
                        roomMap.delete(sid);
                    }
                }

                if (!roomMap.has(socket.id) && roomMap.size >= 4) {
                    if (typeof ack === "function") ack({ error: "Voice chat is full (max 4 participants)." });
                    return;
                }

                const existingPeers = Array.from(roomMap.values()).filter((p) => p.socketId !== socket.id);
                roomMap.set(socket.id, {
                    socketId: socket.id,
                    userId: socket.user.id,
                    username: socket.user.username,
                    muted: false,
                    speaking: false
                });

                socket.join(`battle:${cleanCode}`);
                io.to(`battle:${cleanCode}`).emit("voice:peers", { peers: getVoicePeersList(cleanCode) });
                if (typeof ack === "function") ack({ ok: true, peers: existingPeers });
            } catch (error) {
                if (typeof ack === "function") ack({ error: error.message || "Could not join voice chat." });
            }
        });

        socket.on("voice:signal", ({ roomCode, targetSocketId, signal } = {}) => {
            const cleanCode = String(roomCode || "").trim().toUpperCase();
            if (!cleanCode || !targetSocketId || !signal) return;
            const roomMap = voiceRooms.get(cleanCode);
            if (!roomMap || !roomMap.has(socket.id) || !roomMap.has(targetSocketId)) return;

            io.to(targetSocketId).emit("voice:signal", {
                fromSocketId: socket.id,
                userId: socket.user.id,
                username: socket.user.username,
                signal
            });
        });

        socket.on("voice:state", ({ roomCode, muted, speaking } = {}) => {
            const cleanCode = String(roomCode || "").trim().toUpperCase();
            const roomMap = voiceRooms.get(cleanCode);
            if (!roomMap || !roomMap.has(socket.id)) return;
            const entry = roomMap.get(socket.id);
            entry.muted = Boolean(muted);
            entry.speaking = entry.muted ? false : Boolean(speaking);
            io.to(`battle:${cleanCode}`).emit("voice:peers", { peers: getVoicePeersList(cleanCode) });
        });

        socket.on("voice:leave", ({ roomCode } = {}) => {
            const cleanCode = String(roomCode || "").trim().toUpperCase();
            const roomMap = voiceRooms.get(cleanCode);
            if (!roomMap || !roomMap.has(socket.id)) return;
            roomMap.delete(socket.id);
            io.to(`battle:${cleanCode}`).emit("voice:peer-left", { socketId: socket.id });
            io.to(`battle:${cleanCode}`).emit("voice:peers", { peers: getVoicePeersList(cleanCode) });
            if (roomMap.size === 0) voiceRooms.delete(cleanCode);
        });

        socket.on("disconnect", () => {
            removeSocketFromAllVoiceRooms(socket.id);
        });
    });

    ioInstance = io;
    return io;
}

module.exports = {
    initBattleSocket,
    broadcastRoomState,
    broadcastCoopMeta,
    emitInviteToUser,
    emitInviteCancelled,
    broadcastHostEnded,
    disconnectUserSockets,
    scheduleRoomEnd,
    cancelRoomEndTimer
};
