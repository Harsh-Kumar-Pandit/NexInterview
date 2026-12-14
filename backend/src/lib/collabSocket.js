import { Server } from "socket.io";
import * as Y from "yjs";
import { verifyToken } from "@clerk/express";
import { ENV } from "./env.js";
import Session from "../models/Session.js";
import User from "../models/User.js";

let ioInstance = null;

// Active room state: sessionId -> { doc: Y.Doc, persistTimer: Timeout|null, users: Map<socketId, participantInfo> }
const rooms = new Map();

const ALLOWED_LANGUAGES = new Set(["javascript", "python", "java"]);

export function getIO() {
  return ioInstance;
}

export function getRoomCodeText(sessionId) {
  const room = rooms.get(String(sessionId));
  if (!room) return null;
  return room.doc.getText("monaco").toString();
}

export function getRoomAnswerText(sessionId) {
  const room = rooms.get(String(sessionId));
  if (!room) return null;
  return room.doc.getText("answer").toString();
}

export function emitRoomEvent(sessionId, event, payload) {
  if (!ioInstance || !sessionId) return;
  ioInstance.to(`session:${sessionId}`).emit(event, payload);
}

function getPresenceList(room) {
  const seenUsers = new Map();
  for (const u of room.users.values()) {
    seenUsers.set(u.userId, u);
  }
  return Array.from(seenUsers.values());
}

function schedulePersistYjs(sessionId, room) {
  if (room.persistTimer) clearTimeout(room.persistTimer);
  room.persistTimer = setTimeout(async () => {
    try {
      const encoded = Buffer.from(Y.encodeStateAsUpdate(room.doc));
      await Session.findByIdAndUpdate(sessionId, { $set: { yjsState: encoded } });
    } catch (err) {
      console.error("Failed to persist Yjs state:", err.message);
    }
  }, 1500);
}

async function flushPersistYjs(sessionId, room) {
  if (room.persistTimer) {
    clearTimeout(room.persistTimer);
    room.persistTimer = null;
  }
  try {
    const encoded = Buffer.from(Y.encodeStateAsUpdate(room.doc));
    await Session.findByIdAndUpdate(sessionId, { $set: { yjsState: encoded } });
  } catch (err) {
    console.error("Failed to flush Yjs state:", err.message);
  }
}

