import { useCallback, useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import * as Y from "yjs";
import { useAuth } from "@clerk/react";

function getSocketBaseUrl() {
  const apiUrl = import.meta.env.VITE_API_URL?.trim() || "http://localhost:5000/api";
  return apiUrl.replace(/\/api\/?$/, "");
}

export function useCollabSession({ sessionId, inviteCode, initialCode, enabled = true }) {
  const { getToken } = useAuth();

  const [ydoc] = useState(() => new Y.Doc());
  const [connectionStatus, setConnectionStatus] = useState("connecting"); // connecting | connected | reconnecting | disconnected | error
  const [joinError, setJoinError] = useState("");
  const [myRole, setMyRole] = useState(null);
  const [myColor, setMyColor] = useState("#9A87E8");
  const [onlineParticipants, setOnlineParticipants] = useState([]);
  const [remoteAwareness, setRemoteAwareness] = useState({});
  const [typingUsers, setTypingUsers] = useState({});
  const [syncedLanguage, setSyncedLanguage] = useState(null);
  const [customTestCases, setCustomTestCases] = useState([]);
  const [syncedExecution, setSyncedExecution] = useState(null);
  const [roomStatus, setRoomStatus] = useState(null);
  const [startedAt, setStartedAt] = useState(null);
  const [roundStartedAt, setRoundStartedAt] = useState(null);
  const [currentRoundIndex, setCurrentRoundIndex] = useState(0);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [hints, setHints] = useState([]);
  const [chatMessages, setChatMessages] = useState([]);
  const [timelineEvents, setTimelineEvents] = useState([]);

  const socketRef = useRef(null);
  const typingTimerRef = useRef(null);
  const initialCodeRef = useRef(initialCode);

  useEffect(() => {
    initialCodeRef.current = initialCode;
  }, [initialCode]);

  useEffect(() => {
    if (!enabled || !sessionId) return;

    let active = true;
    const socket = io(getSocketBaseUrl(), {
      autoConnect: false,
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      auth: async (cb) => {
        try {
          const token = await getToken();
          cb({ token });
        } catch {
          cb({ token: "" });
        }
      },
    });

    socketRef.current = socket;

    const joinRoom = () => {
      socket.emit(
        "room:join",
        {
          sessionId,
          inviteCode: inviteCode || "",
          initialCode: initialCodeRef.current || "",
        },
        (res) => {
          if (!active) return;
          if (!res?.ok) {
            setJoinError(res?.message || "Unable to join collaborative session");
            setConnectionStatus("error");
            return;
          }

          setJoinError("");
          setConnectionStatus("connected");
          setMyRole(res.role);
          setMyColor(res.color || "#9A87E8");
          if (res.language) setSyncedLanguage(res.language);
          if (Array.isArray(res.customTestCases)) setCustomTestCases(res.customTestCases);
          if (res.lastExecution) setSyncedExecution(res.lastExecution);
          if (res.status) setRoomStatus(res.status);
          if (res.startedAt) setStartedAt(res.startedAt);
          if (res.roundStartedAt) setRoundStartedAt(res.roundStartedAt);
          if (typeof res.currentRoundIndex === "number") {
            setCurrentRoundIndex(res.currentRoundIndex);
          }
          if (typeof res.currentQuestionIndex === "number") {
            setCurrentQuestionIndex(res.currentQuestionIndex);
          }
          if (Array.isArray(res.participants)) setOnlineParticipants(res.participants);

          if (res.yjsUpdate && res.yjsUpdate.length > 0) {
            Y.applyUpdate(ydoc, new Uint8Array(res.yjsUpdate), "remote");
          }
        }
      );
    };

    socket.on("connect", () => {
      if (!active) return;
      joinRoom();
    });

    socket.io.on("reconnect_attempt", () => {
      if (active) setConnectionStatus("reconnecting");
    });

    socket.on("disconnect", () => {
      if (active) setConnectionStatus("disconnected");
    });

    socket.on("connect_error", (err) => {
      if (!active) return;
      setConnectionStatus("error");
      setJoinError(err?.message || "Real-time connection failed");
    });

    socket.on("yjs:update", ({ update } = {}) => {
      if (!active || !update) return;
      try {
        Y.applyUpdate(ydoc, new Uint8Array(update), "remote");
      } catch (err) {
        console.error("Failed to apply remote Yjs update:", err);
      }
    });

    socket.on("yjs:awareness", ({ userId, name, role, color, awareness } = {}) => {
      if (!active || !userId) return;
      setRemoteAwareness((prev) => ({
        ...prev,
        [userId]: { userId, name, role, color, awareness, updatedAt: Date.now() },
      }));
    });

    socket.on("presence:update", ({ participants } = {}) => {
      if (!active || !Array.isArray(participants)) return;
      setOnlineParticipants(participants);
      const onlineIds = new Set(participants.map((p) => p.userId));
      setRemoteAwareness((prev) => {
        const next = {};
        for (const [uid, entry] of Object.entries(prev)) {
          if (onlineIds.has(uid)) next[uid] = entry;
        }
        return next;
      });
    });

    socket.on("room:typing", ({ userId, name, role, isTyping } = {}) => {
      if (!active || !userId) return;
      setTypingUsers((prev) => {
        const next = { ...prev };
        if (isTyping) {
          next[userId] = { name, role };
        } else {
          delete next[userId];
        }
        return next;
      });
    });

    socket.on("room:language", ({ language } = {}) => {
      if (active && language) setSyncedLanguage(language);
    });

    socket.on("room:test-cases", ({ customTestCases: nextCases } = {}) => {
      if (active && Array.isArray(nextCases)) setCustomTestCases(nextCases);
    });

    socket.on("room:execution-result", (result) => {
      if (active && result) setSyncedExecution(result);
    });

    socket.on("room:status", ({ status, startedAt: sAt, roundStartedAt: rAt, timeline } = {}) => {
      if (!active) return;
      if (status) setRoomStatus(status);
      if (sAt) setStartedAt(sAt);
      if (rAt) setRoundStartedAt(rAt);
      if (Array.isArray(timeline)) setTimelineEvents(timeline);
    });

    socket.on("room:navigate", ({ currentRoundIndex: rIdx, currentQuestionIndex: qIdx, roundStartedAt: rAt, timeline } = {}) => {
      if (!active) return;
      if (typeof rIdx === "number") setCurrentRoundIndex(rIdx);
      if (typeof qIdx === "number") setCurrentQuestionIndex(qIdx);
      if (rAt) setRoundStartedAt(rAt);
      if (Array.isArray(timeline)) setTimelineEvents(timeline);
    });

    socket.on("room:hint", (hint) => {
      if (active && hint) {
        setHints((prev) => [...prev.slice(-19), hint]);
      }
    });

    socket.on("room:session-update", ({ timeline } = {}) => {
      if (active && Array.isArray(timeline)) setTimelineEvents(timeline);
    });

    socket.on("room:chat", (msg) => {
      if (active && msg) {
        setChatMessages((prev) => [...prev.slice(-99), msg]);
      }
    });

    // Forward local Yjs incremental updates to server
    const handleYjsUpdate = (update, origin) => {
      if (origin === "remote") return;
      if (socket.connected) {
        socket.emit("yjs:update", {
          sessionId,
          update: Array.from(update),
        });
      }
    };
    ydoc.on("update", handleYjsUpdate);

    socket.connect();

    return () => {
      active = false;
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
      ydoc.off("update", handleYjsUpdate);
      socket.disconnect();
      socketRef.current = null;
    };
  }, [enabled, sessionId, inviteCode, getToken, ydoc]);

  const sendAwareness = useCallback(
    (awareness) => {
      if (socketRef.current?.connected && sessionId) {
        socketRef.current.emit("yjs:awareness", { sessionId, awareness });
      }
    },
    [sessionId]
  );

  const notifyTyping = useCallback(() => {
    if (!socketRef.current?.connected || !sessionId) return;
    socketRef.current.emit("room:typing", { sessionId, isTyping: true });

    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      if (socketRef.current?.connected) {
        socketRef.current.emit("room:typing", { sessionId, isTyping: false });
      }
    }, 1500);
  }, [sessionId]);

  const changeLanguage = useCallback(
    (language) => {
      setSyncedLanguage(language);
      if (socketRef.current?.connected && sessionId) {
        socketRef.current.emit("room:language", { sessionId, language });
      }
    },
    [sessionId]
  );

  const resetSharedCode = useCallback(
    (code) => {
      if (socketRef.current?.connected && sessionId) {
        socketRef.current.emit("room:reset-code", { sessionId, code });
      }
    },
    [sessionId]
  );

  const updateCustomTestCases = useCallback(
    (nextCases) => {
      setCustomTestCases(nextCases);
      if (socketRef.current?.connected && sessionId) {
        socketRef.current.emit("room:test-cases", {
          sessionId,
          customTestCases: nextCases,
        });
      }
    },
    [sessionId]
  );

  const sendChatMessage = useCallback(
    (text) => {
      if (socketRef.current?.connected && sessionId) {
        socketRef.current.emit("room:chat", { sessionId, text });
      }
    },
    [sessionId]
  );

  const navigateRoom = useCallback(
    (nextRoundIndex, nextQuestionIndex) => {
      if (socketRef.current?.connected && sessionId) {
        socketRef.current.emit("room:navigate", {
          sessionId,
          currentRoundIndex: nextRoundIndex,
          currentQuestionIndex: nextQuestionIndex,
        });
      }
    },
    [sessionId]
  );

  const sendHint = useCallback(
    (text) => {
      if (socketRef.current?.connected && sessionId && text?.trim()) {
        socketRef.current.emit("room:hint", { sessionId, text: text.trim() });
      }
    },
    [sessionId]
  );

  return {
    ydoc,
    yText: ydoc.getText("monaco"),
    answerText: ydoc.getText("answer"),
    connectionStatus,
    joinError,
    myRole,
    myColor,
    onlineParticipants,
    remoteAwareness,
    typingUsers,
    syncedLanguage,
    customTestCases,
    syncedExecution,
    roomStatus,
    startedAt,
    roundStartedAt,
    currentRoundIndex,
    currentQuestionIndex,
    hints,
    chatMessages,
    timelineEvents,
    sendAwareness,
    notifyTyping,
    changeLanguage,
    resetSharedCode,
    updateCustomTestCases,
    sendChatMessage,
    navigateRoom,
    sendHint,
  };
}
