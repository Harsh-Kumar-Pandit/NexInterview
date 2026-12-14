import { useMemo, useState } from "react";
import { useClerk, useUser } from "@clerk/react";
import {
  BookmarkIcon,
  CheckCircle2Icon,
  ChevronDownIcon,
  ChevronRightIcon,
  CopyIcon,
  SaveIcon,
  SearchIcon,
} from "lucide-react";
import toast from "react-hot-toast";
import { HR_CATEGORIES, HR_QUESTIONS } from "../../data/hrQuestions";
import { usePrepProgress, useUpsertPrepAnswer } from "../../hooks/usePractice";
import { Button } from "../ui/Button";
import { DifficultyBadge, StatusBadge } from "../ui/Badge";
import { EmptyState, SkeletonBox } from "../ui/StateViews";

export default function HrPracticeView() {
  const { isSignedIn } = useUser();
  const { openSignIn } = useClerk();

  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // all | practiced | bookmarked
  const [selectedId, setSelectedId] = useState(HR_QUESTIONS[0].id);
  const [draftAnswers, setDraftAnswers] = useState({});
  const [showSampleComparison, setShowSampleComparison] = useState(false);

  const { data: prepData, isLoading } = usePrepProgress("hr", isSignedIn);
  const upsertMutation = useUpsertPrepAnswer("hr");

  const savedByQ = useMemo(() => {
    const map = new Map();
    for (const item of prepData?.items || []) {
      map.set(item.questionId, item);
    }
    return map;
  }, [prepData]);

  const filteredQuestions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return HR_QUESTIONS.filter((item) => {
      if (category !== "All" && item.category !== category) return false;
      const saved = savedByQ.get(item.id);
      if (statusFilter === "practiced" && !saved?.practiced) return false;
      if (statusFilter === "bookmarked" && !saved?.bookmarked) return false;
      if (q) {
        const hay = `${item.title} ${item.category} ${item.expectedFocus}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [category, search, statusFilter, savedByQ]);

  const activeQuestion =
    HR_QUESTIONS.find((q) => q.id === selectedId) || filteredQuestions[0] || HR_QUESTIONS[0];
  const savedItem = savedByQ.get(activeQuestion.id);
  const currentAnswer =
    draftAnswers[activeQuestion.id] !== undefined
      ? draftAnswers[activeQuestion.id]
      : savedItem?.answerText || "";

  const requireAuth = () => {
    if (!isSignedIn) {
      openSignIn();
      return false;
    }
    return true;
  };

  const handleSaveAnswer = () => {
    if (!requireAuth()) return;
    upsertMutation.mutate(
      {
        questionId: activeQuestion.id,
        answerText: currentAnswer,
        subject: activeQuestion.category,
        questionTitle: activeQuestion.title,
      },
      { onSuccess: () => toast.success("Answer saved") }
    );
  };

  const handleTogglePracticed = () => {
    if (!requireAuth()) return;
    const next = !savedItem?.practiced;
    upsertMutation.mutate(
      {
        questionId: activeQuestion.id,
        practiced: next,
        subject: activeQuestion.category,
        questionTitle: activeQuestion.title,
      },
      {
        onSuccess: () =>
          toast.success(next ? "Marked as practiced" : "Unmarked practiced"),
      }
    );
  };

  const handleToggleBookmark = (q) => {
    if (!requireAuth()) return;
    const prev = savedByQ.get(q.id)?.bookmarked;
    upsertMutation.mutate(
      {
        questionId: q.id,
        bookmarked: !prev,
        subject: q.category,
        questionTitle: q.title,
      },
      { onSuccess: () => toast.success(!prev ? "Bookmarked" : "Removed bookmark") }
    );
  };

  const practicedCount = (prepData?.items || []).filter((i) => i.practiced).length;

  const savedAnswerText = savedItem?.answerText?.trim() || "";
  const hasSavedAnswer = savedAnswerText.length > 0;
  const displayedAnswerText = hasSavedAnswer
    ? savedItem.answerText
    : activeQuestion.exampleAnswer;

  const handleCopyDisplayed = () => {
    navigator.clipboard?.writeText(displayedAnswerText);
    toast.success(hasSavedAnswer ? "Saved answer copied" : "Sample answer copied");
  };

  return (
    <div className="space-y-5">
      {/* Filters */}
      <div className="bg-[#1B1B18] border border-[#302F29] rounded-xl p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <SearchIcon className="w-4 h-4 text-[#77766F] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search HR & behavioral questions..."
              className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#151512] border border-[#302F29] text-sm text-[#EAE9E3] placeholder-[#77766F] focus:outline-none focus:border-[#9A87E8]"
            />
          </div>

          <div className="md:col-span-4">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full h-9 px-3 rounded-lg bg-[#151512] border border-[#302F29] text-sm text-[#EAE9E3] focus:outline-none focus:border-[#9A87E8]"
              aria-label="Filter HR category"
            >
              <option value="All">All HR Categories</option>
              {HR_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3 flex items-center gap-1 bg-[#151512] border border-[#302F29] rounded-lg p-1">
            {[
              { id: "all", label: "All" },
              { id: "practiced", label: "Practiced" },
              { id: "bookmarked", label: "Saved" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`flex-1 h-7 rounded text-xs font-medium cursor-pointer ${
                  statusFilter === tab.id
                    ? "bg-[#22221E] text-[#EAE9E3] border border-[#302F29]"
                    : "text-[#77766F] hover:text-[#EAE9E3]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-[#77766F] pt-2 border-t border-[#262520]">
          <span>
            {filteredQuestions.length} of {HR_QUESTIONS.length} HR questions shown
          </span>
          {isSignedIn && (
            <span className="font-mono text-[#49B58A]">
              {practicedCount} / {HR_QUESTIONS.length} practiced
            </span>
          )}
        </div>
      </div>

      {/* Master-Detail Workspace */}
      {isSignedIn && isLoading ? (
        <SkeletonBox className="h-72" />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Question List */}
          <div className="lg:col-span-5 space-y-2">
            {filteredQuestions.length === 0 ? (
              <EmptyState
                title="No matching HR questions"
                description="Try clearing your search or category filter."
              />
            ) : (
              filteredQuestions.map((q, idx) => {
                const saved = savedByQ.get(q.id);
                const isSelected = activeQuestion.id === q.id;
                return (
                  <div
                    key={q.id}
                    onClick={() => {
                      setSelectedId(q.id);
                      setShowSampleComparison(false);
                    }}
                    className={`p-3.5 rounded-xl border transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                      isSelected
                        ? "bg-[#22221E] border-[#9A87E8]/70"
                        : "bg-[#1B1B18] border-[#302F29] hover:bg-[#22221E]/60"
                    }`}
                  >
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-mono text-[#77766F]">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span className="text-[11px] font-medium text-[#C49A65]">
                          {q.category}
                        </span>
                        <DifficultyBadge difficulty={q.difficulty} />
                        {q.useStar && <StatusBadge variant="accent">STAR</StatusBadge>}
                        {saved?.practiced && (
                          <CheckCircle2Icon className="w-3.5 h-3.5 text-[#49B58A]" />
                        )}
                      </div>
                      <p className="text-sm font-medium text-[#EAE9E3] leading-snug">
                        {q.title}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleBookmark(q);
                      }}
                      className={`p-1.5 rounded-lg cursor-pointer shrink-0 ${
                        saved?.bookmarked
                          ? "text-[#C49A65]"
                          : "text-[#77766F] hover:text-[#EAE9E3]"
                      }`}
                      aria-label="Bookmark HR question"
                    >
                      <BookmarkIcon
                        className={`w-4 h-4 ${saved?.bookmarked ? "fill-current" : ""}`}
                      />
                    </button>
                  </div>
                );
              })
            )}
          </div>

          {/* Right: Workspace & AI Feedback */}
          <div className="lg:col-span-7 bg-[#1B1B18] border border-[#302F29] rounded-xl p-5 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#262520]">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-[#C49A65]">
                    {activeQuestion.category}
                  </span>
                  <DifficultyBadge difficulty={activeQuestion.difficulty} />
                  {activeQuestion.useStar && (
                    <StatusBadge variant="accent">STAR Framework</StatusBadge>
                  )}
                </div>
                <h2 className="text-lg font-semibold text-[#EAE9E3] leading-snug">
                  {activeQuestion.title}
                </h2>
              </div>

              <Button
                type="button"
                variant={savedItem?.practiced ? "primary" : "secondary"}
                size="sm"
                onClick={handleTogglePracticed}
                disabled={upsertMutation.isPending}
              >
                <CheckCircle2Icon className="w-3.5 h-3.5" />
                {savedItem?.practiced ? "Practiced" : "Mark Practiced"}
              </Button>
            </div>

            {/* Expectations & Structure */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-lg bg-[#151512] border border-[#302F29] space-y-1">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#77766F]">
                  What Interviewers Expect
                </div>
                <p className="text-[#A09E95] leading-relaxed">
                  {activeQuestion.expectedFocus}
                </p>
              </div>

              <div className="p-3.5 rounded-lg bg-[#151512] border border-[#302F29] space-y-1.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#77766F]">
                  {activeQuestion.useStar ? "STAR Answer Structure" : "Recommended Structure"}
                </div>
                <ul className="space-y-1 text-[#A09E95]">
                  {activeQuestion.answerStructure.map((step, i) => (
                    <li key={i} className="flex gap-1.5">
                      <span className="text-[#9A87E8]">•</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Active Answer Card: User's Saved Answer when saved, otherwise generic Sample Answer */}
            <div className="rounded-xl bg-[#151512] border border-[#302F29] overflow-hidden">
              <div className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 bg-[#1B1B18]/40">
                <div className="flex items-center gap-2">
                  <span
                    className={`text-xs font-semibold ${
                      hasSavedAnswer ? "text-[#9A87E8]" : "text-[#49B58A]"
                    }`}
                  >
                    {hasSavedAnswer ? "Your Saved Answer" : "Sample Answer"}
                  </span>
                  {hasSavedAnswer && (
                    <button
                      type="button"
                      onClick={() => setShowSampleComparison((prev) => !prev)}
                      className="inline-flex items-center gap-1 text-[11px] text-[#A09E95] hover:text-[#EAE9E3] cursor-pointer"
                    >
                      {showSampleComparison ? (
                        <ChevronDownIcon className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronRightIcon className="w-3.5 h-3.5" />
                      )}
                      {showSampleComparison ? "Hide Sample Answer" : "View Sample Answer"}
                    </button>
                  )}
                </div>

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleCopyDisplayed}
                  className="h-7 px-2 text-[11px]"
                >
                  <CopyIcon className="w-3.5 h-3.5" />
                  Copy
                </Button>
              </div>

              <div
                className={`px-4 py-3.5 text-sm text-[#EAE9E3] leading-relaxed whitespace-pre-line border-t border-[#262520] border-l-2 ${
                  hasSavedAnswer ? "border-l-[#9A87E8]" : "border-l-[#49B58A]"
                }`}
              >
                {displayedAnswerText}
              </div>

              {hasSavedAnswer && showSampleComparison && (
                <div className="px-4 py-3 text-xs text-[#A09E95] leading-relaxed whitespace-pre-line border-t border-[#262520] bg-[#1B1B18]/30">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-[#49B58A] mb-1.5">
                    Sample Answer Reference
                  </div>
                  {activeQuestion.exampleAnswer}
                </div>
              )}
            </div>

            {/* Personal Answer Editor */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="hr-personal-answer"
                  className="text-xs font-semibold text-[#EAE9E3]"
                >
                  {hasSavedAnswer ? "Edit Your Personal Answer" : "Write Your Personal Answer"}
                </label>
                <span className="text-[11px] text-[#77766F]">
                  Saved privately to your account
                </span>
              </div>

              <textarea
                id="hr-personal-answer"
                rows={5}
                value={currentAnswer}
                onChange={(e) =>
                  setDraftAnswers((prev) => ({
                    ...prev,
                    [activeQuestion.id]: e.target.value,
                  }))
                }
                placeholder={
                  activeQuestion.useStar
                    ? "Draft your personalized answer using Situation, Task, Action, and Result..."
                    : "Write your own personalized answer here — once saved, it displays above instead of the sample answer..."
                }
                className="w-full p-3 rounded-xl bg-[#151512] border border-[#302F29] text-sm text-[#EAE9E3] placeholder-[#77766F] leading-relaxed focus:outline-none focus:border-[#9A87E8]"
              />

              <div className="flex flex-wrap items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={handleSaveAnswer}
                  disabled={upsertMutation.isPending}
                >
                  <SaveIcon className="w-3.5 h-3.5" />
                  Save Answer
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