export function initCollabSocket(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: ENV.CLIENT_URL,
      credentials: true,
    },
    pingTimeout: 20_000,
    pingInterval: 10_000,
  });

  ioInstance = io;

  // Authenticate every socket handshake via Clerk JWT
  io.use(async (socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        socket.handshake.headers?.authorization?.replace(/^Bearer\s+/i, "");

      if (!token) {
        return next(new Error("Authentication required"));
      }

      const payload = await verifyToken(token, {
        secretKey: ENV.CLERK.SECRET_KEY,
      });

      const clerkId = payload?.sub;
      if (!clerkId) {
        return next(new Error("Invalid authentication token"));
      }

      const user = await User.findOne({ clerkId }).lean();
      if (!user) {
        return next(new Error("User record not found"));
      }

      socket.data.user = {
        userId: user._id.toString(),
        clerkId: user.clerkId,
        email: (user.email || "").toLowerCase().trim(),
        name: user.name,
        profileImage: user.profileImage || "",
      };

      next();
    } catch (err) {
      console.error("Socket auth failed:", err.message);
      next(new Error("Unauthorized socket connection"));
    }
  });

  io.on("connection", (socket) => {
    const authUser = socket.data.user;

    socket.on("room:join", async ({ sessionId, inviteCode, initialCode } = {}, ack) => {
      try {
        if (!sessionId) {
          return ack?.({ ok: false, message: "Missing session ID" });
        }

        const session = await Session.findById(sessionId);
        if (!session) {
          return ack?.({ ok: false, message: "Session not found" });
        }

        const isHost = session.host.toString() === authUser.userId;
        const isParticipant = session.participant?.toString() === authUser.userId;

        if (session.visibility === "private" && !isHost && !isParticipant) {
          const emailAllowed =
            !session.invitedEmail ||
            (authUser.email && authUser.email === session.invitedEmail.toLowerCase().trim());
          const validInvite =
            typeof inviteCode === "string" &&
            inviteCode.trim() &&
            inviteCode.trim() === session.inviteCode;
          if (!emailAllowed || !validInvite) {
            return ack?.({ ok: false, message: "Unauthorized: private session requires a valid invitation" });
          }
        }

        if (!isHost && !isParticipant && session.participant) {
          return ack?.({ ok: false, message: "Session already has two participants" });
        }

        // Leave any previous room this socket was in
        if (socket.data.joinedSessionId && socket.data.joinedSessionId !== sessionId) {
          const prevId = socket.data.joinedSessionId;
          socket.leave(`session:${prevId}`);
          const prevRoom = rooms.get(prevId);
          if (prevRoom) {
            prevRoom.users.delete(socket.id);
            io.to(`session:${prevId}`).emit("presence:update", {
              participants: getPresenceList(prevRoom),
            });
          }
        }

        let room = rooms.get(sessionId);
        const normalizedInit =
          typeof initialCode === "string" ? initialCode.replace(/\r\n/g, "\n") : "";

        if (!room) {
          const doc = new Y.Doc();
          if (session.yjsState && session.yjsState.length > 0) {
            Y.applyUpdate(doc, new Uint8Array(session.yjsState));
          } else if (normalizedInit.length > 0) {
            doc.getText("monaco").insert(0, normalizedInit);
          }
          room = { doc, persistTimer: null, users: new Map() };
          rooms.set(sessionId, room);
        } else if (
          room.doc.getText("monaco").length === 0 &&
          normalizedInit.length > 0 &&
          (!session.yjsState || session.yjsState.length === 0)
        ) {
          room.doc.getText("monaco").insert(0, normalizedInit);
        }

        const role = isHost ? "host" : "participant";
        const color = isHost ? "#9A87E8" : "#C49A65";

        room.users.set(socket.id, {
          userId: authUser.userId,
          clerkId: authUser.clerkId,
          name: authUser.name,
          profileImage: authUser.profileImage,
          role,
          color,
        });

        socket.data.joinedSessionId = sessionId;
        socket.data.role = role;
        socket.data.color = color;
        socket.join(`session:${sessionId}`);

        const stateUpdate = Y.encodeStateAsUpdate(room.doc);
        const participants = getPresenceList(room);

        ack?.({
          ok: true,
          role,
          color,
          yjsUpdate: Array.from(stateUpdate),
          language: session.language || "javascript",
          customTestCases: session.customTestCases || [],
          lastExecution: session.lastExecution || null,
          status: session.status,
          startedAt: session.startedAt,
          roundStartedAt: session.roundStartedAt,
          currentRoundIndex: session.currentRoundIndex || 0,
          currentQuestionIndex: session.currentQuestionIndex || 0,
          participants,
        });

        io.to(`session:${sessionId}`).emit("presence:update", { participants });
      } catch (err) {
        console.error("room:join error:", err.message);
        ack?.({ ok: false, message: "Failed to join collaborative room" });
      }
    });

    socket.on("yjs:update", ({ sessionId, update } = {}) => {
      if (!sessionId || socket.data.joinedSessionId !== sessionId || !update) return;
      const room = rooms.get(sessionId);
      if (!room) return;

      try {
        const u8 = update instanceof Uint8Array ? update : new Uint8Array(update);
        Y.applyUpdate(room.doc, u8, socket.id);
        socket.to(`session:${sessionId}`).emit("yjs:update", {
          update: Array.from(u8),
        });
        schedulePersistYjs(sessionId, room);
      } catch (err) {
        console.error("yjs:update error:", err.message);
      }
    });

    socket.on("yjs:awareness", ({ sessionId, awareness } = {}) => {
      if (!sessionId || socket.data.joinedSessionId !== sessionId) return;
      socket.to(`session:${sessionId}`).emit("yjs:awareness", {
        userId: authUser.userId,
        name: authUser.name,
        role: socket.data.role,
        color: socket.data.color,
        awareness,
      });
    });

    socket.on("room:typing", ({ sessionId, isTyping } = {}) => {
      if (!sessionId || socket.data.joinedSessionId !== sessionId) return;
      socket.to(`session:${sessionId}`).emit("room:typing", {
        userId: authUser.userId,
        name: authUser.name,
        role: socket.data.role,
        isTyping: Boolean(isTyping),
      });
    });

    socket.on("room:language", async ({ sessionId, language } = {}) => {
      if (!sessionId || socket.data.joinedSessionId !== sessionId) return;
      if (!ALLOWED_LANGUAGES.has(language)) return;

      try {
        await Session.findByIdAndUpdate(sessionId, {
          $set: { language },
          $push: {
            timeline: {
              event: "language_changed",
              actorName: authUser.name,
              actorRole: socket.data.role || "participant",
              detail: `Switched language to ${language}`,
              timestamp: new Date(),
            },
          },
        });

        io.to(`session:${sessionId}`).emit("room:language", {
          language,
          changedBy: authUser.name,
        });
      } catch (err) {
        console.error("room:language error:", err.message);
      }
    });

    socket.on("room:reset-code", ({ sessionId, code } = {}) => {
      if (!sessionId || socket.data.joinedSessionId !== sessionId || typeof code !== "string") {
        return;
      }
      const room = rooms.get(sessionId);
      if (!room) return;

      try {
        const yText = room.doc.getText("monaco");
        const beforeState = Y.encodeStateVector(room.doc);
        const normalizedReset = code.replace(/\r\n/g, "\n");
        room.doc.transact(() => {
          yText.delete(0, yText.length);
          yText.insert(0, normalizedReset);
        }, socket.id);
        const diffUpdate = Y.encodeStateAsUpdate(room.doc, beforeState);
        io.to(`session:${sessionId}`).emit("yjs:update", {
          update: Array.from(diffUpdate),
        });
        schedulePersistYjs(sessionId, room);
      } catch (err) {
        console.error("room:reset-code error:", err.message);
      }
    });

    socket.on("room:test-cases", async ({ sessionId, customTestCases } = {}) => {
      if (!sessionId || socket.data.joinedSessionId !== sessionId) return;
      if (!Array.isArray(customTestCases)) return;

      const sanitized = customTestCases.slice(0, 10).map((tc, idx) => ({
        id: String(tc.id || `tc_${idx}`),
        label: String(tc.label || `Case ${idx + 1}`).slice(0, 60),
        input: String(tc.input || "").slice(0, 2000),
        expectedOutput: String(tc.expectedOutput || "").slice(0, 2000),
      }));

      try {
        await Session.findByIdAndUpdate(sessionId, {
          $set: { customTestCases: sanitized },
        });
        socket.to(`session:${sessionId}`).emit("room:test-cases", {
          customTestCases: sanitized,
          updatedBy: authUser.name,
        });
      } catch (err) {
        console.error("room:test-cases error:", err.message);
      }
    });

    socket.on("room:chat", ({ sessionId, text } = {}) => {
      if (!sessionId || socket.data.joinedSessionId !== sessionId) return;
      const cleanText = typeof text === "string" ? text.trim().slice(0, 2000) : "";
      if (!cleanText) return;

      io.to(`session:${sessionId}`).emit("room:chat", {
        id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        userId: authUser.userId,
        name: authUser.name,
        role: socket.data.role || "participant",
        color: socket.data.color || "#9A87E8",
        text: cleanText,
        timestamp: new Date().toISOString(),
      });
    });

    socket.on("room:navigate", async ({ sessionId, currentRoundIndex, currentQuestionIndex } = {}) => {
      if (!sessionId || socket.data.joinedSessionId !== sessionId) return;

      try {
        const session = await Session.findById(sessionId).select("-yjsState");
        if (!session || session.status === "completed" || session.status === "cancelled") {
          return;
        }

        const maxRound = Array.isArray(session.rounds) && session.rounds.length > 0
          ? session.rounds.length - 1
          : 0;
        const nextRound = Math.max(0, Math.min(maxRound, Number(currentRoundIndex) || 0));
        const nextQuestion = Math.max(0, Number(currentQuestionIndex) || 0);
        const roundChanged = nextRound !== session.currentRoundIndex;
        const roundStartedAt = roundChanged ? new Date() : session.roundStartedAt || new Date();

        const roundTitle = session.rounds?.[nextRound]?.title;
        const detail = roundChanged && roundTitle
          ? `Moved to ${roundTitle}`
          : `Switched to question ${nextQuestion + 1}`;

        const updated = await Session.findByIdAndUpdate(
          sessionId,
          {
            $set: {
              currentRoundIndex: nextRound,
              currentQuestionIndex: nextQuestion,
              roundStartedAt,
            },
            $push: {
              timeline: {
                event: roundChanged ? "round_changed" : "question_changed",
                actorName: authUser.name,
                actorRole: socket.data.role || "participant",
                detail,
                timestamp: new Date(),
              },
            },
          },
          { new: true }
        ).select("currentRoundIndex currentQuestionIndex roundStartedAt timeline");

        io.to(`session:${sessionId}`).emit("room:navigate", {
          currentRoundIndex: updated.currentRoundIndex,
          currentQuestionIndex: updated.currentQuestionIndex,
          roundStartedAt: updated.roundStartedAt,
          timeline: updated.timeline,
        });
      } catch (err) {
        console.error("room:navigate error:", err.message);
      }
    });

    socket.on("room:hint", ({ sessionId, text } = {}) => {
      if (!sessionId || socket.data.joinedSessionId !== sessionId) return;
      if (socket.data.role !== "host") return;
      const cleanHint = typeof text === "string" ? text.trim().slice(0, 1000) : "";
      if (!cleanHint) return;

      io.to(`session:${sessionId}`).emit("room:hint", {
        id: `${Date.now()}`,
        text: cleanHint,
        from: authUser.name,
        timestamp: new Date().toISOString(),
      });
    });

    socket.on("disconnect", async () => {
      const sessionId = socket.data.joinedSessionId;
      if (!sessionId) return;

      const room = rooms.get(sessionId);
      if (!room) return;

      room.users.delete(socket.id);
      const participants = getPresenceList(room);
      io.to(`session:${sessionId}`).emit("presence:update", { participants });

      if (room.users.size === 0) {
        await flushPersistYjs(sessionId, room);
        rooms.delete(sessionId);
      }
    });
  });

  return io;
}
