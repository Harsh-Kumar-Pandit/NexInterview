import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { HistoryIcon, PlayIcon, WalletIcon } from "lucide-react";
import toast from "react-hot-toast";
import AppNavbar from "../components/Navbar/AppNavbar";
import Footer from "../components/Footer/Footer";
import { Button } from "../components/ui/Button";
import { SkeletonBox } from "../components/ui/StateViews";
import ResumeUploader from "../components/AiInterview/ResumeUploader";
import ResumeAnalysis from "../components/AiInterview/ResumeAnalysis";
import InterviewSetup from "../components/AiInterview/InterviewSetup";
import AIInterviewer from "../components/AiInterview/AIInterviewer";
import InterviewReport from "../components/AiInterview/InterviewReport";
import TokenWallet from "../components/AiInterview/TokenWallet";
import BuyTokensModal from "../components/AiInterview/BuyTokensModal";
import FreeTrialIndicator from "../components/AiInterview/FreeTrialIndicator";
import TokenBalance from "../components/AiInterview/TokenBalance";
import { aiInterviewApi } from "../api/aiInterview";
import {
  useAbandonAiInterview,
  useAiEligibility,
  useAiWallet,
  useCompleteAiInterview,
  useDeleteResume,
  useMyResume,
  useStartAiInterview,
  useSubmitAiAnswer,
  useUploadResume,
} from "../hooks/useAiInterview";

