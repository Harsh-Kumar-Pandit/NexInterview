import { useState } from "react";
import { Link } from "react-router";
import {
  ActivityIcon,
  CheckCircle2Icon,
  ChevronDownIcon,
  ChevronRightIcon,
  Code2Icon,
  CpuIcon,
  HistoryIcon,
  StarIcon,
  UserCheckIcon,
} from "lucide-react";
import AppNavbar from "../components/Navbar/AppNavbar";
import Footer from "../components/Footer/Footer";
import { Card, CardHeader } from "../components/ui/Card";
import { DifficultyBadge, StatusBadge } from "../components/ui/Badge";
import { EmptyState, ErrorState, SkeletonBox } from "../components/ui/StateViews";
import { PROBLEMS } from "../data/problems";
import { useProblems, useProgressSummary } from "../hooks/usePractice";

function formatDateTime(dateStr) {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function ProgressPage() {
  const { data: problemsData } = useProblems();
  const { data: progress, isLoading, isError, refetch } = useProgressSummary(true);
  const [expandedReviewId, setExpandedReviewId] = useState(null);

  const totalProblems = problemsData?.problems?.length || Object.keys(PROBLEMS).length;
  const diff = progress?.difficultyBreakdown || { easy: 0, medium: 0, hard: 0 };
  const reviews = progress?.recentReviews || [];
  const evaluations = progress?.recentEvaluations || [];
  const savedAnswers = progress?.savedAnswers || [];
  const completedSessions = progress?.completedSessions || [];
  const recentActivity = progress?.recentActivity || [];

  return (
    <div className="min-h-screen bg-[#11110F] text-[#EAE9E3] flex flex-col">
      <AppNavbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
        <div>
          <p className="text-xs font-mono uppercase tracking-wider text-[#C49A65]">
            Performance Analytics
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-[#EAE9E3] mt-1">
            Progress & History
          </h1>
          <p className="text-sm text-[#A09E95] mt-1">
            Verified submission metrics, topic coverage, interview evaluations, and saved Gemini
            feedback.
          </p>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              {[...Array(4)].map((_, i) => (
                <SkeletonBox key={i} className="h-24" />
              ))}
            </div>
            <SkeletonBox className="h-64" />
          </div>
        ) : isError ? (
          <ErrorState title="Could not load progress history" onRetry={refetch} />
        ) : (
          <>
            {/* Summary Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="p-5">
                <p className="text-xs text-[#77766F]">Problems Solved</p>
                <p className="text-2xl font-mono font-semibold text-[#49B58A] mt-1">
                  {progress?.totalSolved ?? 0} / {totalProblems}
                </p>
              </Card>
              <Card className="p-5">
                <p className="text-xs text-[#77766F]">Problems Attempted</p>
                <p className="text-2xl font-mono font-semibold text-[#9A87E8] mt-1">
                  {progress?.totalAttempted ?? 0}
                </p>
              </Card>
              <Card className="p-5">
                <p className="text-xs text-[#77766F]">HR & Tech Practiced</p>
                <p className="text-2xl font-mono font-semibold text-[#EAE9E3] mt-1">
                  {progress?.hrPracticedCount ?? 0} · {progress?.techUnderstoodCount ?? 0}
                </p>
                <p className="text-[11px] text-[#77766F] mt-1">
                  {progress?.savedAnswersCount ?? 0} saved answers
                </p>
              </Card>
              <Card className="p-5">
                <p className="text-xs text-[#77766F]">Completed Interviews</p>
                <p className="text-2xl font-mono font-semibold text-[#C49A65] mt-1">
                  {progress?.completedSessionsCount ?? 0}
                </p>
              </Card>
            </div>

            {/* Difficulty Distribution + Topic Progress */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <Card className="lg:col-span-5">
                <CardHeader
                  title="Difficulty Distribution"
                  subtitle="Solved problems by difficulty"
                />
                <div className="p-5 space-y-4">
                  {[
                    { label: "Easy", count: diff.easy, color: "bg-[#49B58A]" },
                    { label: "Medium", count: diff.medium, color: "bg-[#D5A64D]" },
                    { label: "Hard", count: diff.hard, color: "bg-[#D66B6B]" },
                  ].map((row) => (
                    <div key={row.label} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#EAE9E3] font-medium">{row.label}</span>
                        <span className="font-mono text-[#A09E95]">{row.count} solved</span>
                      </div>
                      <div className="h-2 rounded-full bg-[#151512] border border-[#262520] overflow-hidden">
                        <div
                          className={`h-full rounded-full ${row.color}`}
                          style={{
                            width: `${
                              totalProblems > 0
                                ? Math.round((row.count / totalProblems) * 100)
                                : 0
                            }%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="lg:col-span-7">
                <CardHeader
                  title="Topic-Wise Progress"
                  subtitle="Coverage across problem categories"
                />
                <div className="p-5">
                  {!progress?.topicProgress?.length ? (
                    <EmptyState
                      icon={<Code2Icon className="w-5 h-5" />}
                      title="No topic activity yet"
                      description="Submit or run problems in Practice to build real topic-wise progress."
                    />
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {progress.topicProgress.map((tp) => (
                        <div
                          key={tp.topic}
                          className="p-3.5 rounded-lg bg-[#151512] border border-[#302F29]"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-[#EAE9E3]">{tp.topic}</span>
                            <span className="font-mono text-[#9A87E8]">
                              {tp.solved}/{tp.attempted} ({tp.passRate}%)
                            </span>
                          </div>
                          <p className="text-[11px] text-[#77766F] mt-1">
                            {tp.solved} solved · {tp.attempted} attempted
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </Card>
            </div>

            {/* Completed Interview Evaluation Reports */}
            <Card>
              <CardHeader
                title="Interview Evaluation Reports"
                subtitle="Automated code evaluation paired with human interviewer ratings"
                action={<UserCheckIcon className="w-4 h-4 text-[#C49A65]" />}
              />
              <div className="p-5">
                {evaluations.length === 0 ? (
                  <EmptyState
                    icon={<UserCheckIcon className="w-5 h-5" />}
                    title="No interview evaluations saved yet"
                    description="Complete a collaborative session and generate an automated or interviewer evaluation inside the room."
                  />
                ) : (
                  <div className="space-y-3">
                    {evaluations.map((ev) => (
                      <Link
                        key={ev._id}
                        to={`/session/${ev.sessionId}`}
                        className="block p-4 rounded-xl bg-[#151512] border border-[#302F29] hover:border-[#424038] transition-colors"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-[#EAE9E3]">
                              {ev.problem}
                            </span>
                            <StatusBadge variant="neutral">
                              {(ev.interviewType || "dsa").toUpperCase()}
                            </StatusBadge>
                            <DifficultyBadge difficulty={ev.difficulty} />
                          </div>

                          <div className="flex items-center gap-2">
                            {ev.automatedEvaluation?.score != null && (
                              <StatusBadge variant="accent">
                                Automated: {ev.automatedEvaluation.score}/10
                              </StatusBadge>
                            )}
                            {ev.humanEvaluation?.overallRating != null && (
                              <StatusBadge variant="gold">
                                <StarIcon className="w-3 h-3 fill-current" />
                                Human: {ev.humanEvaluation.overallRating}/5
                              </StatusBadge>
                            )}
                          </div>
                        </div>

                        <p className="text-xs text-[#A09E95] mt-2 line-clamp-2">
                          {ev.humanEvaluation?.interviewerFeedback ||
                            ev.automatedEvaluation?.correctness ||
                            ev.automatedEvaluation?.answerStructure ||
                            ev.automatedEvaluation?.conceptualUnderstanding ||
                            ev.automatedEvaluation?.strengths ||
                            "Open session to view full report."}
                        </p>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </Card>

            {/* Saved HR & Technical Answers */}
            <Card>
              <CardHeader
                title="Saved HR & Technical Answers"
                subtitle="Personal STAR drafts, behavioral notes, and fundamentals notes"
              />
              <div className="p-5">
                {savedAnswers.length === 0 ? (
                  <p className="text-xs text-[#77766F] py-3 text-center">
                    No saved HR or Technical answers yet. Visit Practice to draft and save responses.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {savedAnswers.map((ans) => (
                      <Link
                        key={ans._id}
                        to="/problems"
                        className="p-3.5 rounded-xl bg-[#151512] border border-[#302F29] hover:border-[#424038] transition-colors space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#EAE9E3] truncate">
                            {ans.questionTitle || ans.questionId}
                          </span>
                          <StatusBadge
                            variant={ans.categoryType === "hr" ? "gold" : "accent"}
                          >
                            {ans.categoryType === "hr" ? "HR" : ans.subject || "Tech"}
                          </StatusBadge>
                        </div>
                        <p className="text-xs text-[#A09E95] line-clamp-3">
                          {ans.answerText}
                        </p>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </Card>

            {/* Saved AI Feedback Reports */}
            <Card>
              <CardHeader
                title="Previous AI Feedback Reports"
                subtitle="Detailed Gemini reviews generated from your solo practice code"
                action={<CpuIcon className="w-4 h-4 text-[#9A87E8]" />}
              />
              <div className="p-5">
                {reviews.length === 0 ? (
                  <EmptyState
                    icon={<CpuIcon className="w-5 h-5" />}
                    title="No AI feedback reports yet"
                    description="Open any coding problem and click AI Analyze to generate and save a structured report."
                  />
                ) : (
                  <div className="space-y-3">
                    {reviews.map((rev) => {
                      const isOpen = expandedReviewId === rev._id;
                      return (
                        <div
                          key={rev._id}
                          className="rounded-xl bg-[#151512] border border-[#302F29] overflow-hidden"
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedReviewId(isOpen ? null : rev._id)
                            }
                            className="w-full px-4 py-3 flex items-center justify-between gap-4 hover:bg-[#22221E] transition-colors cursor-pointer text-left"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              {isOpen ? (
                                <ChevronDownIcon className="w-4 h-4 text-[#77766F] shrink-0" />
                              ) : (
                                <ChevronRightIcon className="w-4 h-4 text-[#77766F] shrink-0" />
                              )}
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="text-sm font-medium text-[#EAE9E3] truncate">
                                    {rev.problemTitle}
                                  </span>
                                  <span className="text-[11px] font-mono text-[#77766F]">
                                    {rev.language}
                                  </span>
                                </div>
                                <div className="text-[11px] text-[#77766F]">
                                  {formatDateTime(rev.createdAt)}
                                </div>
                              </div>
                            </div>

                            <StatusBadge
                              variant={
                                rev.score >= 7
                                  ? "success"
                                  : rev.score >= 4
                                    ? "warning"
                                    : "error"
                              }
                            >
                              {rev.score}/10
                            </StatusBadge>
                          </button>

                          {isOpen && (
                            <div className="px-4 pb-4 pt-3 border-t border-[#262520] grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                              <div className="p-3 rounded-lg bg-[#1B1B18] border border-[#302F29]">
                                <div className="text-[10px] uppercase tracking-wider text-[#77766F]">
                                  Technical Correctness
                                </div>
                                <p className="text-[#A09E95] mt-1 leading-relaxed">
                                  {rev.correctness || "—"}
                                </p>
                              </div>

                              <div className="p-3 rounded-lg bg-[#1B1B18] border border-[#302F29]">
                                <div className="text-[10px] uppercase tracking-wider text-[#77766F]">
                                  Code Quality
                                </div>
                                <p className="text-[#A09E95] mt-1 leading-relaxed">
                                  {rev.codeQuality || "Not recorded for this report."}
                                </p>
                              </div>

                              <div className="p-3 rounded-lg bg-[#1B1B18] border border-[#302F29]">
                                <div className="text-[10px] uppercase tracking-wider text-[#77766F]">
                                  Complexity Analysis
                                </div>
                                <p className="text-[#EAE9E3] font-mono mt-1">
                                  Time: {rev.timeComplexity || "—"}
                                </p>
                                <p className="text-[#EAE9E3] font-mono mt-0.5">
                                  Space: {rev.spaceComplexity || "—"}
                                </p>
                              </div>

                              <div className="p-3 rounded-lg bg-[#1B1B18] border border-[#302F29]">
                                <div className="text-[10px] uppercase tracking-wider text-[#77766F]">
                                  Problem-Solving Approach
                                </div>
                                <p className="text-[#A09E95] mt-1 leading-relaxed">
                                  {rev.betterApproach || "—"}
                                </p>
                              </div>

                              <div className="md:col-span-2 p-3 rounded-lg bg-[#1B1B18] border border-[#302F29]">
                                <div className="text-[10px] uppercase tracking-wider text-[#77766F]">
                                  Improvement Suggestions & Edge Cases
                                </div>
                                <p className="text-[#A09E95] mt-1 whitespace-pre-line leading-relaxed">
                                  {[rev.suggestions, rev.edgeCases, rev.bugs]
                                    .filter(Boolean)
                                    .join("\n")}
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </Card>

            {/* Recent Practice Activity & Interview History */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader
                  title="Recent Practice Activity"
                  subtitle="Latest runs and submissions"
                  action={<ActivityIcon className="w-4 h-4 text-[#9A87E8]" />}
                />
                <div className="p-5">
                  {recentActivity.length === 0 ? (
                    <p className="text-xs text-[#77766F] text-center py-4">
                      No recent activity yet.
                    </p>
                  ) : (
                    <div className="divide-y divide-[#262520]">
                      {recentActivity.map((act) => (
                        <div
                          key={`${act.kind}-${act.id}`}
                          className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-medium text-[#EAE9E3] truncate">
                              {act.problemId ? (
                                <Link
                                  to={`/problems/${act.problemId}`}
                                  className="hover:text-[#9A87E8]"
                                >
                                  {act.title}
                                </Link>
                              ) : (
                                act.title
                              )}
                            </div>
                            <div className="text-[11px] text-[#77766F]">
                              {act.kind}
                              {act.language ? ` · ${act.language}` : ""} ·{" "}
                              {formatDateTime(act.createdAt)}
                            </div>
                          </div>
                          <StatusBadge
                            variant={
                              act.status === "passed" || act.status === "completed"
                                ? "success"
                                : act.status === "error"
                                  ? "error"
                                  : "warning"
                            }
                          >
                            {act.status}
                          </StatusBadge>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </Card>

              <Card>
                <CardHeader
                  title="Interview History"
                  subtitle="Completed 1-on-1 mock sessions"
                  action={<HistoryIcon className="w-4 h-4 text-[#C49A65]" />}
                />
                <div className="p-5">
                  {completedSessions.length === 0 ? (
                    <p className="text-xs text-[#77766F] text-center py-4">
                      No completed interviews yet.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {completedSessions.map((s) => (
                        <Link
                          key={s._id}
                          to={`/session/${s._id}`}
                          className="block p-3 rounded-lg bg-[#151512] border border-[#302F29] hover:border-[#424038]"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <CheckCircle2Icon className="w-3.5 h-3.5 text-[#49B58A] shrink-0" />
                                <span className="text-xs font-medium text-[#EAE9E3] truncate">
                                  {s.problem}
                                </span>
                              </div>
                              <div className="text-[11px] text-[#77766F] mt-1">
                                Host: {s.host?.name || "Host"}
                                {s.participant?.name
                                  ? ` · Partner: ${s.participant.name}`
                                  : ""}{" "}
                                · {formatDateTime(s.createdAt)}
                              </div>
                            </div>
                            <DifficultyBadge difficulty={s.difficulty} />
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </Card>
            </div>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
