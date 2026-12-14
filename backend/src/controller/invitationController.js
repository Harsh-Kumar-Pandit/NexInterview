import mongoose from "mongoose";
import InterviewInvitation from "../models/InterviewInvitation.js";
import Session from "../models/Session.js";
import { chatClient } from "../lib/stream.js";
import { emitRoomEvent } from "../lib/collabSocket.js";

function isInviteeMatch(invitation, user) {
  const userEmail = (user.email || "").toLowerCase().trim();
  const invEmail = (invitation.inviteeEmail || "").toLowerCase().trim();
  const byEmail = Boolean(userEmail && invEmail && userEmail === invEmail);
  const byId = Boolean(
    invitation.inviteeUserId &&
      invitation.inviteeUserId.toString() === user._id.toString()
  );
  return byEmail || byId;
}

export async function getMyInvitations(req, res) {
  try {
    const userEmail = (req.user.email || "").toLowerCase().trim();
    const conditions = [{ inviteeUserId: req.user._id }];
    if (userEmail) {
      conditions.push({ inviteeEmail: userEmail });
    }

    const invitations = await InterviewInvitation.find({ $or: conditions })
      .populate("inviterId", "name profileImage")
      .populate(
        "sessionId",
        "problem interviewType difficulty totalDurationMinutes status scheduledFor inviteCode visibility createdAt"
      )
      .sort({ createdAt: -1 })
      .limit(30)
      .lean();

    res.json({ invitations });
  } catch (error) {
    console.error("Error in getMyInvitations:", error.message);
    res.status(500).json({ message: "Failed to load invitations" });
  }
}

export async function acceptInvitation(req, res) {
  try {
    const { invitationId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(invitationId)) {
      return res.status(400).json({ message: "Invalid invitation ID" });
    }

    const invitation = await InterviewInvitation.findById(invitationId);
    if (!invitation) {
      return res.status(404).json({ message: "Invitation not found" });
    }

    if (!isInviteeMatch(invitation, req.user)) {
      return res.status(403).json({
        message: "This private invitation was issued to a different account.",
      });
    }

    if (invitation.status === "rejected" || invitation.status === "cancelled") {
      return res
        .status(400)
        .json({ message: `Invitation has already been ${invitation.status}` });
    }

    const session = await Session.findById(invitation.sessionId).select("-yjsState");
    if (!session) {
      return res.status(404).json({ message: "Interview session no longer exists" });
    }

    if (session.status === "completed" || session.status === "cancelled") {
      return res
        .status(400)
        .json({ message: `Interview session is already ${session.status}` });
    }

    if (session.host.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: "Host cannot accept their own invitation" });
    }

    const updatedSession = await Session.findOneAndUpdate(
      {
        _id: session._id,
        status: { $in: ["waiting", "active"] },
        $or: [{ participant: null }, { participant: req.user._id }],
      },
      {
        $set: {
          participant: req.user._id,
          invitationStatus: "accepted",
        },
        $push: {
          timeline: {
            event: "invitation_accepted",
            actorName: req.user.name,
            actorRole: "participant",
            detail: `${req.user.name} accepted the private invitation`,
            timestamp: new Date(),
          },
        },
      },
      { new: true }
    )
      .select("-yjsState -interviewerNotes")
      .populate("host", "name profileImage clerkId")
      .populate("participant", "name profileImage clerkId");

    if (!updatedSession) {
      return res.status(409).json({ message: "Session already has a participant" });
    }

    invitation.status = "accepted";
    invitation.inviteeUserId = req.user._id;
    invitation.respondedAt = new Date();
    await invitation.save();

    if (updatedSession.callId) {
      try {
        const channel = chatClient.channel("messaging", updatedSession.callId);
        await channel.addMembers([req.user.clerkId]);
      } catch (chatErr) {
        console.warn("Stream chat addMembers warning:", chatErr.message);
      }
    }

    emitRoomEvent(updatedSession._id.toString(), "room:session-update", {
      participant: updatedSession.participant,
      invitationStatus: "accepted",
      timeline: updatedSession.timeline,
    });

    res.json({ invitation, session: updatedSession });
  } catch (error) {
    console.error("Error in acceptInvitation:", error.message);
    res.status(500).json({ message: "Failed to accept invitation" });
  }
}

export async function rejectInvitation(req, res) {
  try {
    const { invitationId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(invitationId)) {
      return res.status(400).json({ message: "Invalid invitation ID" });
    }

    const invitation = await InterviewInvitation.findById(invitationId);
    if (!invitation) {
      return res.status(404).json({ message: "Invitation not found" });
    }

    if (!isInviteeMatch(invitation, req.user)) {
      return res.status(403).json({
        message: "This private invitation was issued to a different account.",
      });
    }

    if (invitation.status !== "pending") {
      return res
        .status(400)
        .json({ message: `Invitation has already been ${invitation.status}` });
    }

    invitation.status = "rejected";
    invitation.inviteeUserId = req.user._id;
    invitation.respondedAt = new Date();
    await invitation.save();

    await Session.findByIdAndUpdate(invitation.sessionId, {
      $set: { invitationStatus: "rejected" },
      $push: {
        timeline: {
          event: "invitation_rejected",
          actorName: req.user.name,
          actorRole: "participant",
          detail: "Invited participant declined the invitation",
          timestamp: new Date(),
        },
      },
    });

    emitRoomEvent(invitation.sessionId.toString(), "room:session-update", {
      invitationStatus: "rejected",
    });

    res.json({ invitation, message: "Invitation declined" });
  } catch (error) {
    console.error("Error in rejectInvitation:", error.message);
    res.status(500).json({ message: "Failed to reject invitation" });
  }
}
