import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowLeftIcon, BarChart3Icon, PlusIcon } from "lucide-react";
import AppNavbar from "../components/Navbar/AppNavbar";
import Footer from "../components/Footer/Footer";
import { Button } from "../components/ui/Button";
import { Card, CardHeader } from "../components/ui/Card";
import { ErrorState, SkeletonBox } from "../components/ui/StateViews";
import InterviewHistory from "../components/AiInterview/InterviewHistory";
import InterviewReport from "../components/AiInterview/InterviewReport";
import FreeTrialIndicator from "../components/AiInterview/FreeTrialIndicator";
import TokenBalance from "../components/AiInterview/TokenBalance";
import BuyTokensModal from "../components/AiInterview/BuyTokensModal";
import { useAiInterviewHistory } from "../hooks/useAiInterview";

export default function AiInterviewHistoryPage() {
  const navigate = useNavigate();
  const { data, isLoading, isError, refetch } = useAiInterviewHistory(true);
  const [selectedId, setSelectedId] = useState(null);
  const [showBuyModal, setShowBuyModal] = useState(false);

  const interviews = useMemo(() => data?.interviews || [], [data]);
  const wallet = data?.wallet || null;
  const stats = data?.stats || {};

  const selectedInterview = useMemo(() => {
    if (!interviews.length) return null;
    return (
      interviews.find((i) => i._id === selectedId) ||
      interviews.find((i) => i.status === "completed") ||
      interviews[0]
    );
  }, [interviews, selectedId]);

  const completedWithScores = useMemo(
    () =>
      interviews
        .filter((i) => i.status === "completed" && typeof i.report?.overallScore === "number")
        .slice(0, 8)
        .reverse(),
    [interviews]
  );

  const handleRetryConfig = (item) => {
    const params = new URLSearchParams({
      type: item.interviewType,
      difficulty: item.difficulty,
      duration: String(item.durationMinutes),
      style: item.style,
    });
    navigate(`/ai-interview?${params.toString()}`);
  };

  return (
    <div className="min-h-screen bg-[#11110F] text-[#EAE9E3] flex flex-col">
      <AppNavbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <Link
              to="/ai-interview"
              className="inline-flex items-center gap-1.5 text-xs text-[#A09E95] hover:text-[#EAE9E3] mb-2"
            >
              <ArrowLeftIcon className="w-3.5 h-3.5" />
              Back to AI Resume Interview
            </Link>
            <h1 className="text-2xl font-semibold tracking-tight text-[#EAE9E3]">
              AI Interview History & Reports
            </h1>
            <p className="text-sm text-[#A09E95] mt-1">
              Review past answers, compare estimated scores across attempts, and revisit study plans.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <FreeTrialIndicator wallet={wallet} />
            <TokenBalance wallet={wallet} onBuyTokens={() => setShowBuyModal(true)} />
            <Link to="/ai-interview">
              <Button variant="primary" size="sm">
                <PlusIcon className="w-3.5 h-3.5" />
                New Interview
              </Button>
            </Link>
          </div>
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
          <ErrorState title="Could not load AI interview history" onRetry={refetch} />
        ) : (
          <>
            {/* Summary Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="p-4">
                <p className="text-xs text-[#77766F]">Completed AI Interviews</p>
                <p className="text-2xl font-mono font-semibold text-[#EAE9E3] mt-1">
                  {stats.totalCompleted ?? 0}
                </p>
              </Card>
              <Card className="p-4">
                <p className="text-xs text-[#77766F]">Average Score Estimate</p>
                <p className="text-2xl font-mono font-semibold text-[#49B58A] mt-1">
                  {stats.avgScore != null ? `${stats.avgScore}/100` : "—"}
                </p>
              </Card>
              <Card className="p-4">
                <p className="text-xs text-[#77766F]">HR / Technical Completed</p>
                <p className="text-2xl font-mono font-semibold text-[#9A87E8] mt-1">
                  {stats.hrCompleted ?? 0} · {stats.technicalCompleted ?? 0}
                </p>
              </Card>
              <Card className="p-4">
                <p className="text-xs text-[#77766F]">Free Credits / Tokens</p>
                <p className="text-2xl font-mono font-semibold text-[#C49A65] mt-1">
                  {wallet?.freeCreditsRemaining ?? 0} · {wallet?.tokenBalance ?? 0}
                </p>
              </Card>
            </div>

            {/* Score Comparison Chart */}
            {completedWithScores.length > 0 && (
              <Card>
                <CardHeader
                  title="Score Comparison Across Attempts"
                  subtitle="Chronological trend across completed AI resume interviews"
                  action={<BarChart3Icon className="w-4 h-4 text-[#9A87E8]" />}
                />
                <div className="p-5 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
                  {completedWithScores.map((item, idx) => {
                    const sc = item.report.overallScore;
                    return (
                      <button
                        key={item._id}
                        type="button"
                        onClick={() => setSelectedId(item._id)}
                        className="p-3 rounded-lg bg-[#151512] border border-[#302F29] hover:border-[#9A87E8]/50 text-left space-y-2 cursor-pointer"
                      >
                        <div className="flex items-center justify-between text-[10px] font-mono text-[#77766F]">
                          <span>#{idx + 1}</span>
                          <span className="uppercase">{item.interviewType}</span>
                        </div>
                        <div className="h-16 flex items-end">
                          <div
                            className={`w-full rounded-t ${
                              sc >= 75
                                ? "bg-[#49B58A]"
                                : sc >= 50
                                  ? "bg-[#C49A65]"
                                  : "bg-[#D66B6B]"
                            }`}
                            style={{ height: `${Math.max(12, sc)}%` }}
                          />
                        </div>
                        <div className="font-mono text-xs font-semibold text-[#EAE9E3]">
                          {sc}/100
                        </div>
                      </button>
                    );
                  })}
                </div>
              </Card>
            )}

            {/* History List & Selected Report */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 space-y-3">
                <h2 className="text-sm font-semibold text-[#EAE9E3]">All Attempts</h2>
                <InterviewHistory
                  interviews={interviews}
                  selectedId={selectedInterview?._id}
                  onSelect={(item) => {
                    if (item.status === "in_progress") {
                      navigate(`/ai-interview?interviewId=${item._id}`);
                    } else {
                      setSelectedId(item._id);
                    }
                  }}
                  onRetryConfig={handleRetryConfig}
                />
              </div>

              <div className="lg:col-span-7">
                {selectedInterview?.status === "completed" ? (
                  <InterviewReport
                    interview={selectedInterview}
                    onStartNew={() => handleRetryConfig(selectedInterview)}
                  />
                ) : selectedInterview ? (
                  <Card className="p-6 text-center space-y-3">
                    <p className="text-sm font-medium text-[#EAE9E3]">
                      Interview status: {selectedInterview.status.replace("_", " ")}
                    </p>
                    {selectedInterview.status === "in_progress" && (
                      <Link to={`/ai-interview?interviewId=${selectedInterview._id}`}>
                        <Button variant="primary" size="sm">
                          Resume In-Progress Interview
                        </Button>
                      </Link>
                    )}
                  </Card>
                ) : null}
              </div>
            </div>
          </>
        )}
      </main>

      <Footer />

      <BuyTokensModal
        isOpen={showBuyModal}
        onClose={() => setShowBuyModal(false)}
        wallet={wallet}
      />
    </div>
  );
}
