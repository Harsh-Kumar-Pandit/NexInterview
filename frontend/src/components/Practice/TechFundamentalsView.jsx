import { useMemo, useState } from "react";
import { useClerk, useUser } from "@clerk/react";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BookmarkIcon,
  BookOpenIcon,
  CheckCircle2Icon,
  SaveIcon,
} from "lucide-react";
import toast from "react-hot-toast";
import { TECH_QUESTIONS, TECH_SUBJECTS } from "../../data/techQuestions";
import { usePrepProgress, useUpsertPrepAnswer } from "../../hooks/usePractice";
import { Button } from "../ui/Button";
import { DifficultyBadge } from "../ui/Badge";
import { SkeletonBox } from "../ui/StateViews";

export default function TechFundamentalsView() {
  const { isSignedIn } = useUser();
  const { openSignIn } = useClerk();

  const [activeSubject, setActiveSubject] = useState(null);
  const [selectedQuestionId, setSelectedQuestionId] = useState(null);
  const [draftNotes, setDraftNotes] = useState({});

  const { data: prepData, isLoading } = usePrepProgress("technical", isSignedIn);
  const upsertMutation = useUpsertPrepAnswer("technical");

  const savedByQ = useMemo(() => {
    const map = new Map();
    for (const item of prepData?.items || []) {
      map.set(item.questionId, item);
    }
    return map;
  }, [prepData]);

  const subjectQuestions = useMemo(
    () =>
      activeSubject
        ? TECH_QUESTIONS.filter((q) => q.subject === activeSubject)
        : [],
    [activeSubject]
  );

  const activeQuestion =
    subjectQuestions.find((q) => q.id === selectedQuestionId) ||
    subjectQuestions[0] ||
    null;

  const requireAuth = () => {
    if (!isSignedIn) {
      openSignIn();
      return false;
    }
    return true;
  };

  const handleSelectSubject = (subject) => {
    setActiveSubject(subject);
    const first = TECH_QUESTIONS.find((q) => q.subject === subject);
    setSelectedQuestionId(first?.id || null);
  };

  const handleToggleUnderstood = (q) => {
    if (!requireAuth()) return;
    const prev = savedByQ.get(q.id)?.practiced;
    upsertMutation.mutate(
      {
        questionId: q.id,
        practiced: !prev,
        subject: q.subject,
        questionTitle: q.question,
      },
      {
        onSuccess: () =>
          toast.success(!prev ? "Marked as understood" : "Unmarked understood"),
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
        subject: q.subject,
        questionTitle: q.question,
      },
      { onSuccess: () => toast.success(!prev ? "Bookmarked" : "Removed bookmark") }
    );
  };

  const handleSaveNotes = (q, noteText) => {
    if (!requireAuth()) return;
    upsertMutation.mutate(
      {
        questionId: q.id,
        answerText: noteText,
        subject: q.subject,
        questionTitle: q.question,
      },
      { onSuccess: () => toast.success("Personal notes saved") }
    );
  };

  if (isSignedIn && isLoading) {
    return <SkeletonBox className="h-64" />;
  }

  // Subject Directory View (not all questions dumped onto one page)
  if (!activeSubject) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {TECH_SUBJECTS.map((subject) => {
          const qs = TECH_QUESTIONS.filter((q) => q.subject === subject);
          const understood = qs.filter((q) => savedByQ.get(q.id)?.practiced).length;
          return (
            <button
              key={subject}
              type="button"
              onClick={() => handleSelectSubject(subject)}
              className="text-left p-5 rounded-xl bg-[#1B1B18] border border-[#302F29] hover:border-[#9A87E8]/60 hover:bg-[#22221E] transition-colors cursor-pointer flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#151512] border border-[#302F29] flex items-center justify-center text-[#9A87E8]">
                  <BookOpenIcon className="w-4 h-4" />
                </div>
                <span className="text-xs font-mono text-[#77766F]">
                  {qs.length} {qs.length === 1 ? "question" : "questions"}
                </span>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-[#EAE9E3]">{subject}</h3>
                <div className="mt-2 flex items-center justify-between text-xs">
                  <span className="text-[#A09E95]">
                    {isSignedIn ? `${understood}/${qs.length} understood` : "Explore concepts"}
                  </span>
                  <ArrowRightIcon className="w-3.5 h-3.5 text-[#9A87E8]" />
                </div>
              </div>
            </button>
          );
        })}
      </div>
    );
  }

  const savedItem = activeQuestion ? savedByQ.get(activeQuestion.id) : null;
  const noteText =
    activeQuestion && draftNotes[activeQuestion.id] !== undefined
      ? draftNotes[activeQuestion.id]
      : savedItem?.answerText || "";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#1B1B18] border border-[#302F29] rounded-xl px-4 py-3">
        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => setActiveSubject(null)}
          >
            <ArrowLeftIcon className="w-3.5 h-3.5" />
            All Subjects
          </Button>
          <div>
            <h2 className="text-sm font-semibold text-[#EAE9E3]">{activeSubject}</h2>
            <p className="text-[11px] text-[#77766F]">
              {subjectQuestions.length} curated interview questions
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Subject Question List */}
        <div className="lg:col-span-4 space-y-2">
          {subjectQuestions.map((q) => {
            const saved = savedByQ.get(q.id);
            const selected = activeQuestion?.id === q.id;
            return (
              <div
                key={q.id}
                onClick={() => setSelectedQuestionId(q.id)}
                className={`p-3.5 rounded-xl border transition-colors cursor-pointer flex items-start justify-between gap-2 ${
                  selected
                    ? "bg-[#22221E] border-[#9A87E8]/60"
                    : "bg-[#1B1B18] border-[#302F29] hover:bg-[#22221E]/60"
                }`}
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center gap-2">
                    <DifficultyBadge difficulty={q.difficulty} />
                    {saved?.practiced && (
                      <CheckCircle2Icon className="w-3.5 h-3.5 text-[#49B58A]" />
                    )}
                  </div>
                  <p className="text-xs font-medium text-[#EAE9E3] leading-snug">
                    {q.question}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggleBookmark(q);
                  }}
                  className={`p-1 rounded cursor-pointer shrink-0 ${
                    saved?.bookmarked
                      ? "text-[#C49A65]"
                      : "text-[#77766F] hover:text-[#EAE9E3]"
                  }`}
                  aria-label="Bookmark technical question"
                >
                  <BookmarkIcon
                    className={`w-4 h-4 ${saved?.bookmarked ? "fill-current" : ""}`}
                  />
                </button>
              </div>
            );
          })}
        </div>

        {/* Question Detail Card */}
        {activeQuestion && (
          <div className="lg:col-span-8 bg-[#1B1B18] border border-[#302F29] rounded-xl p-5 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#262520]">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-[#9A87E8]">
                    {activeQuestion.subject}
                  </span>
                  <DifficultyBadge difficulty={activeQuestion.difficulty} />
                </div>
                <h3 className="text-base font-semibold text-[#EAE9E3]">
                  {activeQuestion.question}
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant={savedItem?.practiced ? "primary" : "secondary"}
                  size="sm"
                  onClick={() => handleToggleUnderstood(activeQuestion)}
                  disabled={upsertMutation.isPending}
                >
                  <CheckCircle2Icon className="w-3.5 h-3.5" />
                  {savedItem?.practiced ? "Understood" : "Mark Understood"}
                </Button>
              </div>
            </div>

            <div className="space-y-4 text-xs">
              <div className="p-3.5 rounded-lg bg-[#151512] border border-[#302F29] space-y-1">
                <div className="text-[10px] uppercase tracking-wider font-semibold text-[#49B58A]">
                  Short Interview Answer
                </div>
                <p className="text-[#EAE9E3] leading-relaxed">
                  {activeQuestion.shortAnswer}
                </p>
              </div>

              <div className="p-3.5 rounded-lg bg-[#151512] border border-[#302F29] space-y-1">
                <div className="text-[10px] uppercase tracking-wider font-semibold text-[#77766F]">
                  Detailed Explanation
                </div>
                <p className="text-[#A09E95] leading-relaxed">
                  {activeQuestion.detailedExplanation}
                </p>
              </div>

              <div className="p-3.5 rounded-lg bg-[#151512] border border-[#302F29] space-y-1">
                <div className="text-[10px] uppercase tracking-wider font-semibold text-[#C49A65]">
                  Practical Example
                </div>
                <p className="text-[#A09E95] leading-relaxed">
                  {activeQuestion.practicalExample}
                </p>
              </div>

              {activeQuestion.followUpQuestions?.length > 0 && (
                <div className="p-3.5 rounded-lg bg-[#151512] border border-[#302F29] space-y-1.5">
                  <div className="text-[10px] uppercase tracking-wider font-semibold text-[#9A87E8]">
                    Common Follow-Up Questions
                  </div>
                  <ul className="space-y-1 text-[#A09E95]">
                    {activeQuestion.followUpQuestions.map((fq, idx) => (
                      <li key={idx} className="flex gap-1.5">
                        <span className="text-[#9A87E8]">•</span>
                        <span>{fq}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Personal Notes */}
              <div className="space-y-2 pt-2 border-t border-[#262520]">
                <label className="block text-xs font-semibold text-[#EAE9E3]">
                  Personal Notes
                </label>
                <textarea
                  rows={4}
                  value={noteText}
                  onChange={(e) =>
                    setDraftNotes((prev) => ({
                      ...prev,
                      [activeQuestion.id]: e.target.value,
                    }))
                  }
                  placeholder="Write your own summary, diagrams/notes, or memory hooks..."
                  className="w-full p-3 rounded-xl bg-[#151512] border border-[#302F29] text-xs text-[#EAE9E3] placeholder-[#77766F] leading-relaxed focus:outline-none focus:border-[#9A87E8]"
                />
                <div className="flex justify-end">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => handleSaveNotes(activeQuestion, noteText)}
                    disabled={upsertMutation.isPending}
                  >
                    <SaveIcon className="w-3.5 h-3.5" />
                    Save Notes
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
