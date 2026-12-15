import { useState } from "react";
import { Link } from "react-router";
import {
  ArrowRightIcon,
  BookmarkIcon,
  CheckCircle2Icon,
  ChevronDownIcon,
  ChevronRightIcon,
  HistoryIcon,
  LightbulbIcon,
  RotateCcwIcon,
} from "lucide-react";
import { DifficultyBadge, StatusBadge, TopicTag } from "../ui/Badge";
import { Button } from "../ui/Button";
import CustomTestCasesPanel from "../Interview/CustomTestCasesPanel";
import { PROBLEMS } from "../../data/problems";

export default function ProblemDescriptionPanel({
  problem,
  currentProblemId,
  onProblemChange,
  allProblems = [],
  isSolved = false,
  isBookmarked = false,
  onToggleBookmark,
  attempts = [],
  onLoadAttemptCode,
  customTestCases = [],
  onCustomTestCasesChange,
  onRunCustomTestCase,
  isRunning = false,
  noteContent = "",
  onSaveNote,
  isSavingNote = false,
}) {
  const [activeTab, setActiveTab] = useState("description");
  const [openHints, setOpenHints] = useState({});
  const [draftNote, setDraftNote] = useState(null);

  const toggleHint = (idx) => {
    setOpenHints((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const allById = {};
  for (const p of allProblems) allById[p.id] = p;
  const relatedProblems = (problem.relatedIds || [])
    .map((rid) => allById[rid] || PROBLEMS[rid])
    .filter(Boolean);

  const displayedNote = draftNote !== null ? draftNote : noteContent;

  return (
    <div className="h-full flex flex-col bg-[#151512] text-[#EAE9E3] overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-[#302F29] bg-[#1B1B18] space-y-3 shrink-0">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-semibold text-[#EAE9E3] truncate">
                {problem.problemNumber != null ? `${problem.problemNumber}. ` : ""}
                {problem.title}
              </h1>
              <DifficultyBadge difficulty={problem.difficulty} />
              {isSolved && (
                <StatusBadge variant="success">
                  <CheckCircle2Icon className="w-3 h-3" />
                  Solved
                </StatusBadge>
              )}
            </div>

            {(problem.topics?.length > 0 || problem.companies?.length > 0) && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {problem.topics?.map((t) => (
                  <TopicTag key={t}>{t}</TopicTag>
                ))}
                {problem.subtopics?.map((st) => (
                  <span
                    key={st}
                    className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-[#151512] text-[#A09E95] border border-[#302F29]"
                  >
                    {st}
                  </span>
                ))}
                {problem.companies?.map((c) => (
                  <span
                    key={c}
                    className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-[#22221E] text-[#C49A65] border border-[#302F29]"
                  >
                    {c}
                  </span>
                ))}
              </div>
            )}
          </div>

          {onToggleBookmark && (
            <button
              type="button"
              onClick={() => onToggleBookmark(problem.id)}
              title={isBookmarked ? "Remove bookmark" : "Bookmark problem"}
              className={`p-2 rounded-lg border transition-colors cursor-pointer shrink-0 ${
                isBookmarked
                  ? "bg-[#C49A65]/15 border-[#C49A65]/35 text-[#C49A65]"
                  : "bg-[#151512] border-[#302F29] text-[#77766F] hover:text-[#EAE9E3]"
              }`}
            >
              <BookmarkIcon className={`w-4 h-4 ${isBookmarked ? "fill-current" : ""}`} />
            </button>
          )}
        </div>

        {/* Problem Switcher */}
        {allProblems.length > 0 && onProblemChange && (
          <select
            value={currentProblemId}
            onChange={(e) => {
              setDraftNote(null);
              onProblemChange(e.target.value);
            }}
            className="w-full h-8 px-2.5 rounded-lg bg-[#151512] border border-[#302F29] text-xs text-[#EAE9E3] focus:outline-none focus:border-[#9A87E8]"
            aria-label="Switch coding problem"
          >
            {allProblems.map((p) => (
              <option key={p.id} value={p.id}>
                {p.problemNumber != null ? `#${p.problemNumber} · ` : ""}
                {p.title} ({p.difficulty})
              </option>
            ))}
          </select>
        )}

        {/* Section Tabs */}
        <div className="flex flex-wrap items-center gap-1 pt-1">
          {[
            { id: "description", label: "Description" },
            { id: "hints", label: `Hints (${problem.hints?.length || 0})` },
            ...(problem.editorial ? [{ id: "editorial", label: "Editorial" }] : []),
            { id: "tests", label: `Test Cases (${customTestCases.length})` },
            { id: "attempts", label: `Attempts (${attempts.length})` },
            { id: "notes", label: "Notes" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? "bg-[#22221E] text-[#EAE9E3] border border-[#302F29]"
                  : "text-[#77766F] hover:text-[#EAE9E3]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {activeTab === "description" && (
          <>
            <section className="space-y-2.5">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#77766F]">
                Problem Statement
              </h2>
              <div className="text-sm text-[#EAE9E3] leading-relaxed space-y-2">
                <p>{problem.description?.text}</p>
                {problem.description?.notes?.map((note, idx) => (
                  <p key={idx} className="text-[#A09E95]">
                    {note}
                  </p>
                ))}
              </div>
            </section>

            {problem.examples?.length > 0 && (
              <section className="space-y-3">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[#77766F]">
                  Examples
                </h2>
                <div className="space-y-3">
                  {problem.examples.map((ex, idx) => (
                    <div
                      key={idx}
                      className="rounded-lg bg-[#1B1B18] border border-[#302F29] p-3.5 font-mono text-xs space-y-1.5"
                    >
                      <div className="text-[11px] font-sans font-semibold text-[#A09E95]">
                        Example {idx + 1}
                      </div>
                      <div>
                        <span className="text-[#77766F]">Input: </span>
                        <span className="text-[#EAE9E3]">{ex.input}</span>
                      </div>
                      <div>
                        <span className="text-[#77766F]">Output: </span>
                        <span className="text-[#49B58A]">{ex.output}</span>
                      </div>
                      {ex.explanation && (
                        <div className="pt-1.5 border-t border-[#262520] font-sans text-[#A09E95]">
                          <span className="font-medium text-[#EAE9E3]">Explanation: </span>
                          {ex.explanation}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {problem.constraints?.length > 0 && (
              <section className="space-y-2">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[#77766F]">
                  Constraints
                </h2>
                <ul className="rounded-lg bg-[#1B1B18] border border-[#302F29] p-3.5 space-y-1.5">
                  {problem.constraints.map((c, idx) => (
                    <li key={idx} className="text-xs font-mono text-[#A09E95] flex items-start gap-2">
                      <span className="text-[#9A87E8]">•</span>
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {relatedProblems.length > 0 && (
              <section className="space-y-2">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[#77766F]">
                  Related Questions
                </h2>
                <div className="space-y-1.5">
                  {relatedProblems.map((rel) => (
                    <Link
                      key={rel.id}
                      to={`/problems/${rel.id}`}
                      onClick={() => setDraftNote(null)}
                      className="flex items-center justify-between p-2.5 rounded-lg bg-[#1B1B18] border border-[#302F29] hover:border-[#424038] text-xs"
                    >
                      <span className="font-medium text-[#EAE9E3]">{rel.title}</span>
                      <div className="flex items-center gap-2">
                        <DifficultyBadge difficulty={rel.difficulty} />
                        <ArrowRightIcon className="w-3.5 h-3.5 text-[#77766F]" />
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </>
        )}

        {activeTab === "hints" && (
          <div className="space-y-2.5">
            {!problem.hints?.length ? (
              <p className="text-xs text-[#77766F]">No hints available for this problem.</p>
            ) : (
              problem.hints.map((hint, idx) => {
                const open = Boolean(openHints[idx]);
                return (
                  <div
                    key={idx}
                    className="rounded-lg bg-[#1B1B18] border border-[#302F29] overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => toggleHint(idx)}
                      className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-medium text-[#EAE9E3] hover:bg-[#22221E] cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-2">
                        <LightbulbIcon className="w-3.5 h-3.5 text-[#C49A65]" />
                        Hint {idx + 1}
                      </span>
                      {open ? (
                        <ChevronDownIcon className="w-4 h-4 text-[#77766F]" />
                      ) : (
                        <ChevronRightIcon className="w-4 h-4 text-[#77766F]" />
                      )}
                    </button>
                    {open && (
                      <div className="px-3.5 pb-3 pt-1 text-xs text-[#A09E95] leading-relaxed border-t border-[#262520]">
                        {hint}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {activeTab === "editorial" && problem.editorial && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-lg bg-[#1B1B18] border border-[#302F29] p-3">
                <div className="text-[10px] font-mono uppercase tracking-wider text-[#77766F]">
                  Time Complexity
                </div>
                <div className="text-sm font-mono font-semibold text-[#49B58A] mt-1">
                  {problem.editorial.timeComplexity}
                </div>
              </div>
              <div className="rounded-lg bg-[#1B1B18] border border-[#302F29] p-3">
                <div className="text-[10px] font-mono uppercase tracking-wider text-[#77766F]">
                  Space Complexity
                </div>
                <div className="text-sm font-mono font-semibold text-[#9A87E8] mt-1">
                  {problem.editorial.spaceComplexity}
                </div>
              </div>
            </div>

            {problem.editorial.approach && (
              <section className="rounded-lg bg-[#1B1B18] border border-[#302F29] p-3.5 space-y-1.5">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[#C49A65]">
                  Optimal Approach
                </h2>
                <p className="text-xs text-[#EAE9E3] leading-relaxed">
                  {problem.editorial.approach}
                </p>
              </section>
            )}

            {problem.editorial.keyTakeaway && (
              <section className="rounded-lg bg-[#9A87E8]/10 border border-[#9A87E8]/30 p-3.5 space-y-1">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[#9A87E8]">
                  Key Takeaway
                </h2>
                <p className="text-xs text-[#EAE9E3] leading-relaxed">
                  {problem.editorial.keyTakeaway}
                </p>
              </section>
            )}
          </div>
        )}

        {activeTab === "tests" && (
          <CustomTestCasesPanel
            testCases={customTestCases}
            onChange={onCustomTestCasesChange}
            onRunCustomCase={onRunCustomTestCase}
            isRunning={isRunning}
          />
        )}

        {activeTab === "attempts" && (
          <div className="space-y-2.5">
            {attempts.length === 0 ? (
              <div className="text-center py-8 space-y-2">
                <HistoryIcon className="w-5 h-5 text-[#77766F] mx-auto" />
                <p className="text-xs text-[#77766F]">
                  No runs or submissions recorded for this problem yet.
                </p>
              </div>
            ) : (
              attempts.map((att) => (
                <div
                  key={att._id}
                  className="p-3 rounded-lg bg-[#1B1B18] border border-[#302F29] space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <StatusBadge
                        variant={
                          att.status === "passed"
                            ? "success"
                            : att.status === "error"
                              ? "error"
                              : "warning"
                        }
                      >
                        {att.type === "submit" ? "Submit" : "Run"} · {att.status}
                      </StatusBadge>
                      <span className="text-[11px] font-mono text-[#A09E95]">
                        {att.language}
                      </span>
                    </div>
                    {att.executionTimeMs != null && (
                      <span className="text-[11px] font-mono text-[#77766F]">
                        {att.executionTimeMs}ms
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-[#77766F]">
                    <span>{new Date(att.createdAt).toLocaleString()}</span>
                    {onLoadAttemptCode && (
                      <button
                        type="button"
                        onClick={() => onLoadAttemptCode(att.code, att.language)}
                        className="inline-flex items-center gap-1 text-[#9A87E8] hover:underline cursor-pointer"
                      >
                        <RotateCcwIcon className="w-3 h-3" />
                        Restore code
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === "notes" && (
          <div className="space-y-3 h-full flex flex-col">
            <p className="text-xs text-[#77766F]">
              Personal notes for <strong className="text-[#EAE9E3]">{problem.title}</strong> are
              saved privately to your account.
            </p>
            <textarea
              rows={10}
              value={displayedNote}
              onChange={(e) => setDraftNote(e.target.value)}
              placeholder="Write down key insights, edge cases, complexity notes, or mistakes to avoid..."
              className="w-full flex-1 p-3 rounded-xl bg-[#1B1B18] border border-[#302F29] text-xs text-[#EAE9E3] placeholder-[#77766F] leading-relaxed focus:outline-none focus:border-[#9A87E8]"
            />
            <div className="flex justify-end">
              <Button
                type="button"
                variant="primary"
                size="sm"
                disabled={isSavingNote}
                onClick={() => onSaveNote?.(displayedNote)}
              >
                {isSavingNote ? "Saving..." : "Save Note"}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
