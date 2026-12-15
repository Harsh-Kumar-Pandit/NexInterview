import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import toast from "react-hot-toast";
import confetti from "canvas-confetti";
import { useQueryClient } from "@tanstack/react-query";
import AppNavbar from "../components/Navbar/AppNavbar";
import ProblemDescriptionPanel from "../components/ProblemDescription/ProblemDescriptionPanel";
import CodeEditor from "../components/CodeEditor/CodeEditor";
import OutputPanel from "../components/OutputPanel/OutputPanel";
import CodeAnalyse from "../components/CodeAnalyse/CodeAnalyse";
import ConfirmModal from "../components/ui/ConfirmModal";
import { checkIfTestsPassed, PROBLEMS } from "../data/problems";
import { executeCode } from "../lib/piston";
import { reviewCode } from "../api/ai";
import { practiceApi } from "../api/practice";
import { useMediaQuery } from "../hooks/useMediaQuery";
import {
  useProblem,
  useProblemDraft,
  useProblemHistory,
  useProblemNote,
  useProblems,
  useProgressSummary,
  useSaveProblemNote,
  useToggleBookmark,
  useUserProfile,
} from "../hooks/usePractice";

export default function ProblemIdpage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const currentProblemId = id || "two-sum";
  const { data: problemsListData } = useProblems();
  const { data: problemRes, isLoading: loadingProblem } = useProblem(currentProblemId, true);

  const fallbackProblem = PROBLEMS[currentProblemId] || PROBLEMS["two-sum"];
  const currentProblem = problemRes?.problem || fallbackProblem;
  const isTargetProblemReady =
    Boolean(problemRes?.problem && problemRes.problem.id === currentProblemId) ||
    Boolean(PROBLEMS[currentProblemId]);
  const allProblemsList =
    problemsListData?.problems?.length > 0
      ? problemsListData.problems
      : Object.values(PROBLEMS);

  const { data: profileData } = useUserProfile(true);
  const { data: progressData } = useProgressSummary(true);
  const { data: historyData } = useProblemHistory(currentProblemId, true);
  const { data: noteData } = useProblemNote(currentProblemId, true);
  const saveNoteMutation = useSaveProblemNote(currentProblemId);
  const toggleBookmarkMutation = useToggleBookmark();

  const userPrefs = profileData?.user?.preferences;

  const [selectedLanguage, setSelectedLanguage] = useState("javascript");
  const [hasAppliedPreferredLang, setHasAppliedPreferredLang] = useState(false);

  useEffect(() => {
    if (!hasAppliedPreferredLang && userPrefs?.preferredLanguage) {
      setSelectedLanguage(userPrefs.preferredLanguage);
      setHasAppliedPreferredLang(true);
    }
  }, [userPrefs, hasAppliedPreferredLang]);

  const { data: draftData, isFetched: isDraftFetched } = useProblemDraft(
    currentProblemId,
    selectedLanguage,
    isTargetProblemReady
  );

  const [code, setCode] = useState(currentProblem.starterCode[selectedLanguage] || "");
  const [saveStatus, setSaveStatus] = useState("idle");
  const [output, setOutput] = useState(null);
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showAiReview, setShowAiReview] = useState(false);
  const [aiReview, setAiReview] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [mobilePane, setMobilePane] = useState("code");
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const [customTestCases, setCustomTestCases] = useState([]);

  const latestEditTsRef = useRef(0);
  const saveTimerRef = useRef(null);
  const hydratedKeyRef = useRef("");

  useEffect(() => {
    const key = `${currentProblemId}:${selectedLanguage}`;
    if (!isTargetProblemReady || !isDraftFetched) return;
    if (hydratedKeyRef.current === key) return;

    hydratedKeyRef.current = key;
    const starter = currentProblem.starterCode[selectedLanguage] || "";
    const serverDraft = draftData?.draft;

    if (serverDraft && typeof serverDraft.code === "string" && serverDraft.code.length > 0) {
      setCode(serverDraft.code);
      setSaveStatus("saved");
    } else {
      setCode(starter);
      setSaveStatus("idle");
    }
    setOutput(null);
    setShowAiReview(false);
    setAiReview(null);
  }, [currentProblemId, selectedLanguage, isTargetProblemReady, isDraftFetched, draftData, currentProblem]);

  const persistDraft = useCallback(
    async (nextCode, problemIdToSave, langToSave, editTs) => {
      try {
        setSaveStatus("saving");
        await practiceApi.saveDraft(problemIdToSave, langToSave, {
          code: nextCode,
          clientUpdatedAt: editTs,
        });

        if (latestEditTsRef.current === editTs) {
          setSaveStatus("saved");
          queryClient.invalidateQueries({ queryKey: ["practiceDrafts"] });
          queryClient.invalidateQueries({
            queryKey: ["practiceDraft", problemIdToSave, langToSave],
          });
        }
      } catch {
        if (latestEditTsRef.current === editTs) {
          setSaveStatus("error");
        }
      }
    },
    [queryClient]
  );

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, []);

  const handleCodeChange = (newValue) => {
    setCode(newValue);
    const ts = Date.now();
    latestEditTsRef.current = ts;
    setSaveStatus("dirty");

    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    const targetProblem = currentProblemId;
    const targetLang = selectedLanguage;

    saveTimerRef.current = setTimeout(() => {
      persistDraft(newValue, targetProblem, targetLang, ts);
    }, 1500);
  };

  const handleRetrySave = () => {
    const ts = Date.now();
    latestEditTsRef.current = ts;
    persistDraft(code, currentProblemId, selectedLanguage, ts);
  };

  const handleProblemChange = (nextId) => {
    if (!nextId || !PROBLEMS[nextId]) return;
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    hydratedKeyRef.current = "";
    navigate(`/problems/${nextId}`);
  };

  const handleLanguageChange = (e) => {
    const newLang = e.target.value;
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    hydratedKeyRef.current = "";
    setSelectedLanguage(newLang);
  };

  const handleConfirmReset = () => {
    const starter = currentProblem.starterCode[selectedLanguage] || "";
    setShowResetModal(false);
    handleCodeChange(starter);
    setOutput(null);
  };

  const handleLoadAttemptCode = (attemptCode, attemptLang) => {
    if (attemptLang && attemptLang !== selectedLanguage) {
      hydratedKeyRef.current = `${currentProblemId}:${attemptLang}`;
      setSelectedLanguage(attemptLang);
    }
    setCode(attemptCode);
    const ts = Date.now();
    latestEditTsRef.current = ts;
    persistDraft(attemptCode, currentProblemId, attemptLang || selectedLanguage, ts);
    toast.success("Restored previous attempt");
  };

  const executeAndEvaluate = async (actionType, customCase = null) => {
    const isSubmit = actionType === "submit";
    if (isSubmit) setIsSubmitting(true);
    else setIsRunning(true);

    setOutput(null);

    try {
      // Official Submit validates against BOTH public and backend-hidden test cases
      if (isSubmit && !customCase) {
        const res = await practiceApi.submitProblemSolution(currentProblemId, {
          language: selectedLanguage,
          code,
        });
        const testsPassed = Boolean(res.passed);
        setOutput({
          ...res,
          testsPassed,
          actionType: "submit",
        });

        queryClient.invalidateQueries({ queryKey: ["problemHistory", currentProblemId] });
        queryClient.invalidateQueries({ queryKey: ["practiceProgress"] });

        if (res.error || res.success === false) {
          toast.error(res.statusDescription || "Execution failed");
        } else if (testsPassed) {
          confetti({ particleCount: 70, spread: 120, origin: { x: 0.3, y: 0.6 } });
          confetti({ particleCount: 70, spread: 120, origin: { x: 0.7, y: 0.6 } });
          toast.success(
            `Accepted! ${res.publicPassed}/${res.publicTotal} public & ${res.hiddenPassed}/${res.hiddenTotal} hidden tests passed`
          );
        } else {
          toast.error(
            `Passed ${res.publicPassed}/${res.publicTotal} public · ${res.hiddenPassed}/${res.hiddenTotal} hidden tests`
          );
        }
        return;
      }

      const starter = currentProblem.starterCode[selectedLanguage] || "";
      const runTests = !customCase && (isSubmit || code !== starter);
      const result = await executeCode(selectedLanguage, code, runTests, {
        stdin: customCase?.input || "",
      });

      const expected = customCase
        ? customCase.expectedOutput || ""
        : currentProblem.expectedOutput?.[selectedLanguage] || "";

      const testsPassed = expected
        ? Boolean(result.success) && checkIfTestsPassed(result.output, expected)
        : result.success;

      const enrichedResult = {
        ...result,
        testsPassed: expected ? testsPassed : null,
        actionType,
      };
      setOutput(enrichedResult);

      if (!customCase) {
        const status =
          result.error || !result.success ? "error" : testsPassed ? "passed" : "failed";

        await practiceApi
          .recordAttempt({
            problemId: currentProblemId,
            problemTitle: currentProblem.title,
            difficulty: currentProblem.difficulty,
            topics: currentProblem.topics || [],
            language: selectedLanguage,
            code,
            type: actionType,
            status,
            output: result.output || "",
            error: result.error || "",
            executionTimeMs: result.executionTimeMs,
          })
          .catch(() => {});

        queryClient.invalidateQueries({ queryKey: ["problemHistory", currentProblemId] });
        queryClient.invalidateQueries({ queryKey: ["practiceProgress"] });
      }

      if (result.error || !result.success) {
        toast.error(result.statusDescription || "Execution failed");
      } else if (expected && testsPassed) {
        if (isSubmit) {
          confetti({ particleCount: 70, spread: 120, origin: { x: 0.3, y: 0.6 } });
          confetti({ particleCount: 70, spread: 120, origin: { x: 0.7, y: 0.6 } });
          toast.success("Accepted on sample test cases!");
        } else {
          toast.success("Sample test cases passed");
        }
      } else if (expected && !testsPassed) {
        toast.error("Output did not match expected output");
      } else {
        toast.success("Custom test case executed");
      }
    } catch (err) {
      toast.error(err?.message || "Execution error");
    } finally {
      setIsRunning(false);
      setIsSubmitting(false);
    }
  };

  const handleAnalyzeCode = async () => {
    try {
      setIsAnalyzing(true);
      const res = await reviewCode({
        code,
        language: selectedLanguage,
        problemId: currentProblemId,
        problemTitle: currentProblem.title,
        description: currentProblem.description?.text || "",
        testsPassed: typeof output?.testsPassed === "boolean" ? output.testsPassed : undefined,
      });

      setAiReview(res.review);
      setShowAiReview(true);
      setMobilePane("problem");
      queryClient.invalidateQueries({ queryKey: ["problemHistory", currentProblemId] });
      queryClient.invalidateQueries({ queryKey: ["practiceProgress"] });
    } catch (error) {
      toast.error(error.response?.data?.message || "AI analysis failed");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const solvedSet = new Set(progressData?.solvedProblemIds || []);
  const bookmarkSet = new Set(progressData?.bookmarks || []);

  const leftPaneContent = showAiReview ? (
    <CodeAnalyse review={aiReview} onClose={() => setShowAiReview(false)} />
  ) : (
    <ProblemDescriptionPanel
      problem={currentProblem}
      currentProblemId={currentProblemId}
      onProblemChange={handleProblemChange}
      allProblems={allProblemsList}
      isSolved={solvedSet.has(currentProblemId)}
      isBookmarked={bookmarkSet.has(currentProblemId)}
      onToggleBookmark={(pid) => toggleBookmarkMutation.mutate(pid)}
      attempts={historyData?.attempts || []}
      onLoadAttemptCode={handleLoadAttemptCode}
      customTestCases={customTestCases}
      onCustomTestCasesChange={setCustomTestCases}
      onRunCustomTestCase={(tc) => executeAndEvaluate("run", tc)}
      isRunning={isRunning || isSubmitting}
      noteContent={noteData?.note?.content || ""}
      onSaveNote={(content) => saveNoteMutation.mutate(content)}
      isSavingNote={saveNoteMutation.isPending}
    />
  );

  const rightPaneContent = (
    <PanelGroup direction="vertical" className="h-full min-h-0">
      <Panel defaultSize={68} minSize={30} className="min-h-0 overflow-hidden">
        <CodeEditor
          code={code}
          selectedLanguage={selectedLanguage}
          isRunning={isRunning}
          isSubmitting={isSubmitting}
          onCodeChange={handleCodeChange}
          onLanguageChange={handleLanguageChange}
          onRunCode={() => executeAndEvaluate("run")}
          onSubmitCode={() => executeAndEvaluate("submit")}
          onAnalyzeCode={handleAnalyzeCode}
          isAnalyzing={isAnalyzing}
          showAnalyzeButton={true}
          showSubmitButton={true}
          onResetCode={() => setShowResetModal(true)}
          saveStatus={saveStatus}
          onRetrySave={handleRetrySave}
          editorTheme={userPrefs?.editorTheme || "vs-dark"}
          fontSize={userPrefs?.fontSize || 14}
        />
      </Panel>
      <PanelResizeHandle className="h-1.5 bg-[#302F29] hover:bg-[#9A87E8] transition-colors cursor-row-resize" />
      <Panel defaultSize={32} minSize={15} className="min-h-0 overflow-hidden">
        <OutputPanel
          output={output}
          isRunning={isRunning}
          isSubmitting={isSubmitting}
          expectedOutput={currentProblem.expectedOutput?.[selectedLanguage]}
        />
      </Panel>
    </PanelGroup>
  );

  return (
    <div className="h-screen flex flex-col bg-[#11110F] text-[#EAE9E3] overflow-hidden">
      <AppNavbar />

      {!isDesktop && (
        <div className="flex border-b border-[#302F29] bg-[#1B1B18] shrink-0">
          <button
            type="button"
            onClick={() => setMobilePane("problem")}
            className={`flex-1 py-2 text-xs font-medium cursor-pointer ${
              mobilePane === "problem"
                ? "text-[#EAE9E3] border-b-2 border-[#9A87E8]"
                : "text-[#77766F]"
            }`}
          >
            {showAiReview ? "AI Review" : "Problem"}
          </button>
          <button
            type="button"
            onClick={() => setMobilePane("code")}
            className={`flex-1 py-2 text-xs font-medium cursor-pointer ${
              mobilePane === "code"
                ? "text-[#EAE9E3] border-b-2 border-[#9A87E8]"
                : "text-[#77766F]"
            }`}
          >
            Editor & Output
          </button>
        </div>
      )}

      {!isTargetProblemReady && loadingProblem ? (
        <div className="flex-1 flex items-center justify-center text-sm text-[#A09E95]">
          Loading problem workspace...
        </div>
      ) : isDesktop ? (
        <div className="flex flex-1 min-h-0 overflow-hidden">
          <PanelGroup direction="horizontal" className="h-full w-full min-h-0">
            <Panel defaultSize={40} minSize={28} className="min-h-0 overflow-hidden">
              {leftPaneContent}
            </Panel>
            <PanelResizeHandle className="w-1.5 bg-[#302F29] hover:bg-[#9A87E8] transition-colors cursor-col-resize" />
            <Panel defaultSize={60} minSize={35} className="min-h-0 overflow-hidden">
              {rightPaneContent}
            </Panel>
          </PanelGroup>
        </div>
      ) : (
        <div className="flex flex-1 min-h-0 overflow-hidden">
          <div className="w-full h-full">
            {mobilePane === "problem" ? leftPaneContent : rightPaneContent}
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={showResetModal}
        title="Reset editor code?"
        message="This will replace your current code for this language with the starter template."
        confirmLabel="Reset code"
        onConfirm={handleConfirmReset}
        onCancel={() => setShowResetModal(false)}
      />
    </div>
  );
}
