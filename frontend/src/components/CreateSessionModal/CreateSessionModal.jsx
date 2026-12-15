import { useMemo, useState } from "react";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BookOpenIcon,
  CheckCircle2Icon,
  Code2Icon,
  CopyIcon,
  GlobeIcon,
  LayersIcon,
  Loader2Icon,
  LockIcon,
  MailIcon,
  MessageSquareTextIcon,
  PlusIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react";
import toast from "react-hot-toast";
import { PROBLEMS } from "../../data/problems";
import { useProblems } from "../../hooks/usePractice";
import { HR_CATEGORIES, HR_QUESTIONS } from "../../data/hrQuestions";
import { TECH_QUESTIONS, TECH_SUBJECTS } from "../../data/techQuestions";
import { Button } from "../ui/Button";
import { DifficultyBadge, StatusBadge } from "../ui/Badge";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const INTERVIEW_TYPES = [
  {
    id: "dsa",
    label: "DSA Interview",
    desc: "Live Yjs collaborative Monaco editor with Judge0 execution and test cases.",
    icon: Code2Icon,
  },
  {
    id: "hr",
    label: "HR Interview",
    desc: "Behavioral & STAR framework prompts with live candidate answer workspace.",
    icon: MessageSquareTextIcon,
  },
  {
    id: "technical",
    label: "Technical Interview",
    desc: "CS & backend fundamentals (OOP, DBMS, OS, CN, SQL, Java, JS, System Design).",
    icon: BookOpenIcon,
  },
  {
    id: "mixed",
    label: "Mixed Placement Interview",
    desc: "Multi-round placement simulation with timed HR, DSA, Technical, and Project rounds.",
    icon: LayersIcon,
  },
];

const DEFAULT_MIXED_ROUNDS = () => [
  {
    id: "round_1",
    title: "Round 1: Introduction & HR",
    type: "hr",
    durationMinutes: 10,
    questions: [
      {
        questionId: HR_QUESTIONS[0].id,
        title: HR_QUESTIONS[0].title,
        categoryType: "hr",
        subject: HR_QUESTIONS[0].category,
        difficulty: HR_QUESTIONS[0].difficulty.toLowerCase(),
        promptText: HR_QUESTIONS[0].expectedFocus,
        expectedFocus: HR_QUESTIONS[0].expectedFocus,
      },
    ],
  },
  {
    id: "round_2",
    title: "Round 2: DSA Coding",
    type: "dsa",
    durationMinutes: 25,
    questions: [
      {
        questionId: PROBLEMS["two-sum"].id,
        title: PROBLEMS["two-sum"].title,
        categoryType: "dsa",
        subject: PROBLEMS["two-sum"].category,
        difficulty: PROBLEMS["two-sum"].difficulty.toLowerCase(),
        promptText: PROBLEMS["two-sum"].description.text,
      },
    ],
  },
  {
    id: "round_3",
    title: "Round 3: Technical Fundamentals",
    type: "technical",
    durationMinutes: 15,
    questions: [
      {
        questionId: TECH_QUESTIONS[2].id,
        title: TECH_QUESTIONS[2].question,
        categoryType: "technical",
        subject: TECH_QUESTIONS[2].subject,
        difficulty: TECH_QUESTIONS[2].difficulty.toLowerCase(),
        promptText: TECH_QUESTIONS[2].shortAnswer,
      },
    ],
  },
  {
    id: "round_4",
    title: "Round 4: Project Discussion",
    type: "project",
    durationMinutes: 10,
    questions: [
      {
        questionId: HR_QUESTIONS[7].id,
        title: HR_QUESTIONS[7].title,
        categoryType: "project",
        subject: "Project explanation",
        difficulty: "medium",
        promptText: HR_QUESTIONS[7].expectedFocus,
      },
    ],
  },
];

