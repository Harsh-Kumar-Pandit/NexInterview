import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router";
import { useUser } from "@clerk/react";
import {
  ActivityIcon,
  AlertTriangleIcon,
  ArrowRightIcon,
  BookOpenIcon,
  CheckCircle2Icon,
  ClockIcon,
  CpuIcon,
  FlameIcon,
  HistoryIcon,
  MailIcon,
  PlusIcon,
  RadioIcon,
  TrendingUpIcon,
  UserCheckIcon,
  UsersIcon,
} from "lucide-react";
import AppNavbar from "../components/Navbar/AppNavbar";
import Footer from "../components/Footer/Footer";
import CreateSessionModal from "../components/CreateSessionModal/CreateSessionModal";
import BuyTokensModal from "../components/AiInterview/BuyTokensModal";
import FreeTrialIndicator from "../components/AiInterview/FreeTrialIndicator";
import TokenBalance from "../components/AiInterview/TokenBalance";
import { Button } from "../components/ui/Button";
import { Card, CardHeader } from "../components/ui/Card";
import { DifficultyBadge, StatusBadge } from "../components/ui/Badge";
import { EmptyState, ErrorState, SkeletonBox } from "../components/ui/StateViews";
import { PROBLEMS } from "../data/problems";
import { useProblems, useProgressSummary } from "../hooks/usePractice";
import { useAiInterviewHistory } from "../hooks/useAiInterview";
import {
  useActiveSessions,
  useCreateSession,
  useMyInvitations,
} from "../hooks/useSessions";

