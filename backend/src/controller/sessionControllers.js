import crypto from "node:crypto";
import mongoose from "mongoose";
import * as Y from "yjs";
import Session from "../models/Session.js";
import User from "../models/User.js";
import InterviewInvitation from "../models/InterviewInvitation.js";
import { chatClient, streamClient } from "../lib/stream.js";
import { emitRoomEvent } from "../lib/collabSocket.js";
import { sendInvitationEmail } from "../lib/mailer.js";
import { ENV } from "../lib/env.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sanitizeSessionForUser(sessionDoc, currentUserId) {
  if (!sessionDoc) return null;
  const obj = typeof sessionDoc.toObject === "function" ? sessionDoc.toObject() : { ...sessionDoc };
  delete obj.yjsState;

  const hostId = obj.host?._id?.toString() || obj.host?.toString();
  const isHost = hostId && currentUserId && hostId === currentUserId.toString();
  if (!isHost) {
    delete obj.interviewerNotes;
  }
  return obj;
}

function sanitizeQuestions(rawQuestions) {
  if (!Array.isArray(rawQuestions)) return [];
  return rawQuestions.slice(0, 20).map((q) => ({
    questionId: String(q.questionId || q.id || "").slice(0, 100),
    title: String(q.title || q.question || "Untitled Question").trim().slice(0, 200),
    categoryType: ["dsa", "hr", "technical", "project", "custom"].includes(q.categoryType)
      ? q.categoryType
      : "dsa",
    subject: String(q.subject || q.category || "").slice(0, 80),
    difficulty: String(q.difficulty || "medium").toLowerCase(),
    promptText: String(q.promptText || q.description || q.expectedFocus || "").slice(0, 3000),
    expectedFocus: String(q.expectedFocus || "").slice(0, 1000),
  }));
}

function sanitizeRounds(rawRounds) {
  if (!Array.isArray(rawRounds)) return [];
  return rawRounds.slice(0, 8).map((r, idx) => ({
    id: String(r.id || `round_${idx + 1}`),
    title: String(r.title || `Round ${idx + 1}`).trim().slice(0, 100),
    type: ["dsa", "hr", "technical", "project"].includes(r.type) ? r.type : "dsa",
    durationMinutes: Math.min(180, Math.max(1, Number(r.durationMinutes) || 15)),
    questions: sanitizeQuestions(r.questions),
  }));
}