export default function CreateSessionModal({
  isOpen,
  onClose,
  onCreateRoom,
  isCreating,
  onEnterRoom,
}) {
  const [step, setStep] = useState(1);
  const [visibility, setVisibility] = useState("private");
  const [inviteeEmail, setInviteeEmail] = useState("");
  const [interviewType, setInterviewType] = useState("dsa");
  const [dsaDifficultyFilter, setDsaDifficultyFilter] = useState("All");
  const [dsaSearch, setDsaSearch] = useState("");
  const [hrCategoryFilter, setHrCategoryFilter] = useState("All");
  const [techSubjectFilter, setTechSubjectFilter] = useState(TECH_SUBJECTS[0]);

  const [selectedQuestions, setSelectedQuestions] = useState([
    {
      questionId: PROBLEMS["two-sum"].id,
      title: PROBLEMS["two-sum"].title,
      categoryType: "dsa",
      subject: PROBLEMS["two-sum"].category,
      difficulty: "easy",
      promptText: PROBLEMS["two-sum"].description.text,
    },
  ]);
  const [customQuestionInput, setCustomQuestionInput] = useState("");
  const [rounds, setRounds] = useState(DEFAULT_MIXED_ROUNDS);
  const [activeMixedRoundIdx, setActiveMixedRoundIdx] = useState(0);

  const [customTitle, setCustomTitle] = useState("");
  const [totalDurationMinutes, setTotalDurationMinutes] = useState(45);
  const [instructions, setInstructions] = useState("");
  const [scheduledFor, setScheduledFor] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [createdSession, setCreatedSession] = useState(null);

  const { data: problemsData } = useProblems();
  const allDsa = useMemo(() => {
    const list = problemsData?.problems;
    return Array.isArray(list) && list.length > 0 ? list : Object.values(PROBLEMS);
  }, [problemsData]);

  if (!isOpen) return null;

  const resetWizard = () => {
    setStep(1);
    setVisibility("private");
    setInviteeEmail("");
    setInterviewType("dsa");
    setSelectedQuestions([
      {
        questionId: PROBLEMS["two-sum"].id,
        title: PROBLEMS["two-sum"].title,
        categoryType: "dsa",
        subject: PROBLEMS["two-sum"].category,
        difficulty: "easy",
        promptText: PROBLEMS["two-sum"].description.text,
      },
    ]);
    setRounds(DEFAULT_MIXED_ROUNDS());
    setCustomTitle("");
    setTotalDurationMinutes(45);
    setInstructions("");
    setScheduledFor("");
    setErrorMsg("");
    setCreatedSession(null);
  };

  const handleClose = () => {
    resetWizard();
    onClose();
  };

  const handleSwitchType = (nextType) => {
    setInterviewType(nextType);
    setErrorMsg("");
    if (nextType === "dsa") {
      setTotalDurationMinutes(45);
      setSelectedQuestions([
        {
          questionId: PROBLEMS["two-sum"].id,
          title: PROBLEMS["two-sum"].title,
          categoryType: "dsa",
          subject: PROBLEMS["two-sum"].category,
          difficulty: "easy",
          promptText: PROBLEMS["two-sum"].description.text,
        },
      ]);
    } else if (nextType === "hr") {
      setTotalDurationMinutes(30);
      setSelectedQuestions([
        {
          questionId: HR_QUESTIONS[0].id,
          title: HR_QUESTIONS[0].title,
          categoryType: "hr",
          subject: HR_QUESTIONS[0].category,
          difficulty: HR_QUESTIONS[0].difficulty.toLowerCase(),
          promptText: HR_QUESTIONS[0].expectedFocus,
          expectedFocus: HR_QUESTIONS[0].expectedFocus,
        },
      ]);
    } else if (nextType === "technical") {
      setTotalDurationMinutes(40);
      setSelectedQuestions([
        {
          questionId: TECH_QUESTIONS[0].id,
          title: TECH_QUESTIONS[0].question,
          categoryType: "technical",
          subject: TECH_QUESTIONS[0].subject,
          difficulty: TECH_QUESTIONS[0].difficulty.toLowerCase(),
          promptText: TECH_QUESTIONS[0].shortAnswer,
        },
      ]);
    } else if (nextType === "mixed") {
      const def = DEFAULT_MIXED_ROUNDS();
      setRounds(def);
      setTotalDurationMinutes(def.reduce((acc, r) => acc + r.durationMinutes, 0));
    }
  };

  const toggleQuestion = (qObj) => {
    setSelectedQuestions((prev) => {
      const exists = prev.some((x) => x.questionId === qObj.questionId);
      if (exists) return prev.filter((x) => x.questionId !== qObj.questionId);
      return [...prev, qObj];
    });
  };

  const addCustomQuestion = () => {
    const clean = customQuestionInput.trim();
    if (clean.length < 4) return;
    const item = {
      questionId: `custom_${Date.now()}`,
      title: clean,
      categoryType: interviewType === "hr" ? "hr" : "technical",
      subject: interviewType === "hr" ? "Custom HR" : "Custom Technical",
      difficulty: "medium",
      promptText: clean,
    };
    setSelectedQuestions((prev) => [...prev, item]);
    setCustomQuestionInput("");
  };

  const updateMixedRound = (idx, patch) => {
    setRounds((prev) => {
      const next = prev.map((r, i) => (i === idx ? { ...r, ...patch } : r));
      const sum = next.reduce((acc, r) => acc + (Number(r.durationMinutes) || 0), 0);
      setTotalDurationMinutes(Math.max(5, sum));
      return next;
    });
  };

  const toggleMixedRoundQuestion = (roundIdx, qObj) => {
    setRounds((prev) =>
      prev.map((r, idx) => {
        if (idx !== roundIdx) return r;
        const exists = r.questions.some((q) => q.questionId === qObj.questionId);
        return {
          ...r,
          questions: exists
            ? r.questions.filter((q) => q.questionId !== qObj.questionId)
            : [...r.questions, qObj],
        };
      })
    );
  };

  const validateStep = () => {
    setErrorMsg("");
    if (step === 1) {
      if (visibility === "private") {
        const trimmed = inviteeEmail.trim();
        if (trimmed && !EMAIL_REGEX.test(trimmed)) {
          setErrorMsg("Please enter a valid email address or switch to an open link.");
          return false;
        }
      }
    }
    if (step === 3) {
      if (interviewType === "mixed") {
        if (rounds.length === 0) {
          setErrorMsg("Add at least one round for a Mixed Placement Interview.");
          return false;
        }
      } else if (selectedQuestions.length === 0) {
        setErrorMsg("Select at least one question before continuing.");
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (!validateStep()) return;
    setStep((s) => Math.min(5, s + 1));
  };

  const handleCreate = async () => {
    if (!validateStep()) return;

    const firstDsaQ =
      interviewType === "dsa"
        ? selectedQuestions[0]
        : interviewType === "mixed"
          ? rounds.flatMap((r) => r.questions).find((q) => q.categoryType === "dsa")
          : null;

    const matchedDsaProblem = firstDsaQ ? PROBLEMS[firstDsaQ.questionId] : null;
    const derivedTitle =
      customTitle.trim() ||
      (interviewType === "mixed"
        ? "Mixed Placement Mock Interview"
        : selectedQuestions[0]?.title || `${interviewType.toUpperCase()} Interview`);

    const payload = {
      problem: derivedTitle.slice(0, 100),
      problemId: matchedDsaProblem?.id || "",
      difficulty: (
        matchedDsaProblem?.difficulty ||
        selectedQuestions[0]?.difficulty ||
        "medium"
      ).toLowerCase(),
      interviewType,
      questions: interviewType === "mixed" ? [] : selectedQuestions,
      rounds: interviewType === "mixed" ? rounds : [],
      totalDurationMinutes,
      instructions: instructions.trim(),
      scheduledFor: scheduledFor ? new Date(scheduledFor).toISOString() : undefined,
      visibility,
      inviteeEmail: visibility === "private" ? inviteeEmail.trim().toLowerCase() : "",
      language: "javascript",
      initialCode: matchedDsaProblem?.starterCode?.javascript || "",
    };

    try {
      const result = await onCreateRoom(payload);
      if (result?.session) {
        setCreatedSession(result.session);
      }
    } catch (err) {
      setErrorMsg(err?.response?.data?.message || err?.message || "Failed to create session");
    }
  };

  const inviteUrl = createdSession
    ? `${window.location.origin}/session/${createdSession._id}${
        createdSession.inviteCode
          ? `?invite=${encodeURIComponent(createdSession.inviteCode)}`
          : ""
      }`
    : "";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/75 backdrop-blur-[2px]" onClick={handleClose} />

      <div className="relative w-full max-w-2xl max-h-[90vh] flex flex-col bg-[#1B1B18] border border-[#302F29] rounded-xl overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#302F29] flex items-center justify-between shrink-0">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-wider text-[#C49A65]">
              Step {step} of 5
            </p>
            <h3 className="text-base font-semibold text-[#EAE9E3] mt-0.5">
              {step === 1 && "Invite Participant"}
              {step === 2 && "Select Interview Type"}
              {step === 3 && "Select Questions & Rounds"}
              {step === 4 && "Interview Settings"}
              {step === 5 && (createdSession ? "Invitation Ready" : "Review & Create Interview")}
            </h3>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-1.5 rounded-lg text-[#77766F] hover:text-[#EAE9E3] hover:bg-[#22221E] cursor-pointer"
            aria-label="Close modal"
          >
            <XIcon className="w-4 h-4" />
          </button>
        </div>

        {/* Stepper Bar */}
        <div className="px-6 py-2.5 bg-[#151512] border-b border-[#302F29] grid grid-cols-5 gap-2 shrink-0">
          {["Invite", "Type", "Questions", "Settings", "Create"].map((label, i) => (
            <div key={label} className="space-y-1">
              <div
                className={`h-1 rounded-full ${
                  i + 1 <= step ? "bg-[#9A87E8]" : "bg-[#302F29]"
                }`}
              />
              <div
                className={`text-[10px] font-medium ${
                  i + 1 === step ? "text-[#EAE9E3]" : "text-[#77766F]"
                }`}
              >
                {i + 1}. {label}
              </div>
            </div>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-lg bg-[#D66B6B]/12 border border-[#D66B6B]/30 text-xs text-[#D66B6B]">
              {errorMsg}
            </div>
          )}

          {/* STEP 1: INVITE PARTICIPANT */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setVisibility("private")}
                  className={`p-4 rounded-xl border text-left cursor-pointer transition-colors ${
                    visibility === "private"
                      ? "bg-[#22221E] border-[#9A87E8]/60"
                      : "bg-[#151512] border-[#302F29]"
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#EAE9E3]">
                    <LockIcon className="w-4 h-4 text-[#9A87E8]" />
                    Private Invitation
                  </div>
                  <p className="text-[11px] text-[#77766F] mt-1">
                    Invite a specific partner by email. Only authorized invited users can enter.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setVisibility("public")}
                  className={`p-4 rounded-xl border text-left cursor-pointer transition-colors ${
                    visibility === "public"
                      ? "bg-[#22221E] border-[#9A87E8]/60"
                      : "bg-[#151512] border-[#302F29]"
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#EAE9E3]">
                    <GlobeIcon className="w-4 h-4 text-[#49B58A]" />
                    Public Practice Room
                  </div>
                  <p className="text-[11px] text-[#77766F] mt-1">
                    Listed in Public Rooms for any signed-in developer to join.
                  </p>
                </button>
              </div>

              {visibility === "private" && (
                <div className="space-y-2">
                  <label className="block text-xs font-medium text-[#EAE9E3]">
                    Participant Email (Optional if sharing private link directly)
                  </label>
                  <div className="relative">
                    <MailIcon className="w-4 h-4 text-[#77766F] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      value={inviteeEmail}
                      onChange={(e) => {
                        setInviteeEmail(e.target.value);
                        setErrorMsg("");
                      }}
                      placeholder="partner@example.com"
                      className="w-full h-10 pl-9 pr-3 rounded-lg bg-[#151512] border border-[#302F29] text-sm text-[#EAE9E3] placeholder-[#77766F] focus:outline-none focus:border-[#9A87E8]"
                    />
                  </div>
                  <p className="text-[11px] text-[#77766F]">
                    An in-app invitation (and email if configured) will be queued for this address
                    without exposing registration status.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* STEP 2: INTERVIEW TYPE */}
          {step === 2 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {INTERVIEW_TYPES.map((t) => {
                const Icon = t.icon;
                const active = interviewType === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleSwitchType(t.id)}
                    className={`p-4 rounded-xl border text-left cursor-pointer transition-colors ${
                      active
                        ? "bg-[#22221E] border-[#9A87E8]/60"
                        : "bg-[#151512] border-[#302F29] hover:bg-[#22221E]/60"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <Icon className={`w-4 h-4 ${active ? "text-[#9A87E8]" : "text-[#A09E95]"}`} />
                      {active && <StatusBadge variant="accent">Selected</StatusBadge>}
                    </div>
                    <div className="text-sm font-semibold text-[#EAE9E3] mt-2.5">{t.label}</div>
                    <p className="text-xs text-[#A09E95] mt-1 leading-relaxed">{t.desc}</p>
                  </button>
                );
              })}
            </div>
          )}

          {/* STEP 3: SELECT QUESTIONS / ROUNDS */}
          {step === 3 && interviewType === "dsa" && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-[#A09E95]">
                  Select one or more DSA problems ({selectedQuestions.length} selected)
                </span>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={dsaSearch}
                    onChange={(e) => setDsaSearch(e.target.value)}
                    placeholder="Search title or topic..."
                    className="h-8 px-2.5 rounded-lg bg-[#151512] border border-[#302F29] text-xs text-[#EAE9E3] placeholder-[#77766F] w-44"
                  />
                  <select
                    value={dsaDifficultyFilter}
                    onChange={(e) => setDsaDifficultyFilter(e.target.value)}
                    className="h-8 px-2.5 rounded-lg bg-[#151512] border border-[#302F29] text-xs text-[#EAE9E3]"
                  >
                    <option value="All">All Difficulties</option>
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {allDsa
                  .filter((p) => {
                    if (
                      dsaDifficultyFilter !== "All" &&
                      p.difficulty.toLowerCase() !== dsaDifficultyFilter.toLowerCase()
                    ) {
                      return false;
                    }
                    const q = dsaSearch.trim().toLowerCase();
                    if (!q) return true;
                    return `${p.problemNumber ?? ""} ${p.title} ${p.category}`
                      .toLowerCase()
                      .includes(q);
                  })
                  .map((p) => {
                    const checked = selectedQuestions.some((q) => q.questionId === p.id);
                    return (
                      <div
                        key={p.id}
                        onClick={() =>
                          toggleQuestion({
                            questionId: p.id,
                            title: p.title,
                            categoryType: "dsa",
                            subject: p.category,
                            difficulty: p.difficulty.toLowerCase(),
                            promptText: p.description.text,
                          })
                        }
                        className={`p-3 rounded-lg border cursor-pointer flex items-center justify-between gap-3 ${
                          checked
                            ? "bg-[#22221E] border-[#9A87E8]/60"
                            : "bg-[#151512] border-[#302F29]"
                        }`}
                      >
                        <div>
                          <div className="text-xs font-medium text-[#EAE9E3]">{p.title}</div>
                          <div className="text-[11px] text-[#77766F]">{p.category}</div>
                        </div>
                        <DifficultyBadge difficulty={p.difficulty} />
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {step === 3 && interviewType === "hr" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-[#A09E95]">
                  Select HR questions ({selectedQuestions.length} selected)
                </span>
                <select
                  value={hrCategoryFilter}
                  onChange={(e) => setHrCategoryFilter(e.target.value)}
                  className="h-8 px-2.5 rounded-lg bg-[#151512] border border-[#302F29] text-xs text-[#EAE9E3]"
                >
                  <option value="All">All Categories</option>
                  {HR_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                {HR_QUESTIONS.filter(
                  (q) => hrCategoryFilter === "All" || q.category === hrCategoryFilter
                ).map((q) => {
                  const checked = selectedQuestions.some((s) => s.questionId === q.id);
                  return (
                    <div
                      key={q.id}
                      onClick={() =>
                        toggleQuestion({
                          questionId: q.id,
                          title: q.title,
                          categoryType: "hr",
                          subject: q.category,
                          difficulty: q.difficulty.toLowerCase(),
                          promptText: q.expectedFocus,
                          expectedFocus: q.expectedFocus,
                        })
                      }
                      className={`p-3 rounded-lg border cursor-pointer flex items-center justify-between gap-3 ${
                        checked
                          ? "bg-[#22221E] border-[#9A87E8]/60"
                          : "bg-[#151512] border-[#302F29]"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-[#EAE9E3]">{q.title}</div>
                        <div className="text-[11px] text-[#C49A65]">{q.category}</div>
                      </div>
                      <DifficultyBadge difficulty={q.difficulty} />
                    </div>
                  );
                })}
              </div>

              <div className="flex gap-2 pt-2 border-t border-[#262520]">
                <input
                  type="text"
                  value={customQuestionInput}
                  onChange={(e) => setCustomQuestionInput(e.target.value)}
                  placeholder="Add a custom HR question..."
                  className="flex-1 h-8 px-2.5 rounded-lg bg-[#151512] border border-[#302F29] text-xs text-[#EAE9E3]"
                />
                <Button type="button" variant="secondary" size="sm" onClick={addCustomQuestion}>
                  <PlusIcon className="w-3.5 h-3.5" />
                  Add
                </Button>
              </div>
            </div>
          )}

          {step === 3 && interviewType === "technical" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-[#A09E95]">
                  Select technical questions ({selectedQuestions.length} selected)
                </span>
                <select
                  value={techSubjectFilter}
                  onChange={(e) => setTechSubjectFilter(e.target.value)}
                  className="h-8 px-2.5 rounded-lg bg-[#151512] border border-[#302F29] text-xs text-[#EAE9E3]"
                >
                  {TECH_SUBJECTS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                {TECH_QUESTIONS.filter((q) => q.subject === techSubjectFilter).map((q) => {
                  const checked = selectedQuestions.some((s) => s.questionId === q.id);
                  return (
                    <div
                      key={q.id}
                      onClick={() =>
                        toggleQuestion({
                          questionId: q.id,
                          title: q.question,
                          categoryType: "technical",
                          subject: q.subject,
                          difficulty: q.difficulty.toLowerCase(),
                          promptText: q.shortAnswer,
                        })
                      }
                      className={`p-3 rounded-lg border cursor-pointer flex items-center justify-between gap-3 ${
                        checked
                          ? "bg-[#22221E] border-[#9A87E8]/60"
                          : "bg-[#151512] border-[#302F29]"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-[#EAE9E3]">{q.question}</div>
                        <div className="text-[11px] text-[#9A87E8]">{q.subject}</div>
                      </div>
                      <DifficultyBadge difficulty={q.difficulty} />
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {step === 3 && interviewType === "mixed" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#A09E95]">
                  Customize placement rounds & allocate durations
                </span>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    setRounds((prev) => [
                      ...prev,
                      {
                        id: `round_${Date.now()}`,
                        title: `Round ${prev.length + 1}: Custom Round`,
                        type: "technical",
                        durationMinutes: 15,
                        questions: [],
                      },
                    ])
                  }
                >
                  <PlusIcon className="w-3.5 h-3.5" />
                  Add Round
                </Button>
              </div>

              <div className="space-y-2.5">
                {rounds.map((r, idx) => (
                  <div
                    key={r.id}
                    className={`p-3 rounded-xl border space-y-2.5 ${
                      activeMixedRoundIdx === idx
                        ? "bg-[#22221E] border-[#9A87E8]/50"
                        : "bg-[#151512] border-[#302F29]"
                    }`}
                  >
                    <div className="grid grid-cols-12 gap-2 items-center">
                      <input
                        type="text"
                        value={r.title}
                        onChange={(e) => updateMixedRound(idx, { title: e.target.value })}
                        className="col-span-6 h-8 px-2.5 rounded bg-[#1B1B18] border border-[#302F29] text-xs text-[#EAE9E3]"
                      />
                      <select
                        value={r.type}
                        onChange={(e) => updateMixedRound(idx, { type: e.target.value })}
                        className="col-span-3 h-8 px-2 rounded bg-[#1B1B18] border border-[#302F29] text-xs text-[#EAE9E3]"
                      >
                        <option value="hr">HR</option>
                        <option value="dsa">DSA</option>
                        <option value="technical">Technical</option>
                        <option value="project">Project</option>
                      </select>
                      <div className="col-span-2 flex items-center gap-1">
                        <input
                          type="number"
                          min={5}
                          max={120}
                          value={r.durationMinutes}
                          onChange={(e) =>
                            updateMixedRound(idx, { durationMinutes: Number(e.target.value) })
                          }
                          className="w-full h-8 px-2 rounded bg-[#1B1B18] border border-[#302F29] text-xs font-mono text-[#EAE9E3]"
                        />
                        <span className="text-[11px] text-[#77766F]">m</span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setRounds((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="col-span-1 text-[#77766F] hover:text-[#D66B6B] flex justify-center cursor-pointer"
                        aria-label="Remove round"
                      >
                        <Trash2Icon className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-[#A09E95]">
                        Questions attached: {r.questions.length}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setActiveMixedRoundIdx(activeMixedRoundIdx === idx ? -1 : idx)
                        }
                        className="text-[#9A87E8] hover:underline cursor-pointer"
                      >
                        {activeMixedRoundIdx === idx ? "Hide question picker" : "Choose questions"}
                      </button>
                    </div>

                    {activeMixedRoundIdx === idx && (
                      <div className="pt-2 border-t border-[#262520] max-h-36 overflow-y-auto space-y-1.5">
                        {(r.type === "dsa"
                          ? allDsa.map((p) => ({
                              questionId: p.id,
                              title: p.title,
                              categoryType: "dsa",
                              subject: p.category,
                              difficulty: p.difficulty.toLowerCase(),
                              promptText: p.description.text,
                            }))
                          : r.type === "technical"
                            ? TECH_QUESTIONS.map((t) => ({
                                questionId: t.id,
                                title: t.question,
                                categoryType: "technical",
                                subject: t.subject,
                                difficulty: t.difficulty.toLowerCase(),
                                promptText: t.shortAnswer,
                              }))
                            : HR_QUESTIONS.map((h) => ({
                                questionId: h.id,
                                title: h.title,
                                categoryType: r.type === "project" ? "project" : "hr",
                                subject: h.category,
                                difficulty: h.difficulty.toLowerCase(),
                                promptText: h.expectedFocus,
                              }))
                        ).map((qObj) => {
                          const picked = r.questions.some(
                            (rq) => rq.questionId === qObj.questionId
                          );
                          return (
                            <button
                              key={qObj.questionId}
                              type="button"
                              onClick={() => toggleMixedRoundQuestion(idx, qObj)}
                              className={`w-full text-left px-2.5 py-1.5 rounded text-xs border cursor-pointer ${
                                picked
                                  ? "bg-[#9A87E8]/15 border-[#9A87E8]/50 text-[#EAE9E3]"
                                  : "bg-[#1B1B18] border-[#302F29] text-[#A09E95]"
                              }`}
                            >
                              {qObj.title}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 4: SETTINGS */}
          {step === 4 && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#EAE9E3] mb-1.5">
                  Session Title (Optional)
                </label>
                <input
                  type="text"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder={
                    interviewType === "mixed"
                      ? "Mixed Placement Mock Interview"
                      : selectedQuestions[0]?.title || "Interview Session"
                  }
                  className="w-full h-9 px-3 rounded-lg bg-[#151512] border border-[#302F29] text-sm text-[#EAE9E3]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#EAE9E3] mb-1.5">
                    Duration (minutes)
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={240}
                    value={totalDurationMinutes}
                    onChange={(e) => setTotalDurationMinutes(Number(e.target.value))}
                    className="w-full h-9 px-3 rounded-lg bg-[#151512] border border-[#302F29] text-sm font-mono text-[#EAE9E3]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#EAE9E3] mb-1.5">
                    Scheduled Start (Optional)
                  </label>
                  <input
                    type="datetime-local"
                    value={scheduledFor}
                    onChange={(e) => setScheduledFor(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg bg-[#151512] border border-[#302F29] text-xs text-[#EAE9E3]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#EAE9E3] mb-1.5">
                  Instructions for Candidate (Optional)
                </label>
                <textarea
                  rows={3}
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="Share expectations, e.g., think aloud, focus on clean brute force before optimizing..."
                  className="w-full p-3 rounded-lg bg-[#151512] border border-[#302F29] text-xs text-[#EAE9E3]"
                />
              </div>

              <div className="p-3 rounded-lg bg-[#151512] border border-[#302F29] text-xs text-[#A09E95] flex items-center justify-between">
                <span>Your Role: <strong className="text-[#EAE9E3]">Interviewer (Host)</strong></span>
                <span>Partner Role: <strong className="text-[#EAE9E3]">Candidate</strong></span>
              </div>
            </div>
          )}

          {/* STEP 5: REVIEW & CREATE */}
          {step === 5 && !createdSession && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-[#151512] border border-[#302F29] space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[#77766F]">Interview Type</span>
                  <StatusBadge variant="accent">{interviewType.toUpperCase()}</StatusBadge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#77766F]">Access</span>
                  <span className="text-[#EAE9E3] font-medium">
                    {visibility === "private"
                      ? inviteeEmail.trim()
                        ? `Private invite -> ${inviteeEmail.trim()}`
                        : "Private invite link"
                      : "Public Room"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#77766F]">Duration</span>
                  <span className="font-mono text-[#EAE9E3]">{totalDurationMinutes} min</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#77766F]">
                    {interviewType === "mixed" ? "Rounds" : "Questions"}
                  </span>
                  <span className="font-mono text-[#EAE9E3]">
                    {interviewType === "mixed" ? rounds.length : selectedQuestions.length}
                  </span>
                </div>
              </div>

              <p className="text-xs text-[#77766F]">
                The session starts in the <strong>Waiting Room</strong> and will not begin until
                the participant joins/accepts and you click Start Interview.
              </p>
            </div>
          )}

          {step === 5 && createdSession && (
            <div className="p-5 rounded-xl bg-[#151512] border border-[#49B58A]/40 space-y-4 text-center">
              <CheckCircle2Icon className="w-8 h-8 text-[#49B58A] mx-auto" />
              <div>
                <h4 className="text-sm font-semibold text-[#EAE9E3]">
                  Interview Room Created
                </h4>
                <p className="text-xs text-[#A09E95] mt-1">
                  {createdSession.invitedEmail
                    ? "Your private invitation has been queued. Share the secure link below or wait for them to accept in-app."
                    : "Share the room link below with your interview partner."}
                </p>
              </div>

              <div className="flex items-center gap-2 p-2 rounded-lg bg-[#1B1B18] border border-[#302F29]">
                <input
                  type="text"
                  readOnly
                  value={inviteUrl}
                  className="flex-1 bg-transparent text-xs font-mono text-[#EAE9E3] focus:outline-none"
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    navigator.clipboard?.writeText(inviteUrl);
                    toast.success("Invite link copied");
                  }}
                >
                  <CopyIcon className="w-3.5 h-3.5" />
                  Copy
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-[#151512] border-t border-[#302F29] flex items-center justify-between gap-2 shrink-0">
          {createdSession ? (
            <>
              <Button type="button" variant="secondary" size="md" onClick={handleClose}>
                Done
              </Button>
              <Button
                type="button"
                variant="primary"
                size="md"
                onClick={() => {
                  const target = createdSession._id;
                  handleClose();
                  onEnterRoom?.(target);
                }}
              >
                Open Waiting Room
                <ArrowRightIcon className="w-4 h-4" />
              </Button>
            </>
          ) : (
            <>
              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={step === 1 ? handleClose : () => setStep((s) => s - 1)}
              >
                {step === 1 ? (
                  "Cancel"
                ) : (
                  <>
                    <ArrowLeftIcon className="w-4 h-4" />
                    Back
                  </>
                )}
              </Button>

              {step < 5 ? (
                <Button type="button" variant="primary" size="md" onClick={handleNext}>
                  Next
                  <ArrowRightIcon className="w-4 h-4" />
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  onClick={handleCreate}
                  disabled={isCreating}
                >
                  {isCreating ? (
                    <>
                      <Loader2Icon className="w-4 h-4 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    "Create Interview"
                  )}
                </Button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