function makeIdemKey() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `ai_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export default function AiInterviewPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedInterviewId = searchParams.get("interviewId");

  const [config, setConfig] = useState({
    interviewType: searchParams.get("type") || "technical",
    difficulty: searchParams.get("difficulty") || "intermediate",
    durationMinutes: Number(searchParams.get("duration")) || 30,
    style: searchParams.get("style") || "realistic",
  });

  const [activeInterview, setActiveInterview] = useState(null);
  const [loadingInterview, setLoadingInterview] = useState(Boolean(requestedInterviewId));
  const [showWallet, setShowWallet] = useState(false);
  const [showBuyModal, setShowBuyModal] = useState(false);
  const [startIdemKey, setStartIdemKey] = useState(() => makeIdemKey());

  const { data: resumeData, isLoading: loadingResume } = useMyResume(true);
  const { data: walletData } = useAiWallet(true);
  const { data: eligibilityData, refetch: refetchEligibility } = useAiEligibility(true);

  const uploadMutation = useUploadResume();
  const deleteMutation = useDeleteResume();
  const startMutation = useStartAiInterview();
  const submitAnswerMutation = useSubmitAiAnswer();
  const completeMutation = useCompleteAiInterview();
  const abandonMutation = useAbandonAiInterview();

  const resume = resumeData?.resume || null;
  const wallet = walletData?.wallet || eligibilityData?.eligibility || null;
  const eligibility = eligibilityData?.eligibility || wallet;
  const transactions = walletData?.transactions || [];
  const inProgressFound = eligibility?.inProgressInterview || null;

  useEffect(() => {
    if (!requestedInterviewId) return;
    let active = true;
    (async () => {
      try {
        const res = await aiInterviewApi.getInterviewById(requestedInterviewId);
        if (active && res?.interview) {
          setActiveInterview(res.interview);
        }
      } catch (err) {
        if (active) {
          toast.error(err.response?.data?.message || "Could not load interview");
        }
      } finally {
        if (active) setLoadingInterview(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [requestedInterviewId]);

  const handleResumeInterview = async (id) => {
    try {
      setLoadingInterview(true);
      const res = await aiInterviewApi.getInterviewById(id);
      if (res?.interview) {
        setActiveInterview(res.interview);
        setSearchParams({ interviewId: res.interview._id });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not resume interview");
    } finally {
      setLoadingInterview(false);
    }
  };

  const handleStartInterview = async () => {
    try {
      const res = await startMutation.mutateAsync({
        ...config,
        idempotencyKey: startIdemKey,
      });
      if (res?.interview) {
        setActiveInterview(res.interview);
        setSearchParams({ interviewId: res.interview._id });
        setStartIdemKey(makeIdemKey());
        toast.success("AI interview started");
      }
    } catch (err) {
      const code = err.response?.data?.code;
      if (code === "NO_CREDITS_OR_TOKENS") {
        setShowBuyModal(true);
        refetchEligibility();
      }
      toast.error(err.response?.data?.message || "Failed to start AI interview");
    }
  };

  const handleSubmitAnswer = async (payload) => {
    if (!activeInterview?._id) return null;
    try {
      const res = await submitAnswerMutation.mutateAsync({
        id: activeInterview._id,
        payload,
      });
      if (res?.interview) {
        setActiveInterview(res.interview);
      }
      return res;
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to evaluate answer");
      return null;
    }
  };

  const handleCompleteInterview = async () => {
    if (!activeInterview?._id) return;
    try {
      const res = await completeMutation.mutateAsync(activeInterview._id);
      if (res?.interview) {
        setActiveInterview(res.interview);
        toast.success("Final interview report generated");
      }
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          "Failed to finalize report. Any used credit was safely restored."
      );
      setActiveInterview(null);
      setSearchParams({});
      refetchEligibility();
    }
  };

  const handleAbandonInterview = async () => {
    if (!activeInterview?._id) return;
    try {
      await abandonMutation.mutateAsync(activeInterview._id);
      setActiveInterview(null);
      setSearchParams({});
      setStartIdemKey(makeIdemKey());
      toast.success("Interview exited (uncompleted free trials remain unused)");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not exit interview");
    }
  };

  const handleResetToSetup = () => {
    setActiveInterview(null);
    setSearchParams({});
    setStartIdemKey(makeIdemKey());
  };

  return (
    <div className="min-h-screen bg-[#11110F] text-[#EAE9E3] flex flex-col">
      <AppNavbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-mono uppercase tracking-wider text-[#C49A65]">
              Personalized Mock Practice
            </p>
            <h1 className="text-2xl font-semibold tracking-tight text-[#EAE9E3] mt-1">
              AI Resume Interview
            </h1>
            <p className="text-sm text-[#A09E95] mt-1">
              Upload your PDF resume, practice via text or microphone, and receive structured feedback.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <FreeTrialIndicator wallet={wallet} />
            <TokenBalance wallet={wallet} onBuyTokens={() => setShowBuyModal(true)} />

            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setShowWallet((prev) => !prev)}
            >
              <WalletIcon className="w-3.5 h-3.5" />
              {showWallet ? "Hide Wallet" : "Wallet"}
            </Button>

            <Link to="/ai-interview/history">
              <Button type="button" variant="secondary" size="sm">
                <HistoryIcon className="w-3.5 h-3.5" />
                History
              </Button>
            </Link>
          </div>
        </div>

        {/* Optional Token Wallet Drawer */}
        {showWallet && (
          <TokenWallet
            wallet={wallet}
            transactions={transactions}
            onBuyTokens={() => setShowBuyModal(true)}
          />
        )}

        {/* Resume In-Progress Banner */}
        {!activeInterview && inProgressFound && (
          <div className="p-4 rounded-xl bg-[#9A87E8]/10 border border-[#9A87E8]/35 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs">
              <p className="font-semibold text-[#EAE9E3]">
                You have an in-progress {inProgressFound.interviewType.toUpperCase()} AI interview
              </p>
              <p className="text-[#A09E95] mt-0.5">
                {inProgressFound.questions?.length || 1} question(s) generated · Started{" "}
                {new Date(inProgressFound.startedAt).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>

            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => handleResumeInterview(inProgressFound._id)}
            >
              <PlayIcon className="w-3.5 h-3.5" />
              Resume Interview
            </Button>
          </div>
        )}

        {/* Main Body */}
        {loadingInterview || loadingResume ? (
          <div className="space-y-4">
            <SkeletonBox className="h-44" />
            <SkeletonBox className="h-64" />
          </div>
        ) : activeInterview?.status === "in_progress" ? (
          <AIInterviewer
            interview={activeInterview}
            isSubmitting={submitAnswerMutation.isPending}
            isCompleting={completeMutation.isPending}
            isAbandoning={abandonMutation.isPending}
            onSubmitAnswer={handleSubmitAnswer}
            onComplete={handleCompleteInterview}
            onAbandon={handleAbandonInterview}
          />
        ) : activeInterview?.status === "completed" ? (
          <InterviewReport interview={activeInterview} onStartNew={handleResetToSetup} />
        ) : (
          <div className="space-y-6">
            <ResumeUploader
              resume={resume}
              maxSizeMb={wallet?.maxResumeSizeMb || 5}
              isUploading={uploadMutation.isPending}
              isDeleting={deleteMutation.isPending}
              onUpload={(file) => uploadMutation.mutate(file)}
              onDelete={() => deleteMutation.mutate()}
            />

            {resume && <ResumeAnalysis resume={resume} />}

            <InterviewSetup
              config={config}
              onChange={setConfig}
              hasResume={Boolean(resume)}
              eligibility={eligibility}
              isStarting={startMutation.isPending}
              onStart={handleStartInterview}
              onBuyTokens={() => setShowBuyModal(true)}
            />
          </div>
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
