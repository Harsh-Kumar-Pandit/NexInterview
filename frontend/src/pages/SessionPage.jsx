import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router";
import { useUser } from "@clerk/react";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import { StreamCall, StreamVideo } from "@stream-io/video-react-sdk";
import {
  CheckCircle2Icon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ClockIcon,
  CopyIcon,
  CpuIcon,
  FileTextIcon,
  HistoryIcon,
  LightbulbIcon,
  Loader2Icon,
  LockIcon,
  LogOutIcon,
  MessageSquareIcon,
  PlayIcon,
  SendIcon,
  ShieldAlertIcon,
  UsersIcon,
  VideoIcon,
  WifiIcon,
  XCircleIcon,
} from "lucide-react";
import toast from "react-hot-toast";
import AppNavbar from "../components/Navbar/AppNavbar";
import CodeEditor from "../components/CodeEditor/CodeEditor";
import OutputPanel from "../components/OutputPanel/OutputPanel";
import VideoCallUI from "../components/VideoCall/VideCallUi";
import AiInterviewerPanel from "../components/Interview/AiInterviewerPanel";
import EvaluationPanel from "../components/Interview/EvaluationPanel";
import CustomTestCasesPanel from "../components/Interview/CustomTestCasesPanel";
import ConfirmModal from "../components/ui/ConfirmModal";
import { Button } from "../components/ui/Button";
import { DifficultyBadge, StatusBadge } from "../components/ui/Badge";
import {
  checkIfTestsPassed,
  LANGUAGE_CONFIG,
  PROBLEMS,
} from "../data/problems";
import { HR_QUESTIONS } from "../data/hrQuestions";
import { TECH_QUESTIONS } from "../data/techQuestions";
import { executeCode } from "../lib/piston";
import { sessionApi } from "../api/sessions";
import {
  applyRemoteCursorDecorations,
  bindYjsToMonaco,
} from "../lib/yjsMonacoBinding";
import { useCollabSession } from "../hooks/useCollabSession";
import { useProblems } from "../hooks/usePractice";
import { useMediaQuery } from "../hooks/useMediaQuery";
import useStreamClient from "../hooks/useStreamClient";
import {
  useCancelSession,
  useEndSession,
  useJoinSession,
  useSessionById,
  useStartSession,
} from "../hooks/useSessions";

