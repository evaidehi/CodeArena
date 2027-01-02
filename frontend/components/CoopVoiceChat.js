"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const ICE_CONFIG = {
  iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
};

export default function CoopVoiceChat({ socket, roomCode, disabled = false }) {
  const [joined, setJoined] = useState(false);
  const [muted, setMuted] = useState(false);
  const [peers, setPeers] = useState([]);
  const [voiceErr, setVoiceErr] = useState("");

  const localStreamRef = useRef(null);
  const peerConnsRef = useRef(new Map());
  const audioElsRef = useRef(new Map());
  const audioCtxRef = useRef(null);
  const speakTimerRef = useRef(null);
  const lastSpeakingRef = useRef(false);
  const mutedRef = useRef(false);

  const cleanupVoice = useCallback(
    (emitLeave = true) => {
      if (speakTimerRef.current) {
        clearInterval(speakTimerRef.current);
        speakTimerRef.current = null;
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((t) => t.stop());
        localStreamRef.current = null;
      }
      for (const pc of peerConnsRef.current.values()) {
        try {
          pc.close();
        } catch {
          // Ignore close errors
        }
      }
      peerConnsRef.current.clear();

      for (const audio of audioElsRef.current.values()) {
        try {
          audio.srcObject = null;
          audio.remove();
        } catch {
          // Ignore cleanup errors
        }
      }
      audioElsRef.current.clear();

      lastSpeakingRef.current = false;
      mutedRef.current = false;
      setJoined(false);
      setMuted(false);

      if (emitLeave && socket && roomCode) {
        socket.emit("voice:leave", { roomCode });
      }
    },
    [socket, roomCode]
  );

  const createPeerConnection = useCallback(
    (targetSocketId, isInitiator) => {
      if (peerConnsRef.current.has(targetSocketId)) {
        return peerConnsRef.current.get(targetSocketId);
      }

      const pc = new RTCPeerConnection(ICE_CONFIG);
      peerConnsRef.current.set(targetSocketId, pc);

      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((track) => {
          pc.addTrack(track, localStreamRef.current);
        });
      }

      pc.onicecandidate = (event) => {
        if (event.candidate && socket) {
          socket.emit("voice:signal", {
            roomCode,
            targetSocketId,
            signal: { candidate: event.candidate },
          });
        }
      };

      pc.ontrack = (event) => {
        const [stream] = event.streams;
        if (!stream) return;
        let audio = audioElsRef.current.get(targetSocketId);
        if (!audio) {
          audio = document.createElement("audio");
          audio.autoplay = true;
          audio.playsInline = true;
          document.body.appendChild(audio);
          audioElsRef.current.set(targetSocketId, audio);
        }
        audio.srcObject = stream;
      };

      if (isInitiator) {
        pc.createOffer()
          .then((offer) => pc.setLocalDescription(offer))
          .then(() => {
            if (socket && pc.localDescription) {
              socket.emit("voice:signal", {
                roomCode,
                targetSocketId,
                signal: { sdp: pc.localDescription },
              });
            }
          })
          .catch(() => {});
      }

      return pc;
    },
    [socket, roomCode]
  );

  useEffect(() => {
    if (!socket || !roomCode) return;

    const onPeers = ({ peers: list } = {}) => {
      setPeers(Array.isArray(list) ? list : []);
    };

    const onPeerLeft = ({ socketId } = {}) => {
      const pc = peerConnsRef.current.get(socketId);
      if (pc) {
        pc.close();
        peerConnsRef.current.delete(socketId);
      }
      const audio = audioElsRef.current.get(socketId);
      if (audio) {
        audio.srcObject = null;
        audio.remove();
        audioElsRef.current.delete(socketId);
      }
    };

    const onSignal = async ({ fromSocketId, signal } = {}) => {
      if (!fromSocketId || !signal || !localStreamRef.current) return;
      const pc = createPeerConnection(fromSocketId, false);
      try {
        if (signal.sdp) {
          await pc.setRemoteDescription(new RTCSessionDescription(signal.sdp));
          if (signal.sdp.type === "offer") {
            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);
            socket.emit("voice:signal", {
              roomCode,
              targetSocketId: fromSocketId,
              signal: { sdp: pc.localDescription },
            });
          }
        } else if (signal.candidate) {
          await pc.addIceCandidate(new RTCIceCandidate(signal.candidate));
        }
      } catch {
        // Ignore transient WebRTC negotiation errors
      }
    };

    socket.on("voice:peers", onPeers);
    socket.on("voice:peer-left", onPeerLeft);
    socket.on("voice:signal", onSignal);

    return () => {
      socket.off("voice:peers", onPeers);
      socket.off("voice:peer-left", onPeerLeft);
      socket.off("voice:signal", onSignal);
    };
  }, [socket, roomCode, createPeerConnection]);

  // Always stop mic & WebRTC connections when leaving the room or when disabled
  useEffect(() => {
    if (disabled) {
      cleanupVoice(true);
    }
  }, [disabled, cleanupVoice]);

  useEffect(() => {
    return () => {
      cleanupVoice(true);
    };
  }, [cleanupVoice]);

  async function handleJoinVoice() {
    if (!socket || disabled) return;
    setVoiceErr("");

    if (!navigator.mediaDevices?.getUserMedia) {
      setVoiceErr("Microphone is not available in this browser.");
      return;
    }

    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
    } catch {
      setVoiceErr("Microphone permission denied.");
      return;
    }

    localStreamRef.current = stream;

    socket.emit("voice:join", { roomCode }, (ack) => {
      if (!ack || !ack.ok) {
        stream.getTracks().forEach((t) => t.stop());
        localStreamRef.current = null;
        setVoiceErr(ack?.error || "Could not join voice chat.");
        return;
      }

      setJoined(true);
      setMuted(false);
      mutedRef.current = false;

      // Connect WebRTC offers to all existing peers in voice
      for (const peer of ack.peers || []) {
        createPeerConnection(peer.socketId, true);
      }

      // Speaking indicator via Web Audio API volume detection
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          audioCtxRef.current = ctx;
          const src = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 512;
          src.connect(analyser);
          const data = new Uint8Array(analyser.frequencyBinCount);

          speakTimerRef.current = setInterval(() => {
            if (mutedRef.current) {
              if (lastSpeakingRef.current) {
                lastSpeakingRef.current = false;
                socket.emit("voice:state", { roomCode, muted: true, speaking: false });
              }
              return;
            }
            analyser.getByteFrequencyData(data);
            let sum = 0;
            for (let i = 0; i < data.length; i++) sum += data[i];
            const avg = sum / data.length;
            const speakingNow = avg > 14;
            if (speakingNow !== lastSpeakingRef.current) {
              lastSpeakingRef.current = speakingNow;
              socket.emit("voice:state", {
                roomCode,
                muted: mutedRef.current,
                speaking: speakingNow,
              });
            }
          }, 250);
        }
      } catch {
        // Ignore AudioContext errors
      }
    });
  }

  function handleToggleMute() {
    if (!localStreamRef.current || !socket) return;
    const nextMuted = !mutedRef.current;
    mutedRef.current = nextMuted;
    setMuted(nextMuted);
    localStreamRef.current.getAudioTracks().forEach((track) => {
      track.enabled = !nextMuted;
    });
    if (nextMuted) lastSpeakingRef.current = false;
    socket.emit("voice:state", {
      roomCode,
      muted: nextMuted,
      speaking: false,
    });
  }

  return (
    <section
      aria-label="Co-op Voice Chat"
      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-surface px-4 py-2.5 text-xs"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-semibold text-foreground">Voice Chat</span>
        <span className="text-[11px] text-text-muted">({peers.length}/4)</span>
        {peers.map((p) => (
          <span
            key={p.socketId}
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
              p.speaking
                ? "border-success bg-success/15 text-success"
                : "border-border bg-surface-secondary text-foreground"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                p.muted ? "bg-[#FB7185]" : p.speaking ? "bg-success" : "bg-text-muted"
              }`}
            />
            @{p.username}
            {p.muted ? " (muted)" : p.speaking ? " · speaking" : ""}
          </span>
        ))}
        {voiceErr && <span className="text-[11px] text-[#FB7185]">{voiceErr}</span>}
      </div>

      <div className="flex items-center gap-2">
        {!joined ? (
          <button
            type="button"
            disabled={disabled}
            onClick={handleJoinVoice}
            className="rounded-lg border border-success/50 bg-success/15 px-3 py-1.5 font-bold text-success hover:bg-success/25 disabled:opacity-50"
          >
            Join Voice
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={handleToggleMute}
              className={`rounded-lg border px-3 py-1.5 font-semibold ${
                muted
                  ? "border-secondary/50 bg-secondary/15 text-secondary"
                  : "border-border bg-surface-secondary text-foreground"
              }`}
            >
              {muted ? "Unmute" : "Mute"}
            </button>
            <button
              type="button"
              onClick={() => cleanupVoice(true)}
              className="rounded-lg border border-[#FB7185]/50 bg-[#FB7185]/15 px-3 py-1.5 font-bold text-[#FB7185] hover:bg-[#FB7185]/25"
            >
              Leave Voice
            </button>
          </>
        )}
      </div>
    </section>
  );
}