export async function createSession(req, res) {
  try {
    const rawProblem = req.body?.problem;
    const problemId = typeof req.body?.problemId === "string" ? req.body.problemId.trim() : "";
    const difficulty = req.body?.difficulty || "medium";
    const rawVisibility = req.body?.visibility;
    const rawLanguage = req.body?.language;
    const initialCode = typeof req.body?.initialCode === "string" ? req.body.initialCode : "";

    const interviewType = ["dsa", "hr", "technical", "mixed"].includes(req.body?.interviewType)
      ? req.body.interviewType
      : "dsa";
    const questions = sanitizeQuestions(req.body?.questions);
    const rounds = sanitizeRounds(req.body?.rounds);
    const totalDurationMinutes = Math.min(
      240,
      Math.max(5, Number(req.body?.totalDurationMinutes) || 45)
    );
    const instructions =
      typeof req.body?.instructions === "string"
        ? req.body.instructions.trim().slice(0, 2000)
        : "";
    const scheduledFor = req.body?.scheduledFor ? new Date(req.body.scheduledFor) : null;
    if (scheduledFor && Number.isNaN(scheduledFor.getTime())) {
      return res.status(400).json({ message: "Invalid scheduled date" });
    }

    const rawInviteeEmail =
      typeof req.body?.inviteeEmail === "string"
        ? req.body.inviteeEmail.toLowerCase().trim()
        : "";

    if (rawInviteeEmail && !EMAIL_REGEX.test(rawInviteeEmail)) {
      return res.status(400).json({ message: "Invalid participant email format" });
    }

    if (rawInviteeEmail && rawInviteeEmail === (req.user.email || "").toLowerCase().trim()) {
      return res.status(400).json({ message: "You cannot invite your own email address" });
    }

    const userId = req.user._id;
    const clerkId = req.user.clerkId;
    const problem =
      typeof rawProblem === "string" && rawProblem.trim()
        ? rawProblem.trim().slice(0, 100)
        : questions[0]?.title?.slice(0, 100) ||
          `${interviewType.toUpperCase()} Mock Interview`;

    if (problem.length < 3) {
      return res.status(400).json({
        message: "Interview title or question must be at least 3 characters",
      });
    }

    const normalizedDiff = String(difficulty).toLowerCase().trim();
    if (!["easy", "medium", "hard"].includes(normalizedDiff)) {
      return res.status(400).json({ message: "Invalid difficulty value" });
    }

    const visibility = rawInviteeEmail || rawVisibility === "private" ? "private" : "public";
    const language = ["javascript", "python", "java"].includes(rawLanguage)
      ? rawLanguage
      : "javascript";

    const inviteCode = crypto.randomBytes(6).toString("hex");
    const callId = `session_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

    let initialYjsState = null;
    if (initialCode) {
      const doc = new Y.Doc();
      doc.getText("monaco").insert(0, initialCode.replace(/\r\n/g, "\n"));
      initialYjsState = Buffer.from(Y.encodeStateAsUpdate(doc));
    }

    const session = await Session.create({
      problem,
      problemId,
      difficulty: normalizedDiff,
      interviewType,
      questions,
      rounds,
      totalDurationMinutes,
      instructions,
      scheduledFor,
      visibility,
      inviteCode,
      invitedEmail: rawInviteeEmail,
      invitationStatus: rawInviteeEmail ? "pending" : "none",
      language,
      status: "waiting",
      yjsState: initialYjsState,
      host: userId,
      callId,
      timeline: [
        {
          event: "session_created",
          actorName: req.user.name,
          actorRole: "host",
          detail: rawInviteeEmail
            ? `Created private ${interviewType.toUpperCase()} invitation`
            : `Created ${visibility} ${interviewType.toUpperCase()} room`,
          timestamp: new Date(),
        },
      ],
    });

    try {
      await streamClient.video.call("default", callId).getOrCreate({
        data: {
          created_by_id: clerkId,
          custom: {
            problem,
            interviewType,
            difficulty: normalizedDiff,
            sessionId: session._id.toString(),
          },
        },
      });

      const channel = chatClient.channel("messaging", callId, {
        name: `${problem} Session`,
        created_by_id: clerkId,
        members: [clerkId],
      });

      await channel.create();
    } catch (streamError) {
      await Session.findByIdAndDelete(session._id).catch(() => {});
      console.error("Stream setup failed in createSession:", streamError.message);
      return res.status(502).json({
        message: "Unable to initialize video/chat room. Please try again.",
      });
    }

    // Create private invitation record without exposing whether email is registered
    if (rawInviteeEmail) {
      const matchedUser = await User.findOne({ email: rawInviteeEmail }).select("_id").lean();
      await InterviewInvitation.create({
        sessionId: session._id,
        inviterId: userId,
        inviteeEmail: rawInviteeEmail,
        inviteeUserId: matchedUser?._id || null,
        token: inviteCode,
        status: "pending",
      });

      const inviteUrl = `${ENV.CLIENT_URL}/session/${session._id}?invite=${encodeURIComponent(inviteCode)}`;
      await sendInvitationEmail({
        toEmail: rawInviteeEmail,
        inviterName: req.user.name,
        problemTitle: problem,
        interviewType,
        inviteUrl,
      });
    }

    const populated = await Session.findById(session._id).populate(
      "host",
      "name profileImage clerkId"
    );

    res.status(201).json({ session: sanitizeSessionForUser(populated, userId) });
  } catch (error) {
    console.error("Error in createSession controller:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

export async function getActiveSessions(req, res) {
  try {
    const sessions = await Session.find({
      status: { $in: ["waiting", "active"] },
      visibility: "public",
    })
      .select("-yjsState -interviewerNotes")
      .populate("host", "name profileImage clerkId")
      .populate("participant", "name profileImage clerkId")
      .sort({ createdAt: -1 })
      .limit(30)
      .lean();

    res.status(200).json({ sessions });
  } catch (error) {
    console.error("Error in getActiveSessions controller:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

export async function getMySessions(req, res) {
  try {
    const userId = req.user._id;

    const sessions = await Session.find({
      $or: [{ host: userId }, { participant: userId }],
    })
      .select("-yjsState")
      .populate("host", "name profileImage clerkId")
      .populate("participant", "name profileImage clerkId")
      .sort({ createdAt: -1 })
      .limit(50);

    res.status(200).json({
      sessions: sessions.map((s) => sanitizeSessionForUser(s, userId)),
    });
  } catch (error) {
    console.error("Error in getMySessions controller:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

export async function getMyRecentSessions(req, res) {
  try {
    const userId = req.user._id;

    const sessions = await Session.find({
      status: { $in: ["completed", "cancelled"] },
      $or: [{ host: userId }, { participant: userId }],
    })
      .select("-yjsState")
      .populate("host", "name profileImage clerkId")
      .populate("participant", "name profileImage clerkId")
      .sort({ createdAt: -1 })
      .limit(20);

    res.status(200).json({
      sessions: sessions.map((s) => sanitizeSessionForUser(s, userId)),
    });
  } catch (error) {
    console.error("Error in getMyRecentSessions controller:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

async function findSessionByIdentifier(identifier) {
  if (mongoose.Types.ObjectId.isValid(identifier)) {
    return Session.findById(identifier)
      .select("-yjsState")
      .populate("host", "name profileImage clerkId")
      .populate("participant", "name profileImage clerkId");
  }
  return Session.findOne({ inviteCode: identifier })
    .select("-yjsState")
    .populate("host", "name profileImage clerkId")
    .populate("participant", "name profileImage clerkId");
}

function canUserAccessPrivateSession(session, user, inviteCode, identifier) {
  const userId = user._id.toString();
  const isHost = session.host?._id?.toString() === userId || session.host?.toString() === userId;
  const isParticipant =
    session.participant?._id?.toString() === userId ||
    session.participant?.toString() === userId;

  if (isHost || isParticipant) return true;

  // If this session was specifically invited to an email, enforce email match
  if (session.invitedEmail) {
    const userEmail = (user.email || "").toLowerCase().trim();
    if (!userEmail || userEmail !== session.invitedEmail.toLowerCase().trim()) {
      return false;
    }
  }

  const matchesInvite =
    (inviteCode && inviteCode === session.inviteCode) ||
    identifier === session.inviteCode;

  return Boolean(matchesInvite);
}

export async function getSessionById(req, res) {
  try {
    const { id } = req.params;
    const inviteCode = typeof req.query?.inviteCode === "string" ? req.query.inviteCode.trim() : "";

    const session = await findSessionByIdentifier(id);
    if (!session) return res.status(404).json({ message: "Session not found" });

    if (session.visibility === "private" && !canUserAccessPrivateSession(session, req.user, inviteCode, id)) {
      return res.status(403).json({
        message: "Access denied. Only authorized invited participants can access this private session.",
      });
    }

    res.status(200).json({ session: sanitizeSessionForUser(session, req.user._id) });
  } catch (error) {
    console.error("Error in getSessionById controller:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

export async function joinSession(req, res) {
  try {
    const { id } = req.params;
    const inviteCode =
      typeof req.body?.inviteCode === "string"
        ? req.body.inviteCode.trim()
        : typeof req.query?.inviteCode === "string"
          ? req.query.inviteCode.trim()
          : "";

    const userId = req.user._id;
    const clerkId = req.user.clerkId;

    const existing = mongoose.Types.ObjectId.isValid(id)
      ? await Session.findById(id).select("-yjsState")
      : await Session.findOne({ inviteCode: id }).select("-yjsState");

    if (!existing) return res.status(404).json({ message: "Session not found" });

    if (existing.status === "completed" || existing.status === "cancelled") {
      return res
        .status(400)
        .json({ message: `Cannot join a ${existing.status} session` });
    }

    if (existing.host.toString() === userId.toString()) {
      return res
        .status(400)
        .json({ message: "Host cannot join their own session as participant" });
    }

    if (existing.participant && existing.participant.toString() === userId.toString()) {
      const populated = await Session.findById(existing._id)
        .select("-yjsState")
        .populate("host", "name profileImage clerkId")
        .populate("participant", "name profileImage clerkId");
      return res.status(200).json({ session: sanitizeSessionForUser(populated, userId) });
    }

    if (existing.visibility === "private" && !canUserAccessPrivateSession(existing, req.user, inviteCode, id)) {
      return res.status(403).json({
        message: "Unauthorized: this private invitation is restricted to the invited email.",
      });
    }

    const updated = await Session.findOneAndUpdate(
      {
        _id: existing._id,
        status: { $in: ["waiting", "active"] },
        participant: null,
        host: { $ne: userId },
      },
      {
        $set: {
          participant: userId,
          ...(existing.invitedEmail ? { invitationStatus: "accepted" } : {}),
        },
        $push: {
          timeline: {
            event: "participant_joined",
            actorName: req.user.name,
            actorRole: "participant",
            detail: `${req.user.name} joined the interview room`,
            timestamp: new Date(),
          },
        },
      },
      { new: true }
    )
      .select("-yjsState")
      .populate("host", "name profileImage clerkId")
      .populate("participant", "name profileImage clerkId");

    if (!updated) {
      return res.status(409).json({ message: "Session is full" });
    }

    if (existing.invitedEmail) {
      await InterviewInvitation.updateMany(
        { sessionId: updated._id, status: "pending" },
        { $set: { status: "accepted", inviteeUserId: userId, respondedAt: new Date() } }
      );
    }

    try {
      const channel = chatClient.channel("messaging", updated.callId);
      await channel.addMembers([clerkId]);
    } catch (chatErr) {
      console.warn("Stream chat addMembers warning:", chatErr.message);
    }

    const sanitized = sanitizeSessionForUser(updated, userId);
    emitRoomEvent(updated._id.toString(), "room:session-update", {
      participant: updated.participant,
      invitationStatus: updated.invitationStatus,
      timeline: updated.timeline,
    });

    res.status(200).json({ session: sanitized });
  } catch (error) {
    console.error("Error in joinSession controller:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

export async function startSession(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid session ID" });
    }

    const session = await Session.findById(id).select("-yjsState");
    if (!session) return res.status(404).json({ message: "Session not found" });

    if (session.host.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Only the host can start the interview" });
    }

    if (session.status === "completed" || session.status === "cancelled") {
      return res.status(400).json({ message: `Session is already ${session.status}` });
    }

    // Do not automatically start an interview before the invited participant accepts
    if (session.invitedEmail && session.invitationStatus !== "accepted" && !session.participant) {
      return res.status(400).json({
        message: "Cannot start interview before the invited participant accepts the invitation.",
      });
    }

    if (session.status === "active") {
      const populated = await Session.findById(id)
        .select("-yjsState")
        .populate("host", "name profileImage clerkId")
        .populate("participant", "name profileImage clerkId");
      return res.json({ session: sanitizeSessionForUser(populated, req.user._id) });
    }

    const now = new Date();
    session.status = "active";
    session.startedAt = now;
    session.roundStartedAt = now;
    session.timeline.push({
      event: "interview_started",
      actorName: req.user.name,
      actorRole: "host",
      detail: "Interview timer started",
      timestamp: now,
    });
    await session.save();

    const populated = await Session.findById(id)
      .select("-yjsState")
      .populate("host", "name profileImage clerkId")
      .populate("participant", "name profileImage clerkId");

    emitRoomEvent(id, "room:status", {
      status: "active",
      startedAt: now,
      roundStartedAt: now,
      timeline: populated.timeline,
    });

    res.json({ session: sanitizeSessionForUser(populated, req.user._id) });
  } catch (error) {
    console.error("Error in startSession:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

async function cleanupStreamResources(callId) {
  if (!callId) return;
  try {
    const call = streamClient.video.call("default", callId);
    await call.delete({ hard: true });
  } catch (err) {
    console.warn("Stream call delete warning:", err.message);
  }
  try {
    const channel = chatClient.channel("messaging", callId);
    await channel.delete();
  } catch (err) {
    console.warn("Stream channel delete warning:", err.message);
  }
}

export async function endSession(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid session ID" });
    }

    const userId = req.user._id;
    const session = await Session.findById(id).select("-yjsState");

    if (!session) return res.status(404).json({ message: "Session not found" });

    if (session.host.toString() !== userId.toString()) {
      return res.status(403).json({ message: "Only the host can end the session" });
    }

    if (session.status === "completed" || session.status === "cancelled") {
      return res.status(200).json({
        session: sanitizeSessionForUser(session, userId),
        message: `Session already ${session.status}`,
      });
    }

    await cleanupStreamResources(session.callId);

    const now = new Date();
    const startRef = session.startedAt || session.createdAt;
    const durationSeconds = startRef
      ? Math.max(0, Math.floor((now.getTime() - new Date(startRef).getTime()) / 1000))
      : 0;

    session.status = "completed";
    session.endedAt = now;
    session.durationSeconds = durationSeconds;
    session.timeline.push({
      event: "session_completed",
      actorName: req.user.name,
      actorRole: "host",
      detail: `Session ended after ${Math.floor(durationSeconds / 60)}m ${durationSeconds % 60}s`,
      timestamp: now,
    });
    await session.save();

    emitRoomEvent(id, "room:status", {
      status: "completed",
      endedAt: now,
      durationSeconds,
      timeline: session.timeline,
    });

    res.status(200).json({
      session: sanitizeSessionForUser(session, userId),
      message: "Session ended successfully",
    });
  } catch (error) {
    console.error("Error in endSession controller:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

export async function cancelSession(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid session ID" });
    }

    const userId = req.user._id;
    const session = await Session.findById(id).select("-yjsState");
    if (!session) return res.status(404).json({ message: "Session not found" });

    if (session.host.toString() !== userId.toString()) {
      return res.status(403).json({ message: "Only the host can cancel the session" });
    }

    if (session.status === "completed" || session.status === "cancelled") {
      return res.json({ session: sanitizeSessionForUser(session, userId) });
    }

    await cleanupStreamResources(session.callId);
    await InterviewInvitation.updateMany(
      { sessionId: session._id, status: "pending" },
      { $set: { status: "cancelled", respondedAt: new Date() } }
    );

    const now = new Date();
    session.status = "cancelled";
    session.endedAt = now;
    session.timeline.push({
      event: "session_cancelled",
      actorName: req.user.name,
      actorRole: "host",
      detail: "Session cancelled by host",
      timestamp: now,
    });
    await session.save();

    emitRoomEvent(id, "room:status", {
      status: "cancelled",
      endedAt: now,
      timeline: session.timeline,
    });

    res.json({ session: sanitizeSessionForUser(session, userId), message: "Session cancelled" });
  } catch (error) {
    console.error("Error in cancelSession controller:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

export async function updatePrivateNotes(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid session ID" });
    }

    const notes = typeof req.body?.notes === "string" ? req.body.notes.slice(0, 20000) : "";

    const session = await Session.findById(id).select("-yjsState");
    if (!session) return res.status(404).json({ message: "Session not found" });

    if (session.host.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Only the host can edit private interviewer notes" });
    }

    session.interviewerNotes = notes;
    await session.save();

    res.json({ success: true, interviewerNotes: session.interviewerNotes });
  } catch (error) {
    console.error("Error in updatePrivateNotes:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}