function formatDuration(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export default function SessionPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const inviteCode = searchParams.get("invite") || "";
  const { user } = useUser();

  const [leftTab, setLeftTab] = useState("problem"); // problem | tests | timeline
  const [rightTab, setRightTab] = useState("room"); // room | ai | notes | evaluation
  const [mobileTab, setMobileTab] = useState("editor"); // problem | editor | room
  const [showVideoPane, setShowVideoPane] = useState(false);

  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [localOutput, setLocalOutput] = useState(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [showEndModal, setShowEndModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [chatDraft, setChatDraft] = useState("");
  const [hintDraft, setHintDraft] = useState("");
  const [answerDraft, setAnswerDraft] = useState("");
  const [roundElapsedSeconds, setRoundElapsedSeconds] = useState(0);
  const [privateNotes, setPrivateNotes] = useState("");
  const [savingNotes, setSavingNotes] = useState(false);
  const [notesSavedAt, setNotesSavedAt] = useState(null);
  const isDesktop = useMediaQuery("(min-width: 1024px)");

  const editorRef = useRef(null);
  const monacoRef = useRef(null);
  const bindingCleanupRef = useRef(null);
  const cursorDecsRef = useRef([]);
  const notesHydratedRef = useRef(false);

  const {
    data: sessionData,
    isLoading: loadingSession,
    isError: sessionError,
    error: sessionFetchError,
    refetch,
  } = useSessionById(id, inviteCode);

  const joinSessionMutation = useJoinSession();
  const startSessionMutation = useStartSession();
  const endSessionMutation = useEndSession();
  const cancelSessionMutation = useCancelSession();

  const session = sessionData?.session;
  const sessionId = session?._id || id;

  const isHost = Boolean(session?.host?.clerkId && session.host.clerkId === user?.id);
  const isParticipant = Boolean(
    session?.participant?.clerkId && session.participant.clerkId === user?.id
  );
  const isMember = isHost || isParticipant;

  const { data: problemsData } = useProblems();
  const problemsById = useMemo(() => {
    const map = { ...PROBLEMS };
    for (const p of problemsData?.problems || []) {
      map[p.id] = p;
    }
    return map;
  }, [problemsData]);

  const problemData = useMemo(() => {
    if (!session) return null;
    if (session.problemId && problemsById[session.problemId]) {
      return problemsById[session.problemId];
    }
    return Object.values(problemsById).find((p) => p.title === session.problem) || null;
  }, [session, problemsById]);

  const initialStarterCode =
    problemData?.starterCode?.[session?.language || "javascript"] ||
    "// Start coding collaboratively...\n";

  // Collaborative Yjs + Socket.IO session
  const {
    ydoc,
    yText,
    answerText,
    connectionStatus,
    joinError,
    onlineParticipants,
    remoteAwareness,
    typingUsers,
    syncedLanguage,
    customTestCases,
    syncedExecution,
    roomStatus,
    startedAt: socketStartedAt,
    roundStartedAt: socketRoundStartedAt,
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
  } = useCollabSession({
    sessionId: session?._id,
    inviteCode,
    initialCode: initialStarterCode,
    enabled: Boolean(session?._id && isMember),
  });

  const interviewType = session?.interviewType || "dsa";
  const hasRounds =
    interviewType === "mixed" && Array.isArray(session?.rounds) && session.rounds.length > 0;
  const activeRound = useMemo(() => {
    if (!hasRounds) return null;
    return session.rounds[currentRoundIndex] || session.rounds[0];
  }, [hasRounds, session, currentRoundIndex]);

  const activeQuestions = useMemo(() => {
    if (activeRound?.questions?.length > 0) return activeRound.questions;
    return session?.questions || [];
  }, [activeRound, session]);

  const activeQuestion =
    activeQuestions[currentQuestionIndex] || activeQuestions[0] || null;
  const activeWorkspaceType =
    activeRound?.type || (interviewType === "mixed" ? "dsa" : interviewType);

  const activeProblemData = useMemo(() => {
    if (activeWorkspaceType !== "dsa") return problemData;
    if (activeQuestion?.questionId && problemsById[activeQuestion.questionId]) {
      return problemsById[activeQuestion.questionId];
    }
    return problemData;
  }, [activeWorkspaceType, activeQuestion, problemData, problemsById]);

  const hrQuestionDetail = useMemo(() => {
    if (activeWorkspaceType !== "hr" || !activeQuestion?.questionId) return null;
    return HR_QUESTIONS.find((q) => q.id === activeQuestion.questionId) || null;
  }, [activeWorkspaceType, activeQuestion]);

  const techQuestionDetail = useMemo(() => {
    if (activeWorkspaceType !== "technical" || !activeQuestion?.questionId) return null;
    return TECH_QUESTIONS.find((q) => q.id === activeQuestion.questionId) || null;
  }, [activeWorkspaceType, activeQuestion]);

  // Optional WebRTC Stream Video & Chat (loaded only when user opens Video Call pane)
  const { call, isInitializingCall, streamClient } =
    useStreamClient(
      session,
      loadingSession || !showVideoPane,
      isHost,
      isParticipant
    );

  // Auto-join session when a valid candidate opens the room
  useEffect(() => {
    if (!session || !user || loadingSession) return;
    if (session.status === "completed" || session.status === "cancelled") return;
    if (isHost || isParticipant) return;
    if (session.participant) return;

    joinSessionMutation.mutate(
      { id: session._id, inviteCode },
      { onSuccess: () => refetch() }
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, user, loadingSession, isHost, isParticipant, inviteCode]);

  // Hydrate host private notes once
  useEffect(() => {
    if (isHost && session && !notesHydratedRef.current) {
      notesHydratedRef.current = true;
      setPrivateNotes(session.interviewerNotes || "");
    }
  }, [isHost, session]);

  const effectiveStatus = roomStatus || session?.status || "waiting";
  const effectiveLanguage = syncedLanguage || session?.language || "javascript";
  const effectiveStartedAt = socketStartedAt || session?.startedAt || session?.createdAt;
  const effectiveRoundStartedAt =
    socketRoundStartedAt || session?.roundStartedAt || effectiveStartedAt;
  const effectiveOutput = syncedExecution || localOutput;
  const effectiveTimeline =
    timelineEvents.length > 0 ? timelineEvents : session?.timeline || [];
  const isReadOnly =
    effectiveStatus === "completed" || effectiveStatus === "cancelled";

  // Auto-switch right panel to evaluation when completed
  useEffect(() => {
    if (effectiveStatus === "completed") {
      setRightTab("evaluation");
    }
  }, [effectiveStatus]);

  // Live timer while active (plus active round elapsed timer)
  useEffect(() => {
    if (effectiveStatus === "completed" || effectiveStatus === "cancelled") {
      if (session?.durationSeconds != null) {
        setElapsedSeconds(session.durationSeconds);
      }
      return;
    }
    if (effectiveStatus !== "active" || !effectiveStartedAt) {
      setElapsedSeconds(0);
      setRoundElapsedSeconds(0);
      return;
    }

    const startMs = new Date(effectiveStartedAt).getTime();
    const roundStartMs = effectiveRoundStartedAt
      ? new Date(effectiveRoundStartedAt).getTime()
      : startMs;
    const tick = () => {
      const now = Date.now();
      setElapsedSeconds(Math.max(0, Math.floor((now - startMs) / 1000)));
      setRoundElapsedSeconds(Math.max(0, Math.floor((now - roundStartMs) / 1000)));
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [effectiveStatus, effectiveStartedAt, effectiveRoundStartedAt, session?.durationSeconds]);

  // Sync Y.Text("answer") for HR / Technical / Project collaborative answer workspace
  useEffect(() => {
    const syncAnswer = () => setAnswerDraft(answerText.toString());
    answerText.observe(syncAnswer);
    return () => answerText.unobserve(syncAnswer);
  }, [answerText]);

  const handleAnswerChange = (e) => {
    if (isReadOnly) return;
    const nextVal = e.target.value;
    const currentVal = answerText.toString();
    if (nextVal === currentVal) return;

    let prefix = 0;
    const minLen = Math.min(currentVal.length, nextVal.length);
    while (prefix < minLen && currentVal[prefix] === nextVal[prefix]) {
      prefix += 1;
    }
    let suffix = 0;
    while (
      suffix < minLen - prefix &&
      currentVal[currentVal.length - 1 - suffix] === nextVal[nextVal.length - 1 - suffix]
    ) {
      suffix += 1;
    }
    const delLen = currentVal.length - prefix - suffix;
    const insStr = nextVal.slice(prefix, nextVal.length - suffix);

    ydoc.transact(() => {
      if (delLen > 0) answerText.delete(prefix, delLen);
      if (insStr.length > 0) answerText.insert(prefix, insStr);
    }, "local-answer");

    notifyTyping();
  };

  const getCurrentAnswer = useCallback(() => answerText.toString(), [answerText]);

  const handleSendHint = (e) => {
    e.preventDefault();
    if (!isHost || !hintDraft.trim()) return;
    sendHint(hintDraft.trim());
    setHintDraft("");
    toast.success("Hint sent to candidate");
  };

  const handleNavigateTarget = (nextRoundIdx, nextQuestionIdx) => {
    if (!isMember || isReadOnly) return;
    navigateRoom(nextRoundIdx, nextQuestionIdx);
    const targetRound = hasRounds ? session?.rounds?.[nextRoundIdx] : null;
    const targetQuestions =
      targetRound?.questions?.length > 0
        ? targetRound.questions
        : session?.questions || [];
    const targetQ = targetQuestions[nextQuestionIdx];
    if (
      (targetRound?.type === "dsa" || targetQ?.categoryType === "dsa") &&
      targetQ?.questionId &&
      PROBLEMS[targetQ.questionId]?.starterCode?.[effectiveLanguage]
    ) {
      resetSharedCode(
        PROBLEMS[targetQ.questionId].starterCode[effectiveLanguage]
      );
    }
  };

  // Bind Monaco editor to Yjs when mounted
  const handleEditorMount = useCallback(
    (editor, monaco) => {
      editorRef.current = editor;
      monacoRef.current = monaco;

      if (bindingCleanupRef.current) {
        bindingCleanupRef.current();
      }

      bindingCleanupRef.current = bindYjsToMonaco({
        yText,
        ydoc,
        editor,
        monaco,
        onCursorChange: sendAwareness,
        onLocalType: notifyTyping,
      });
    },
    [yText, ydoc, sendAwareness, notifyTyping]
  );

  useEffect(() => {
    return () => {
      bindingCleanupRef.current?.();
    };
  }, []);

  // Update remote cursor decorations when peer awareness changes
  useEffect(() => {
    if (!editorRef.current || !monacoRef.current) return;
    cursorDecsRef.current = applyRemoteCursorDecorations({
      editor: editorRef.current,
      monaco: monacoRef.current,
      remoteAwarenessMap: remoteAwareness,
      previousDecorationIds: cursorDecsRef.current,
    });
  }, [remoteAwareness]);

  const getCurrentCode = useCallback(() => yText.toString(), [yText]);

  const handleLanguageChange = (e) => {
    const nextLang = e.target.value;
    changeLanguage(nextLang);
    if (activeProblemData?.starterCode?.[nextLang]) {
      const currentTrimmed = yText.toString().trim();
      const prevStarterTrimmed = (
        activeProblemData?.starterCode?.[effectiveLanguage] || ""
      ).trim();
      if (!currentTrimmed || currentTrimmed === prevStarterTrimmed) {
        resetSharedCode(activeProblemData.starterCode[nextLang]);
      }
    }
  };

  const handleResetCode = () => {
    const starter = activeProblemData?.starterCode?.[effectiveLanguage] || "";
    resetSharedCode(starter);
    setLocalOutput(null);
    toast.success("Editor reset for both participants");
  };

  const executeSessionCode = async (actionType, customCase = null) => {
    const isSubmit = actionType === "submit";
    if (isSubmit) setIsSubmitting(true);
    else setIsRunning(true);

    try {
      const code = getCurrentCode();
      const starter = activeProblemData?.starterCode?.[effectiveLanguage] || "";
      const runTests = !customCase && (isSubmit || code !== starter);

      const result = await executeCode(effectiveLanguage, code, runTests, {
        sessionId: session?._id,
        language: effectiveLanguage,
        actionType,
        stdin: customCase?.input || "",
      });

      let testsPassed = null;
      if (customCase?.expectedOutput) {
        testsPassed =
          Boolean(result.success) &&
          checkIfTestsPassed(result.output, customCase.expectedOutput);
      } else if (activeProblemData?.expectedOutput?.[effectiveLanguage] && runTests) {
        testsPassed =
          Boolean(result.success) &&
          checkIfTestsPassed(
            result.output,
            activeProblemData.expectedOutput[effectiveLanguage]
          );
      }

      setLocalOutput({ ...result, testsPassed, actionType });

      if (result.error || !result.success) {
        toast.error(result.statusDescription || "Execution failed");
      } else if (testsPassed === true) {
        toast.success(isSubmit ? "Submitted & sample tests passed" : "Sample tests passed");
      } else if (testsPassed === false) {
        toast.error("Output did not match expected output");
      } else {
        toast.success("Code executed");
      }
    } catch (err) {
      toast.error(err?.message || "Execution failed");
    } finally {
      setIsRunning(false);
      setIsSubmitting(false);
    }
  };

  const handleSaveNotes = async () => {
    if (!isHost || !session?._id) return;
    try {
      setSavingNotes(true);
      await sessionApi.updatePrivateNotes(session._id, privateNotes);
      setNotesSavedAt(new Date());
      toast.success("Private notes saved");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save notes");
    } finally {
      setSavingNotes(false);
    }
  };

  const handleCopyInvite = () => {
    const base = `${window.location.origin}/session/${sessionId}`;
    const link = session?.inviteCode
      ? `${base}?invite=${encodeURIComponent(session.inviteCode)}`
      : base;
    navigator.clipboard?.writeText(link);
    toast.success("Shareable interview link copied");
  };

  const handleSendChat = (e) => {
    e.preventDefault();
    if (!chatDraft.trim()) return;
    sendChatMessage(chatDraft);
    setChatDraft("");
  };

  const typingList = Object.values(typingUsers);
  const typingText =
    typingList.length > 0
      ? `${typingList.map((t) => t.name.split(" ")[0]).join(", ")} typing...`
      : "";

  const connBadge =
    connectionStatus === "connected"
      ? { label: "Live Sync", variant: "success" }
      : connectionStatus === "reconnecting" || connectionStatus === "connecting"
        ? { label: "Reconnecting...", variant: "warning" }
        : { label: "Disconnected", variant: "error" };

  if (loadingSession) {
    return (
      <div className="min-h-screen bg-[#11110F] text-[#EAE9E3] flex flex-col">
        <AppNavbar />
        <div className="flex-1 flex items-center justify-center gap-2 text-sm text-[#A09E95]">
          <Loader2Icon className="w-5 h-5 animate-spin text-[#9A87E8]" />
          Loading interview session...
        </div>
      </div>
    );
  }

  if (sessionError || !session) {
    const errMsg =
      sessionFetchError?.response?.data?.message ||
      "Unable to access this interview session.";
    return (
      <div className="min-h-screen bg-[#11110F] text-[#EAE9E3] flex flex-col">
        <AppNavbar />
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#1B1B18] border border-[#302F29] rounded-xl p-6 text-center space-y-3">
            <ShieldAlertIcon className="w-8 h-8 text-[#D66B6B] mx-auto" />
            <h2 className="text-base font-semibold text-[#EAE9E3]">Session Unavailable</h2>
            <p className="text-xs text-[#A09E95]">{errMsg}</p>
            <Button variant="secondary" size="sm" onClick={() => navigate("/sessions")}>
              Back to Sessions
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const roundRemainingSeconds = activeRound?.durationMinutes
    ? Math.max(0, activeRound.durationMinutes * 60 - roundElapsedSeconds)
    : null;

  const leftPanelContent = (
    <div className="h-full flex flex-col bg-[#151512] overflow-hidden">
      <div className="px-3.5 py-2.5 bg-[#1B1B18] border-b border-[#302F29] space-y-2 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-[#EAE9E3] truncate">
            {activeQuestion?.title || session.problem}
          </h2>
          <DifficultyBadge difficulty={activeQuestion?.difficulty || session.difficulty} />
        </div>

        {activeQuestions.length > 1 && (
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] bg-[#151512] border border-[#302F29] rounded-lg px-2.5 py-1.5">
            <span className="text-[#A09E95] font-mono">
              Question {Math.min(currentQuestionIndex + 1, activeQuestions.length)} of{" "}
              {activeQuestions.length}
            </span>
            {!isReadOnly && (
              <div className="flex flex-wrap items-center gap-1.5">
                <Button
                  type="button"
                  variant="success"
                  size="sm"
                  disabled={currentQuestionIndex <= 0}
                  className="h-7 px-2.5 text-[11px]"
                  onClick={() =>
                    handleNavigateTarget(currentRoundIndex, currentQuestionIndex - 1)
                  }
                >
                  <ChevronLeftIcon className="w-3.5 h-3.5" />
                  Prev
                </Button>
                {currentQuestionIndex < activeQuestions.length - 1 && (
                  <Button
                    type="button"
                    variant="success"
                    size="sm"
                    className="h-7 px-2.5 text-[11px]"
                    onClick={() =>
                      handleNavigateTarget(currentRoundIndex, currentQuestionIndex + 1)
                    }
                  >
                    Next Question
                    <ChevronRightIcon className="w-3.5 h-3.5" />
                  </Button>
                )}
              </div>
            )}
          </div>
        )}

        <div className="flex items-center gap-1">
          {[
            {
              id: "problem",
              label: activeWorkspaceType === "dsa" ? "Problem" : "Question",
            },
            ...(activeWorkspaceType === "dsa"
              ? [{ id: "tests", label: `Test Cases (${customTestCases.length})` }]
              : []),
            { id: "timeline", label: "Timeline" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setLeftTab(t.id)}
              className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer transition-colors ${
                leftTab === t.id
                  ? "bg-[#22221E] text-[#EAE9E3] border border-[#302F29]"
                  : "text-[#77766F] hover:text-[#EAE9E3]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {session.instructions && leftTab === "problem" && (
          <div className="p-3 rounded-lg bg-[#9A87E8]/10 border border-[#9A87E8]/25 text-xs text-[#EAE9E3]">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9A87E8] mb-1">
              Session Instructions
            </p>
            <p className="text-[#A09E95]">{session.instructions}</p>
          </div>
        )}

        {leftTab === "problem" &&
          activeWorkspaceType === "dsa" &&
          (activeProblemData?.description ? (
            <>
              <div className="text-xs sm:text-sm text-[#EAE9E3] leading-relaxed space-y-2">
                <p>{activeProblemData.description.text}</p>
                {activeProblemData.description.notes?.map((n, i) => (
                  <p key={i} className="text-[#A09E95]">
                    {n}
                  </p>
                ))}
              </div>

              {activeProblemData.examples?.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#77766F]">
                    Examples
                  </h3>
                  {activeProblemData.examples.map((ex, i) => (
                    <div
                      key={i}
                      className="p-3 rounded-lg bg-[#1B1B18] border border-[#302F29] font-mono text-xs space-y-1"
                    >
                      <div>
                        <span className="text-[#77766F]">Input: </span>
                        {ex.input}
                      </div>
                      <div className="text-[#49B58A]">
                        <span className="text-[#77766F]">Output: </span>
                        {ex.output}
                      </div>
                      {ex.explanation && (
                        <div className="font-sans text-[#A09E95] pt-1 border-t border-[#262520]">
                          {ex.explanation}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {activeProblemData.constraints?.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#77766F]">
                    Constraints
                  </h3>
                  <ul className="p-3 rounded-lg bg-[#1B1B18] border border-[#302F29] space-y-1">
                    {activeProblemData.constraints.map((c, i) => (
                      <li key={i} className="text-xs font-mono text-[#A09E95]">
                        • {c}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          ) : (
            <p className="text-xs text-[#77766F]">
              Custom interview prompt: {activeQuestion?.title || session.problem}.
            </p>
          ))}

        {leftTab === "problem" && activeWorkspaceType !== "dsa" && (
          <div className="space-y-4">
            <div className="p-3.5 rounded-xl bg-[#1B1B18] border border-[#302F29] space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#9A87E8]">
                  {activeRound?.title || activeWorkspaceType}
                  {activeQuestion?.subject ? ` · ${activeQuestion.subject}` : ""}
                </span>
              </div>
              <p className="text-sm font-medium text-[#EAE9E3] leading-relaxed">
                {activeQuestion?.title || session.problem}
              </p>
              {activeQuestion?.promptText &&
                activeQuestion.promptText !== activeQuestion?.title &&
                activeQuestion.promptText !== hrQuestionDetail?.expectedFocus &&
                activeQuestion.promptText !== activeQuestion?.expectedFocus && (
                  <p className="text-xs text-[#A09E95] leading-relaxed">
                    {activeQuestion.promptText}
                  </p>
                )}
            </div>

            {activeWorkspaceType === "hr" && hrQuestionDetail?.useStar && (
              <div className="p-3 rounded-lg bg-[#1B1B18] border border-[#302F29] space-y-1.5 text-xs">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#C49A65]">
                  STAR Answer Guide
                </p>
                <ul className="space-y-1 text-[#A09E95]">
                  <li>• <strong className="text-[#EAE9E3]">S</strong>ituation: Set brief context</li>
                  <li>• <strong className="text-[#EAE9E3]">T</strong>ask: Your responsibility</li>
                  <li>• <strong className="text-[#EAE9E3]">A</strong>ction: Concrete steps you took</li>
                  <li>• <strong className="text-[#EAE9E3]">R</strong>esult: Measurable outcome</li>
                </ul>
              </div>
            )}

            {isHost && (
              <div className="p-3.5 rounded-xl bg-[#1B1B18] border border-[#C49A65]/30 space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#C49A65] flex items-center gap-1.5">
                    <LockIcon className="w-3 h-3" />
                    Interviewer Reference (Host only)
                  </span>
                </div>

                {(hrQuestionDetail?.expectedFocus ||
                  activeQuestion?.expectedFocus) && (
                  <div>
                    <p className="text-[#77766F] font-medium mb-0.5">What to look for</p>
                    <p className="text-[#EAE9E3] leading-relaxed">
                      {hrQuestionDetail?.expectedFocus || activeQuestion.expectedFocus}
                    </p>
                  </div>
                )}

                {techQuestionDetail?.shortAnswer && (
                  <div>
                    <p className="text-[#77766F] font-medium mb-0.5">Core Answer</p>
                    <p className="text-[#EAE9E3] leading-relaxed">
                      {techQuestionDetail.shortAnswer}
                    </p>
                  </div>
                )}

                {techQuestionDetail?.followUpQuestions?.length > 0 && (
                  <div>
                    <p className="text-[#77766F] font-medium mb-1">
                      Suggested Follow-ups
                    </p>
                    <ul className="space-y-1 text-[#A09E95]">
                      {techQuestionDetail.followUpQuestions.map((fq, idx) => (
                        <li key={idx}>• {fq}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {isHost && leftTab === "problem" && !isReadOnly && (
          <form
            onSubmit={handleSendHint}
            className="p-3 rounded-xl bg-[#1B1B18] border border-[#302F29] space-y-2"
          >
            <label className="text-[11px] font-semibold uppercase tracking-wider text-[#C49A65] flex items-center gap-1.5">
              <LightbulbIcon className="w-3.5 h-3.5" />
              Send Live Hint to Candidate
            </label>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={hintDraft}
                onChange={(e) => setHintDraft(e.target.value)}
                placeholder="e.g. Consider a two-pointer or hash map..."
                className="flex-1 h-8 px-2.5 rounded-lg bg-[#151512] border border-[#302F29] text-xs text-[#EAE9E3] placeholder-[#77766F] focus:outline-none focus:border-[#C49A65]"
              />
              <Button
                type="submit"
                variant="gold"
                size="sm"
                disabled={!hintDraft.trim()}
              >
                Send
              </Button>
            </div>
          </form>
        )}

        {leftTab === "tests" && activeWorkspaceType === "dsa" && (
          <CustomTestCasesPanel
            testCases={customTestCases}
            onChange={updateCustomTestCases}
            onRunCustomCase={(tc) => executeSessionCode("run", tc)}
            isRunning={isRunning || isSubmitting}
          />
        )}

        {leftTab === "timeline" && (
          <div className="space-y-2.5">
            {effectiveTimeline.length === 0 ? (
              <div className="text-center py-6 text-xs text-[#77766F]">
                <HistoryIcon className="w-5 h-5 mx-auto mb-2" />
                No session events recorded yet.
              </div>
            ) : (
              effectiveTimeline
                .slice()
                .reverse()
                .map((ev, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-lg bg-[#1B1B18] border border-[#302F29] text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-[#EAE9E3]">{ev.actorName}</span>
                      <span className="text-[10px] font-mono text-[#77766F]">
                        {new Date(ev.timestamp).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    <p className="text-[#A09E95] mt-0.5">{ev.detail || ev.event}</p>
                  </div>
                ))
            )}
          </div>
        )}
      </div>
    </div>
  );

  const latestHint = hints.length > 0 ? hints[hints.length - 1] : null;

  const centerPanelContent = (
    <div className="h-full flex flex-col min-h-0 overflow-hidden">
      {latestHint && (
        <div className="px-3.5 py-2 bg-[#C49A65]/12 border-b border-[#C49A65]/30 flex items-center justify-between gap-2 text-xs shrink-0">
          <div className="flex items-center gap-2 text-[#EAE9E3] min-w-0">
            <LightbulbIcon className="w-3.5 h-3.5 text-[#C49A65] shrink-0" />
            <span className="truncate">
              <strong className="text-[#C49A65]">Interviewer Hint:</strong>{" "}
              {latestHint.text}
            </span>
          </div>
          <span className="text-[10px] font-mono text-[#A09E95] shrink-0">
            {hints.length} hint{hints.length > 1 ? "s" : ""}
          </span>
        </div>
      )}

      {activeWorkspaceType === "dsa" ? (
        <PanelGroup direction="vertical" className="flex-1 min-h-0">
          <Panel defaultSize={66} minSize={30} className="min-h-0 overflow-hidden">
            <CodeEditor
              collaborative={true}
              onEditorMount={handleEditorMount}
              selectedLanguage={effectiveLanguage}
              isRunning={isRunning}
              isSubmitting={isSubmitting}
              onLanguageChange={handleLanguageChange}
              onRunCode={() => executeSessionCode("run")}
              onSubmitCode={() => executeSessionCode("submit")}
              showSubmitButton={true}
              showAnalyzeButton={false}
              onResetCode={handleResetCode}
              typingText={typingText}
              readOnly={isReadOnly}
            />
          </Panel>
          <PanelResizeHandle className="h-1.5 bg-[#302F29] hover:bg-[#9A87E8] transition-colors cursor-row-resize" />
          <Panel defaultSize={34} minSize={15} className="min-h-0 overflow-hidden">
            <OutputPanel
              output={effectiveOutput}
              isRunning={isRunning}
              isSubmitting={isSubmitting}
              expectedOutput={activeProblemData?.expectedOutput?.[effectiveLanguage]}
            />
          </Panel>
        </PanelGroup>
      ) : (
        <div className="flex-1 flex flex-col bg-[#151512] p-4 space-y-3 min-h-0 overflow-hidden">
          <div className="flex items-center justify-between gap-2 shrink-0">
            <div>
              <p className="text-xs font-semibold text-[#EAE9E3]">
                Live Candidate Response Workspace
              </p>
              <p className="text-[11px] text-[#77766F]">
                Synchronized in real time between host and candidate ({activeWorkspaceType.toUpperCase()} round).
              </p>
            </div>
            {typingText && (
              <span className="text-[11px] font-mono text-[#9A87E8]">
                {typingText}
              </span>
            )}
          </div>

          <textarea
            value={answerDraft}
            onChange={handleAnswerChange}
            readOnly={isReadOnly}
            placeholder={
              activeWorkspaceType === "hr"
                ? "Outline your structured STAR response here (Situation, Task, Action, Result)..."
                : activeWorkspaceType === "project"
                  ? "Outline architecture decisions, bottlenecks, trade-offs, and metrics..."
                  : "Write your technical explanation, pseudocode, SQL query, or system breakdown here..."
            }
            className="flex-1 w-full p-4 rounded-xl bg-[#1B1B18] border border-[#302F29] text-sm text-[#EAE9E3] placeholder-[#77766F] leading-relaxed focus:outline-none focus:border-[#9A87E8] resize-none font-sans"
          />

          <div className="flex items-center justify-between text-[11px] text-[#77766F] shrink-0">
            <span>{answerDraft.trim() ? `${answerDraft.trim().split(/\s+/).length} words` : "0 words"}</span>
            <span>{isReadOnly ? "Read-only archived response" : "Yjs CRDT live sync"}</span>
          </div>
        </div>
      )}
    </div>
  );

  const roomChatPane = (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
        {chatMessages.length === 0 ? (
          <p className="text-xs text-[#77766F] text-center py-6">
            Use room chat to share notes, links, or questions during the interview.
          </p>
        ) : (
          chatMessages.map((msg) => (
            <div
              key={msg.id}
              className="p-2.5 rounded-lg bg-[#1B1B18] border border-[#302F29] space-y-1"
            >
              <div className="flex items-center justify-between text-[11px]">
                <span
                  className="font-semibold"
                  style={{ color: msg.color || "#9A87E8" }}
                >
                  {msg.name}
                </span>
                <span className="text-[#77766F] font-mono">
                  {new Date(msg.timestamp).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
              <p className="text-xs text-[#EAE9E3] break-words">{msg.text}</p>
            </div>
          ))
        )}
      </div>

      <form
        onSubmit={handleSendChat}
        className="p-2.5 border-t border-[#302F29] bg-[#1B1B18] flex gap-2 shrink-0"
      >
        <input
          type="text"
          value={chatDraft}
          onChange={(e) => setChatDraft(e.target.value)}
          placeholder="Message partner..."
          className="flex-1 h-8 px-2.5 rounded-lg bg-[#151512] border border-[#302F29] text-xs text-[#EAE9E3] placeholder-[#77766F] focus:outline-none focus:border-[#9A87E8]"
        />
        <Button type="submit" variant="primary" size="sm" disabled={!chatDraft.trim()}>
          <SendIcon className="w-3.5 h-3.5" />
        </Button>
      </form>
    </div>
  );

  const rightPanelContent = (
    <div className="h-full flex flex-col bg-[#151512] overflow-hidden">
      {/* Right Sidebar Tabs */}
      <div className="px-3 py-2 bg-[#1B1B18] border-b border-[#302F29] flex flex-wrap items-center gap-1 shrink-0">
        {[
          { id: "room", label: "Room & Chat", icon: MessageSquareIcon },
          ...(isHost ? [{ id: "ai", label: "AI Interviewer", icon: CpuIcon }] : []),
          ...(isHost ? [{ id: "notes", label: "Notes", icon: FileTextIcon }] : []),
          ...(isHost || effectiveStatus === "completed"
            ? [{ id: "evaluation", label: "Evaluation", icon: CheckCircle2Icon }]
            : []),
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setRightTab(tab.id)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium cursor-pointer transition-colors ${
                rightTab === tab.id
                  ? "bg-[#22221E] text-[#EAE9E3] border border-[#302F29]"
                  : "text-[#77766F] hover:text-[#EAE9E3]"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Body */}
      <div className="flex-1 min-h-0 overflow-hidden">
        {rightTab === "room" && (
          <div className="h-full flex flex-col overflow-hidden">
            {/* Participants Presence */}
            <div className="p-3 border-b border-[#302F29] bg-[#151512] space-y-2 shrink-0">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#77766F]">
                  Participants ({onlineParticipants.length}/2 online)
                </span>
                <Button
                  type="button"
                  variant={showVideoPane ? "primary" : "secondary"}
                  size="sm"
                  onClick={() => setShowVideoPane((prev) => !prev)}
                >
                  <VideoIcon className="w-3.5 h-3.5" />
                  {showVideoPane ? "Hide Video" : "Video / Audio"}
                </Button>
              </div>

              <div className="space-y-1.5">
                {[
                  {
                    role: "host",
                    user: session.host,
                    color: "#9A87E8",
                    label: "Host",
                  },
                  {
                    role: "participant",
                    user: session.participant,
                    color: "#C49A65",
                    label: "Candidate",
                  },
                ].map((slot) => {
                  const isOnline =
                    slot.user &&
                    onlineParticipants.some(
                      (p) => p.clerkId === slot.user.clerkId || p.role === slot.role
                    );
                  return (
                    <div
                      key={slot.role}
                      className="px-2.5 py-1.5 rounded-lg bg-[#1B1B18] border border-[#302F29] flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: slot.color }}
                        />
                        <span className="truncate text-[#EAE9E3] font-medium">
                          {slot.user?.name || `Waiting for ${slot.label.toLowerCase()}...`}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-[#77766F]">
                        {slot.label} · {isOnline ? "online" : slot.user ? "offline" : "open"}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Video + Room Chat (resizable when video is open) */}
            <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
              {showVideoPane ? (
                <PanelGroup direction="vertical" className="h-full min-h-0">
                  <Panel defaultSize={58} minSize={35} className="min-h-0 overflow-hidden">
                    <div className="h-full bg-[#11110F] p-2 overflow-hidden">
                      {isInitializingCall ? (
                        <div className="h-full flex items-center justify-center text-xs text-[#A09E95] bg-[#151512] rounded-xl border border-[#302F29]">
                          <Loader2Icon className="w-4 h-4 animate-spin mr-2 text-[#9A87E8]" />
                          Connecting Stream Video...
                        </div>
                      ) : !streamClient || !call ? (
                        <div className="h-full flex items-center justify-center text-xs text-[#77766F] bg-[#151512] rounded-xl border border-[#302F29] p-4 text-center">
                          Stream Video unavailable. Check camera/mic permissions or Stream keys.
                        </div>
                      ) : (
                        <StreamVideo client={streamClient}>
                          <StreamCall call={call}>
                            <VideoCallUI onCloseVideo={() => setShowVideoPane(false)} />
                          </StreamCall>
                        </StreamVideo>
                      )}
                    </div>
                  </Panel>

                  <PanelResizeHandle className="h-1.5 bg-[#302F29] hover:bg-[#9A87E8] transition-colors cursor-row-resize" />

                  <Panel defaultSize={42} minSize={22} className="min-h-0 overflow-hidden">
                    {roomChatPane}
                  </Panel>
                </PanelGroup>
              ) : (
                roomChatPane
              )}
            </div>
          </div>
        )}

        {rightTab === "ai" && isHost && (
          <AiInterviewerPanel
            sessionId={session._id}
            problemTitle={activeQuestion?.title || session.problem}
            language={effectiveLanguage}
            getCurrentCode={activeWorkspaceType === "dsa" ? getCurrentCode : getCurrentAnswer}
          />
        )}

        {rightTab === "notes" && isHost && (
          <div className="h-full flex flex-col p-3.5 space-y-3 bg-[#151512]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#EAE9E3]">
                <LockIcon className="w-3.5 h-3.5 text-[#C49A65]" />
                Private Interviewer Notes
              </div>
              <span className="text-[11px] text-[#77766F]">Host-only</span>
            </div>
            <p className="text-[11px] text-[#77766F]">
              Saved notes are strictly private to the host and never visible to the candidate.
            </p>
            <textarea
              value={privateNotes}
              onChange={(e) => setPrivateNotes(e.target.value)}
              placeholder="Record observations on approach, edge cases, communication, and hints used..."
              className="flex-1 w-full p-3 rounded-xl bg-[#1B1B18] border border-[#302F29] text-xs text-[#EAE9E3] placeholder-[#77766F] leading-relaxed focus:outline-none focus:border-[#9A87E8] resize-none"
            />
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-[#77766F]">
                {notesSavedAt
                  ? `Saved at ${notesSavedAt.toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}`
                  : ""}
              </span>
              <Button
                type="button"
                variant="gold"
                size="sm"
                onClick={handleSaveNotes}
                disabled={savingNotes}
              >
                {savingNotes ? "Saving..." : "Save Notes"}
              </Button>
            </div>
          </div>
        )}

        {rightTab === "evaluation" && (isHost || effectiveStatus === "completed") && (
          <EvaluationPanel
            sessionId={session._id}
            isHost={isHost}
            interviewType={interviewType}
            rounds={session.rounds || []}
            getCurrentCode={getCurrentCode}
            getCurrentAnswer={getCurrentAnswer}
          />
        )}
      </div>
    </div>
  );

  return (
    <div className="h-screen flex flex-col bg-[#11110F] text-[#EAE9E3] overflow-hidden">
      <AppNavbar />

      {/* Top Interview Toolbar */}
      <div className="px-4 py-2 bg-[#1B1B18] border-b border-[#302F29] flex flex-wrap items-center justify-between gap-2.5 shrink-0">
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <span className="font-mono text-[11px] text-[#77766F]">
            #{session._id.slice(-6)}
          </span>
          <StatusBadge
            variant={
              effectiveStatus === "active"
                ? "success"
                : effectiveStatus === "waiting"
                  ? "gold"
                  : effectiveStatus === "cancelled"
                    ? "error"
                    : "neutral"
            }
          >
            {effectiveStatus === "waiting"
              ? "Waiting Room"
              : effectiveStatus.charAt(0).toUpperCase() + effectiveStatus.slice(1)}
          </StatusBadge>

          <StatusBadge variant="accent">
            {interviewType.toUpperCase()}
          </StatusBadge>

          {session.visibility === "private" && (
            <StatusBadge variant="neutral">
              <LockIcon className="w-3 h-3" />
              Private
            </StatusBadge>
          )}

          <StatusBadge variant={connBadge.variant}>
            <WifiIcon className="w-3 h-3" />
            {connBadge.label}
          </StatusBadge>

          <span className="inline-flex items-center gap-1 font-mono text-[#EAE9E3] px-2 py-0.5 rounded bg-[#151512] border border-[#302F29]">
            <ClockIcon className="w-3.5 h-3.5 text-[#9A87E8]" />
            {formatDuration(elapsedSeconds)}
          </span>

          {activeWorkspaceType === "dsa" && (
            <span className="text-[#77766F] hidden sm:inline">
              {LANGUAGE_CONFIG[effectiveLanguage]?.name}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="secondary" size="sm" onClick={handleCopyInvite}>
            <CopyIcon className="w-3.5 h-3.5" />
            Invite link
          </Button>

          {isHost && effectiveStatus === "waiting" && (
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => startSessionMutation.mutate(session._id)}
              disabled={
                startSessionMutation.isPending ||
                session.invitationStatus === "pending"
              }
            >
              <PlayIcon className="w-3.5 h-3.5" />
              Start Interview
            </Button>
          )}

          {isHost &&
            (effectiveStatus === "waiting" || effectiveStatus === "active") && (
              <>
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  onClick={() => setShowEndModal(true)}
                  disabled={endSessionMutation.isPending}
                >
                  <LogOutIcon className="w-3.5 h-3.5" />
                  End
                </Button>
                {effectiveStatus === "waiting" && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowCancelModal(true)}
                    disabled={cancelSessionMutation.isPending}
                  >
                    <XCircleIcon className="w-3.5 h-3.5" />
                    Cancel
                  </Button>
                )}
              </>
            )}
        </div>
      </div>

      {/* Waiting Room / Socket Error Notice */}
      {joinError && (
        <div className="px-4 py-2 bg-[#D66B6B]/15 border-b border-[#D66B6B]/30 text-xs text-[#D66B6B]">
          {joinError}
        </div>
      )}

      {effectiveStatus === "waiting" && (
        <div className="px-4 py-2 bg-[#C49A65]/10 border-b border-[#C49A65]/25 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-[#EAE9E3]">
            <UsersIcon className="w-3.5 h-3.5 text-[#C49A65]" />
            <span>
              <strong>Waiting Room:</strong>{" "}
              {session.invitationStatus === "pending"
                ? `Waiting for ${session.invitedEmail || "invited candidate"} to accept the invitation before starting.`
                : session.participant
                  ? `${session.participant.name} has joined. ${
                      isHost
                        ? "Click Start Interview when ready."
                        : "Waiting for host to start the timer."
                    }`
                  : "Share the invite link so your partner can join the room."}
            </span>
          </div>
          <span className="font-mono text-[#C49A65]">
            {session.participant ? "2/2 ready" : "1/2 waiting"}
          </span>
        </div>
      )}

      {/* Mixed Placement Round Timeline Bar */}
      {hasRounds && (
        <div className="px-4 py-2 bg-[#151512] border-b border-[#302F29] flex flex-wrap items-center justify-between gap-2 text-xs shrink-0">
          <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
            {session.rounds.map((r, idx) => {
              const isCurrent = idx === currentRoundIndex;
              const isDoneRound = idx < currentRoundIndex || effectiveStatus === "completed";
              return (
                <button
                  key={r.id || idx}
                  type="button"
                  disabled={isReadOnly}
                  onClick={() => handleNavigateTarget(idx, 0)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border whitespace-nowrap transition-colors ${
                    isCurrent
                      ? "bg-[#9A87E8]/15 border-[#9A87E8]/50 text-[#EAE9E3]"
                      : isDoneRound
                        ? "bg-[#49B58A]/10 border-[#49B58A]/30 text-[#49B58A]"
                        : "bg-[#1B1B18] border-[#302F29] text-[#77766F]"
                  } ${!isReadOnly ? "cursor-pointer hover:border-[#9A87E8]/60" : "cursor-default"}`}
                >
                  <span className="font-mono text-[10px]">R{idx + 1}</span>
                  <span className="font-medium">{r.title}</span>
                  <span className="text-[10px] opacity-75">{r.durationMinutes}m</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {roundRemainingSeconds != null && effectiveStatus === "active" && (
              <span
                className={`font-mono text-[11px] px-2 py-0.5 rounded border ${
                  roundRemainingSeconds <= 60
                    ? "bg-[#D66B6B]/15 border-[#D66B6B]/40 text-[#D66B6B]"
                    : "bg-[#1B1B18] border-[#302F29] text-[#C49A65]"
                }`}
              >
                Round left: {formatDuration(roundRemainingSeconds)}
              </span>
            )}
            {!isReadOnly &&
              activeQuestions.length > 1 &&
              currentQuestionIndex > 0 && (
                <Button
                  type="button"
                  variant="success"
                  size="sm"
                  onClick={() =>
                    handleNavigateTarget(currentRoundIndex, currentQuestionIndex - 1)
                  }
                >
                  <ChevronLeftIcon className="w-3.5 h-3.5" />
                  Prev
                </Button>
              )}
            {!isReadOnly &&
              activeQuestions.length > 1 &&
              currentQuestionIndex < activeQuestions.length - 1 && (
                <Button
                  type="button"
                  variant="success"
                  size="sm"
                  onClick={() =>
                    handleNavigateTarget(currentRoundIndex, currentQuestionIndex + 1)
                  }
                >
                  Next Question
                  <ChevronRightIcon className="w-3.5 h-3.5" />
                </Button>
              )}
            {!isReadOnly && currentRoundIndex < session.rounds.length - 1 && (
              <Button
                type="button"
                variant="success"
                size="sm"
                onClick={() => handleNavigateTarget(currentRoundIndex + 1, 0)}
              >
                Next Round
                <ChevronRightIcon className="w-3.5 h-3.5" />
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Mobile Tab Switcher */}
      {!isDesktop && (
        <div className="flex border-b border-[#302F29] bg-[#151512] shrink-0">
          {[
            {
              id: "problem",
              label: activeWorkspaceType === "dsa" ? "Problem" : "Question",
            },
            {
              id: "editor",
              label: activeWorkspaceType === "dsa" ? "Editor & Output" : "Response",
            },
            {
              id: "room",
              label: isHost
                ? "Room, AI & Eval"
                : effectiveStatus === "completed"
                  ? "Room & Eval"
                  : "Room & Chat",
            },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setMobileTab(t.id)}
              className={`flex-1 py-2 text-xs font-medium cursor-pointer ${
                mobileTab === t.id
                  ? "text-[#EAE9E3] border-b-2 border-[#9A87E8]"
                  : "text-[#77766F]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      {/* Render a single active layout tree so only one Monaco Editor instance mounts */}
      {isDesktop ? (
        <div className="flex flex-1 min-h-0 overflow-hidden">
          <PanelGroup direction="horizontal" className="h-full w-full min-h-0">
            <Panel defaultSize={25} minSize={18} className="min-h-0 overflow-hidden">
              {leftPanelContent}
            </Panel>
            <PanelResizeHandle className="w-1.5 bg-[#302F29] hover:bg-[#9A87E8] transition-colors cursor-col-resize" />
            <Panel defaultSize={44} minSize={30} className="min-h-0 overflow-hidden">
              {centerPanelContent}
            </Panel>
            <PanelResizeHandle className="w-1.5 bg-[#302F29] hover:bg-[#9A87E8] transition-colors cursor-col-resize" />
            <Panel defaultSize={31} minSize={22} className="min-h-0 overflow-hidden">
              {rightPanelContent}
            </Panel>
          </PanelGroup>
        </div>
      ) : (
        <div className="flex flex-1 min-h-0 overflow-hidden">
          <div className="w-full h-full">
            {mobileTab === "problem"
              ? leftPanelContent
              : mobileTab === "editor"
                ? centerPanelContent
                : rightPanelContent}
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={showEndModal}
        title="End interview session?"
        message="This stops the interview timer, marks the session completed, and opens the Evaluation panel for automated and interviewer feedback."
        confirmLabel="End interview"
        isPending={endSessionMutation.isPending}
        onConfirm={() => {
          endSessionMutation.mutate(session._id, {
            onSuccess: () => {
              setShowEndModal(false);
              setRightTab("evaluation");
              refetch();
            },
          });
        }}
        onCancel={() => setShowEndModal(false)}
      />

      <ConfirmModal
        isOpen={showCancelModal}
        title="Cancel waiting room?"
        message="This cancels the session before starting and closes the invite link."
        confirmLabel="Cancel session"
        isPending={cancelSessionMutation.isPending}
        onConfirm={() => {
          cancelSessionMutation.mutate(session._id, {
            onSuccess: () => {
              setShowCancelModal(false);
              navigate("/sessions");
            },
          });
        }}
        onCancel={() => setShowCancelModal(false)}
      />
    </div>
  );
}