function formatShortDate(dateStr) {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

function formatSolvingTime(seconds) {
  if (seconds === null || seconds === undefined) return "—";
  if (seconds < 60) return `${seconds}s`;
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}m ${secs}s`;
}

function getHeatColor(count) {
  if (!count || count <= 0) return "bg-[#151512] border-[#262520]";
  if (count === 1) return "bg-[#9A87E8]/25 border-[#9A87E8]/35";
  if (count <= 3) return "bg-[#9A87E8]/55 border-[#9A87E8]/60";
  return "bg-[#9A87E8] border-[#9A87E8]";
}

export default function Dashboard() {
  const { user } = useUser();
  const navigate = useNavigate();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showBuyTokens, setShowBuyTokens] = useState(false);

  const { data: problemsData } = useProblems();
  const {
    data: progress,
    isLoading: loadingProgress,
    isError: progressError,
    refetch: refetchProgress,
  } = useProgressSummary(true);

  const { data: activeSessionsData, isLoading: loadingActive } = useActiveSessions();
  const { data: invitationsData } = useMyInvitations();
  const { data: aiHistoryData, isLoading: loadingAiHistory } = useAiInterviewHistory(true);
  const createSessionMutation = useCreateSession();

  const aiWallet = aiHistoryData?.wallet || null;
  const aiStats = aiHistoryData?.stats || {};
  const recentAiReports = (aiHistoryData?.interviews || [])
    .filter((i) => i.status === "completed")
    .slice(0, 4);
  const aiExhausted =
    aiWallet &&
    !aiWallet.unlimited &&
    (aiWallet.freeCreditsRemaining ?? 0) === 0 &&
    (aiWallet.tokenBalance ?? 0) < (aiWallet.tokenCost ?? 1);

  const allProblems = useMemo(() => {
    const list = problemsData?.problems;
    return Array.isArray(list) && list.length > 0 ? list : Object.values(PROBLEMS);
  }, [problemsData]);
  const activeSessions = activeSessionsData?.sessions || [];
  const pendingInvitations = (invitationsData?.invitations || []).filter(
    (inv) => inv.status === "pending"
  );
  const completedSessions = progress?.completedSessions || [];
  const savedAnswers = progress?.savedAnswers || [];
  const recentEvaluations = progress?.recentEvaluations || [];
  const weekly = progress?.weeklyPerformance || {
    submissions: 0,
    passedSubmissions: 0,
    completedSessions: 0,
    previousWeekSubmissions: 0,
  };
  const weakTopics = progress?.weakTopics || [];

  const continueProblem = useMemo(() => {
    if (progress?.latestDraft?.problemId) {
      const draftProb =
        allProblems.find((p) => p.id === progress.latestDraft.problemId) ||
        PROBLEMS[progress.latestDraft.problemId];
      if (draftProb) {
        return {
          problem: draftProb,
          reason: "Resume your latest saved draft",
        };
      }
    }
    const solvedSet = new Set(progress?.solvedProblemIds || []);
    const nextUnsolved = allProblems.find((p) => !solvedSet.has(p.id));
    if (nextUnsolved) {
      return {
        problem: nextUnsolved,
        reason: "Recommended next problem",
      };
    }
    return {
      problem: allProblems[0],
      reason: "Revisit a coding problem",
    };
  }, [progress, allProblems]);

  const handleCreateRoom = (payload) => {
    return createSessionMutation.mutateAsync(payload);
  };

  const statItems = [
    {
      label: "DSA Solved",
      value: `${progress?.totalSolved ?? 0} / ${allProblems.length}`,
      subtext: `${progress?.totalAttempted ?? 0} attempted`,
      icon: CheckCircle2Icon,
      accent: "text-[#49B58A]",
    },
    {
      label: "HR & Tech Practiced",
      value: `${progress?.hrPracticedCount ?? 0} · ${progress?.techUnderstoodCount ?? 0}`,
      subtext: `${progress?.savedAnswersCount ?? 0} saved answers`,
      icon: BookOpenIcon,
      accent: "text-[#9A87E8]",
    },
    {
      label: "Avg. Solving Time",
      value: formatSolvingTime(progress?.avgSolvingTimeSeconds),
      subtext: `${progress?.totalSubmissions ?? 0} total submissions`,
      icon: ClockIcon,
      accent: "text-[#C49A65]",
    },
    {
      label: "Active / Completed Rooms",
      value: `${activeSessions.length} / ${progress?.completedSessionsCount ?? 0}`,
      subtext: `${recentEvaluations.length} evaluated reports`,
      icon: RadioIcon,
      accent: "text-[#EAE9E3]",
    },
  ];

  const heatmapWeeks = useMemo(() => {
    const heatmap = progress?.activityHeatmap || [];
    const weeks = [];
    for (let i = 0; i < heatmap.length; i += 7) {
      weeks.push(heatmap.slice(i, i + 7));
    }
    return weeks;
  }, [progress]);

  return (
    <div className="min-h-screen bg-[#11110F] text-[#EAE9E3] flex flex-col">
      <AppNavbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
        {/* Welcome + Primary Actions */}
        <div className="bg-[#1B1B18] border border-[#302F29] rounded-xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <p className="text-xs font-mono uppercase tracking-wider text-[#C49A65]">
              Workspace Overview
            </p>
            <h1 className="text-2xl font-semibold tracking-tight text-[#EAE9E3] mt-1">
              Welcome back, {user?.firstName || "Developer"}
            </h1>
            <p className="text-sm text-[#A09E95] mt-1">
              {continueProblem.reason}:{" "}
              <span className="text-[#EAE9E3] font-medium">
                {continueProblem.problem?.title}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link to={`/problems/${continueProblem.problem?.id || "two-sum"}`}>
              <Button variant="primary" size="md">
                Continue Practice
                <ArrowRightIcon className="w-4 h-4" />
              </Button>
            </Link>
            <Link to="/ai-interview">
              <Button variant="gold" size="md">
                <CpuIcon className="w-4 h-4" />
                AI Resume Interview
              </Button>
            </Link>
            <Button
              variant="secondary"
              size="md"
              onClick={() => setShowCreateModal(true)}
            >
              <PlusIcon className="w-4 h-4" />
              Create Session
            </Button>
          </div>
        </div>

        {/* Pending Private Invitations Banner */}
        {pendingInvitations.length > 0 && (
          <div className="bg-[#9A87E8]/10 border border-[#9A87E8]/30 rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-sm text-[#EAE9E3]">
              <MailIcon className="w-4 h-4 text-[#9A87E8] shrink-0" />
              <span>
                You have{" "}
                <strong className="font-mono">{pendingInvitations.length}</strong>{" "}
                pending private mock interview invitation
                {pendingInvitations.length > 1 ? "s" : ""}.
              </span>
            </div>
            <Link to="/sessions">
              <Button variant="primary" size="sm">
                Review Invitations
              </Button>
            </Link>
          </div>
        )}

        {/* Real Statistics */}
        {loadingProgress ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <SkeletonBox key={i} className="h-24" />
            ))}
          </div>
        ) : progressError ? (
          <ErrorState
            title="Could not load dashboard metrics"
            message="Please check your connection and try again."
            onRetry={refetchProgress}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {statItems.map((item) => (
              <Card key={item.label} className="p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs text-[#77766F] font-medium">{item.label}</p>
                  <p className="text-2xl font-semibold text-[#EAE9E3] mt-1 font-mono">
                    {item.value}
                  </p>
                  {item.subtext && (
                    <p className="text-[11px] text-[#77766F] mt-1">{item.subtext}</p>
                  )}
                </div>
                <div
                  className={`w-9 h-9 rounded-lg bg-[#22221E] border border-[#302F29] flex items-center justify-center ${item.accent}`}
                >
                  <item.icon className="w-4 h-4" />
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Activity Heatmap & Weekly Performance */}
        {!loadingProgress && !progressError && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <Card className="lg:col-span-8">
              <CardHeader
                title="Coding Activity Heatmap"
                subtitle="Last 12 weeks of recorded runs, submissions, and interviews"
                action={<FlameIcon className="w-4 h-4 text-[#C49A65]" />}
              />
              <div className="p-5 overflow-x-auto">
                <div className="inline-flex gap-1.5">
                  {heatmapWeeks.map((week, wIdx) => (
                    <div key={wIdx} className="flex flex-col gap-1.5">
                      {week.map((day) => (
                        <div
                          key={day.date}
                          title={`${day.date}: ${day.count} ${day.count === 1 ? "activity" : "activities"}`}
                          className={`w-3.5 h-3.5 rounded-[3px] border ${getHeatColor(day.count)}`}
                        />
                      ))}
                    </div>
                  ))}
                </div>
                <div className="mt-3 flex items-center justify-between text-[11px] text-[#77766F]">
                  <span>84-day activity log from MongoDB records</span>
                  <div className="flex items-center gap-1.5">
                    <span>Less</span>
                    <span className="w-2.5 h-2.5 rounded-[2px] bg-[#151512] border border-[#262520]" />
                    <span className="w-2.5 h-2.5 rounded-[2px] bg-[#9A87E8]/25" />
                    <span className="w-2.5 h-2.5 rounded-[2px] bg-[#9A87E8]/55" />
                    <span className="w-2.5 h-2.5 rounded-[2px] bg-[#9A87E8]" />
                    <span>More</span>
                  </div>
                </div>
              </div>
            </Card>

            <Card className="lg:col-span-4">
              <CardHeader
                title="Weekly Performance"
                subtitle="Last 7 days activity"
                action={<TrendingUpIcon className="w-4 h-4 text-[#49B58A]" />}
              />
              <div className="p-5 space-y-3 text-xs">
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#151512] border border-[#302F29]">
                  <span className="text-[#A09E95]">Submissions (7d)</span>
                  <span className="font-mono font-semibold text-[#EAE9E3]">
                    {weekly.submissions}
                  </span>
                </div>
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#151512] border border-[#302F29]">
                  <span className="text-[#A09E95]">Passed Submissions (7d)</span>
                  <span className="font-mono font-semibold text-[#49B58A]">
                    {weekly.passedSubmissions}
                  </span>
                </div>
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#151512] border border-[#302F29]">
                  <span className="text-[#A09E95]">Mock Interviews (7d)</span>
                  <span className="font-mono font-semibold text-[#C49A65]">
                    {weekly.completedSessions}
                  </span>
                </div>
                <div className="text-[11px] text-[#77766F] pt-1">
                  Prior 7 days submissions: {weekly.previousWeekSubmissions}
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Active Sessions + Recent Submissions/Activity */}
          <div className="lg:col-span-7 space-y-6">
            <Card>
              <CardHeader
                title="Active Interview Sessions"
                subtitle="Join an open two-person room or jump back into your own"
                action={
                  <Link
                    to="/sessions"
                    className="text-xs font-medium text-[#9A87E8] hover:underline"
                  >
                    All sessions →
                  </Link>
                }
              />
              <div className="p-4">
                {loadingActive ? (
                  <div className="space-y-2.5">
                    <SkeletonBox className="h-14" />
                    <SkeletonBox className="h-14" />
                  </div>
                ) : activeSessions.length === 0 ? (
                  <EmptyState
                    icon={<UsersIcon className="w-5 h-5" />}
                    title="No active public rooms"
                    description="Create a public or private interview session to collaborate live."
                    action={
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setShowCreateModal(true)}
                      >
                        Create Session
                      </Button>
                    }
                  />
                ) : (
                  <div className="space-y-2.5">
                    {activeSessions.slice(0, 4).map((s) => {
                      const isMine =
                        s.host?.clerkId === user?.id ||
                        s.participant?.clerkId === user?.id;
                      const isFull = Boolean(s.participant) && !isMine;
                      return (
                        <div
                          key={s._id}
                          className="flex items-center justify-between gap-3 p-3 rounded-lg bg-[#151512] border border-[#302F29]"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium text-[#EAE9E3] truncate">
                                {s.problem}
                              </span>
                              <DifficultyBadge difficulty={s.difficulty} />
                            </div>
                            <div className="text-xs text-[#77766F] mt-1">
                              Host: {s.host?.name || "Host"} · {s.participant ? "2/2" : "1/2"} ·{" "}
                              {s.status === "waiting" ? "Waiting room" : "Active"}
                            </div>
                          </div>
                          {isFull ? (
                            <StatusBadge variant="neutral">Full</StatusBadge>
                          ) : (
                            <Link
                              to={
                                s.inviteCode
                                  ? `/session/${s._id}?invite=${encodeURIComponent(s.inviteCode)}`
                                  : `/session/${s._id}`
                              }
                            >
                              <Button variant="secondary" size="sm">
                                {isMine ? "Rejoin" : "Join"}
                              </Button>
                            </Link>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </Card>

            <Card>
              <CardHeader
                title="Recent Submissions & Activity"
                subtitle="Latest code runs, submissions, and completed interviews"
                action={
                  <Link
                    to="/progress"
                    className="text-xs font-medium text-[#9A87E8] hover:underline"
                  >
                    Full history →
                  </Link>
                }
              />
              <div className="p-4">
                {loadingProgress ? (
                  <div className="space-y-2.5">
                    <SkeletonBox className="h-12" />
                    <SkeletonBox className="h-12" />
                  </div>
                ) : !progress?.recentActivity?.length ? (
                  <EmptyState
                    icon={<ActivityIcon className="w-5 h-5" />}
                    title="No recorded activity yet"
                    description="Run or submit a solution in Practice to see your real activity here."
                  />
                ) : (
                  <div className="divide-y divide-[#262520]">
                    {progress.recentActivity.slice(0, 6).map((item) => (
                      <div
                        key={`${item.kind}-${item.id}`}
                        className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-sm text-[#EAE9E3] truncate">
                            {item.problemId ? (
                              <Link
                                to={`/problems/${item.problemId}`}
                                className="hover:text-[#9A87E8] transition-colors"
                              >
                                {item.title}
                              </Link>
                            ) : (
                              item.title
                            )}
                          </div>
                          <div className="text-xs text-[#77766F] mt-0.5 capitalize">
                            {item.kind}
                            {item.language ? ` · ${item.language}` : ""} ·{" "}
                            {formatShortDate(item.createdAt)}
                          </div>
                        </div>
                        <StatusBadge
                          variant={
                            item.status === "passed" || item.status === "completed"
                              ? "success"
                              : item.status === "error"
                                ? "error"
                                : "warning"
                          }
                        >
                          {item.status}
                        </StatusBadge>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Card>
          </div>

          {/* Right Column: Topic Progress, Weak Topics, Recent AI Feedback, Completed Sessions */}
          <div className="lg:col-span-5 space-y-6">
            <Card>
              <CardHeader
                title="Topic-Wise Progress"
                subtitle="Based on your verified problem submissions"
              />
              <div className="p-4">
                {loadingProgress ? (
                  <SkeletonBox className="h-32" />
                ) : !progress?.topicProgress?.length ? (
                  <p className="text-xs text-[#77766F] py-4 text-center">
                    Attempt or submit a problem to track topic progress.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {progress.topicProgress.map((tp) => (
                      <div key={tp.topic} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[#EAE9E3] font-medium">{tp.topic}</span>
                          <span className="text-[#77766F] font-mono">
                            {tp.solved} solved / {tp.attempted} attempted ({tp.passRate}%)
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-[#151512] overflow-hidden border border-[#262520]">
                          <div
                            className="h-full bg-[#9A87E8] rounded-full transition-all"
                            style={{
                              width: `${
                                tp.attempted > 0
                                  ? Math.round((tp.solved / tp.attempted) * 100)
                                  : 0
                              }%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Card>

            <Card>
              <CardHeader
                title="Weak Topic Identification"
                subtitle="Attempted topics with lower pass rates or unsolved items"
                action={<AlertTriangleIcon className="w-4 h-4 text-[#D5A64D]" />}
              />
              <div className="p-4">
                {loadingProgress ? (
                  <SkeletonBox className="h-20" />
                ) : weakTopics.length === 0 ? (
                  <p className="text-xs text-[#77766F] py-3 text-center">
                    No weak topics flagged from your recorded attempts yet.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {weakTopics.map((wt) => (
                      <Link
                        key={wt.topic}
                        to="/problems"
                        className="flex items-center justify-between p-2.5 rounded-lg bg-[#151512] border border-[#302F29] hover:border-[#D5A64D]/50 text-xs"
                      >
                        <span className="font-medium text-[#EAE9E3]">{wt.topic}</span>
                        <span className="font-mono text-[#D5A64D]">
                          {wt.passRate}% pass · {wt.solved}/{wt.attempted} solved
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </Card>

            <Card>
              <CardHeader
                title="Recent AI Feedback"
                subtitle="Saved code reviews from Gemini"
              />
              <div className="p-4">
                {loadingProgress ? (
                  <SkeletonBox className="h-28" />
                ) : !progress?.recentReviews?.length ? (
                  <div className="text-center py-4 space-y-2">
                    <CpuIcon className="w-5 h-5 text-[#77766F] mx-auto" />
                    <p className="text-xs text-[#77766F]">
                      Request an AI Analyze report inside any coding problem to see feedback here.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {progress.recentReviews.slice(0, 4).map((rev) => (
                      <Link
                        key={rev._id}
                        to={`/problems/${rev.problemId}`}
                        className="block p-3 rounded-lg bg-[#151512] border border-[#302F29] hover:border-[#424038] transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-medium text-[#EAE9E3] truncate">
                            {rev.problemTitle}
                          </span>
                          <span className="text-xs font-mono font-semibold text-[#9A87E8]">
                            {rev.score}/10
                          </span>
                        </div>
                        <p className="text-xs text-[#A09E95] mt-1 line-clamp-2">
                          {rev.correctness}
                        </p>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </Card>

            <Card>
              <CardHeader
                title="Saved HR & Technical Answers"
                subtitle="Your persisted written answers and notes"
                action={
                  <Link
                    to="/problems"
                    className="text-xs font-medium text-[#9A87E8] hover:underline"
                  >
                    Open Practice →
                  </Link>
                }
              />
              <div className="p-4">
                {loadingProgress ? (
                  <SkeletonBox className="h-24" />
                ) : savedAnswers.length === 0 ? (
                  <p className="text-xs text-[#77766F] py-3 text-center">
                    Save personal STAR answers or technical notes inside Practice to revisit them here.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {savedAnswers.slice(0, 4).map((ans) => (
                      <Link
                        key={ans._id}
                        to="/problems"
                        className="block p-3 rounded-lg bg-[#151512] border border-[#302F29] hover:border-[#424038]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-medium text-[#EAE9E3] truncate">
                            {ans.questionTitle || ans.questionId}
                          </span>
                          <StatusBadge
                            variant={ans.categoryType === "hr" ? "gold" : "accent"}
                          >
                            {ans.categoryType === "hr" ? "HR" : ans.subject || "Tech"}
                          </StatusBadge>
                        </div>
                        <p className="text-xs text-[#A09E95] mt-1 line-clamp-2">
                          {ans.answerText}
                        </p>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </Card>

            <Card>
              <CardHeader
                title="Interview Evaluation Reports"
                subtitle="Automated & human interviewer evaluations"
                action={<UserCheckIcon className="w-4 h-4 text-[#C49A65]" />}
              />
              <div className="p-4">
                {loadingProgress ? (
                  <SkeletonBox className="h-20" />
                ) : recentEvaluations.length === 0 ? (
                  <p className="text-xs text-[#77766F] py-3 text-center">
                    No saved interview evaluation reports yet.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {recentEvaluations.slice(0, 4).map((ev) => (
                      <Link
                        key={ev._id}
                        to={`/session/${ev.sessionId}`}
                        className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-[#151512] border border-[#302F29] hover:border-[#424038]"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-[#EAE9E3] truncate">
                            {ev.problem}
                          </div>
                          <div className="text-[11px] text-[#77766F] uppercase">
                            {ev.interviewType || "dsa"} · {formatShortDate(ev.createdAt)}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {ev.automatedEvaluation?.score != null && (
                            <span className="text-[11px] font-mono text-[#9A87E8]">
                              AI {ev.automatedEvaluation.score}/10
                            </span>
                          )}
                          {ev.humanEvaluation?.overallRating != null && (
                            <span className="text-[11px] font-mono text-[#C49A65]">
                              ★ {ev.humanEvaluation.overallRating}/5
                            </span>
                          )}
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </Card>

            <Card>
              <CardHeader
                title="Completed Interviews"
                subtitle="Your recent finished mock sessions"
                action={<HistoryIcon className="w-4 h-4 text-[#C49A65]" />}
              />
              <div className="p-4">
                {loadingProgress ? (
                  <SkeletonBox className="h-20" />
                ) : completedSessions.length === 0 ? (
                  <p className="text-xs text-[#77766F] py-3 text-center">
                    No completed sessions yet.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {completedSessions.slice(0, 4).map((s) => (
                      <Link
                        key={s._id}
                        to={`/session/${s._id}`}
                        className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-[#151512] border border-[#302F29] hover:border-[#424038]"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-[#EAE9E3] truncate">
                            {s.problem}
                          </div>
                          <div className="text-[11px] text-[#77766F]">
                            {formatShortDate(s.createdAt)}
                          </div>
                        </div>
                        <DifficultyBadge difficulty={s.difficulty} />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      </main>

      {/* AI Resume Interview Dashboard Section */}
      <section className="max-w-7xl w-full mx-auto px-4 sm:px-6 pb-10">
        <Card>
          <CardHeader
            title="AI Resume Mock Interviews & Token Credits"
            subtitle="Personalized interviews grounded in your PDF resume"
            action={
              <div className="flex flex-wrap items-center gap-2">
                <FreeTrialIndicator wallet={aiWallet} />
                <TokenBalance wallet={aiWallet} onBuyTokens={() => setShowBuyTokens(true)} />
                <Link to="/ai-interview/history">
                  <Button variant="secondary" size="sm">
                    History
                  </Button>
                </Link>
                <Link to="/ai-interview">
                  <Button variant="primary" size="sm">
                    Start AI Interview
                  </Button>
                </Link>
              </div>
            }
          />

          <div className="p-5 space-y-5">
            {loadingAiHistory ? (
              <SkeletonBox className="h-32" />
            ) : (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
                  <div className="p-3 rounded-lg bg-[#151512] border border-[#302F29]">
                    <p className="text-[#77766F]">Free Left</p>
                    <p className="text-lg font-mono font-semibold text-[#9A87E8] mt-0.5">
                      {aiWallet?.freeCreditsRemaining ?? 0} / {aiWallet?.freeCreditsTotal ?? 2}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg bg-[#151512] border border-[#302F29]">
                    <p className="text-[#77766F]">Token Balance</p>
                    <p className="text-lg font-mono font-semibold text-[#C49A65] mt-0.5">
                      {aiWallet?.tokenBalance ?? 0}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg bg-[#151512] border border-[#302F29]">
                    <p className="text-[#77766F]">AI Completed</p>
                    <p className="text-lg font-mono font-semibold text-[#EAE9E3] mt-0.5">
                      {aiStats.totalCompleted ?? 0}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg bg-[#151512] border border-[#302F29]">
                    <p className="text-[#77766F]">Avg. AI Score</p>
                    <p className="text-lg font-mono font-semibold text-[#49B58A] mt-0.5">
                      {aiStats.avgScore != null ? `${aiStats.avgScore}/100` : "—"}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg bg-[#151512] border border-[#302F29]">
                    <p className="text-[#77766F]">HR / Technical</p>
                    <p className="text-lg font-mono font-semibold text-[#EAE9E3] mt-0.5">
                      {aiStats.hrCompleted ?? 0} · {aiStats.technicalCompleted ?? 0}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg bg-[#151512] border border-[#302F29]">
                    <p className="text-[#77766F]">Resume-Based</p>
                    <p className="text-lg font-mono font-semibold text-[#EAE9E3] mt-0.5">
                      {aiStats.resumeBasedCompleted ?? 0}
                    </p>
                  </div>
                </div>

                {aiExhausted && (
                  <div className="p-4 rounded-xl bg-[#C49A65]/10 border border-[#C49A65]/30 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div>
                      <p className="font-semibold text-[#EAE9E3]">
                        Your free AI interviews are completed.
                      </p>
                      <p className="text-[#A09E95] mt-0.5">
                        Get more tokens to continue practising with personalized AI interviews.
                      </p>
                    </div>
                    <Button variant="gold" size="sm" onClick={() => setShowBuyTokens(true)}>
                      Buy Tokens
                    </Button>
                  </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs">
                  <div className="lg:col-span-6 space-y-2">
                    <p className="font-semibold text-[#EAE9E3]">Recent AI Interview Reports</p>
                    {recentAiReports.length === 0 ? (
                      <p className="text-[#77766F] py-2">
                        Upload your resume and complete an AI Resume Interview to see reports here.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {recentAiReports.map((item) => (
                          <Link
                            key={item._id}
                            to={`/ai-interview?interviewId=${item._id}`}
                            className="flex items-center justify-between gap-3 p-2.5 rounded-lg bg-[#151512] border border-[#302F29] hover:border-[#424038]"
                          >
                            <div className="min-w-0">
                              <span className="font-medium text-[#EAE9E3] uppercase">
                                {item.interviewType}
                              </span>
                              <span className="text-[#77766F] ml-2 capitalize">
                                {item.difficulty} · {formatShortDate(item.createdAt)}
                              </span>
                            </div>
                            <span className="font-mono font-semibold text-[#49B58A]">
                              {item.report?.overallScore ?? "—"}/100
                            </span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="lg:col-span-3 space-y-2">
                    <p className="font-semibold text-[#EAE9E3]">AI-Identified Weak Topics</p>
                    {!aiStats.weakTopics?.length ? (
                      <p className="text-[#77766F] py-2">No knowledge gaps flagged yet.</p>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {aiStats.weakTopics.map((t, i) => (
                          <span
                            key={i}
                            className="px-2.5 py-1 rounded bg-[#151512] border border-[#D5A64D]/35 text-[#D5A64D]"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="lg:col-span-3 space-y-2">
                    <p className="font-semibold text-[#EAE9E3]">Recommended Next Practice</p>
                    {!aiStats.recommendedAreas?.length ? (
                      <p className="text-[#77766F] py-2">Complete an interview for tailored topics.</p>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {aiStats.recommendedAreas.map((t, i) => (
                          <span
                            key={i}
                            className="px-2.5 py-1 rounded bg-[#151512] border border-[#9A87E8]/35 text-[#9A87E8]"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </Card>
      </section>

      <Footer />

      <BuyTokensModal
        isOpen={showBuyTokens}
        onClose={() => setShowBuyTokens(false)}
        wallet={aiWallet}
      />

      <CreateSessionModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreateRoom={handleCreateRoom}
        isCreating={createSessionMutation.isPending}
        onEnterRoom={(sessionId) => navigate(`/session/${sessionId}`)}
      />
    </div>
  );
}
