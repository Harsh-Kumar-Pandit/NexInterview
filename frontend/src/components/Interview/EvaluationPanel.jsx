import { useEffect, useState } from "react";
import {
  CheckCircle2Icon,
  CpuIcon,
  Loader2Icon,
  StarIcon,
  UserCheckIcon,
} from "lucide-react";
import toast from "react-hot-toast";
import { Button } from "../ui/Button";
import { StatusBadge } from "../ui/Badge";
import { sessionApi } from "../../api/sessions";

const RATING_FIELDS_BY_TYPE = {
  dsa: [
    { key: "problemUnderstanding", label: "Problem Understanding" },
    { key: "approachSelection", label: "Approach Selection" },
    { key: "codeQuality", label: "Code Quality" },
    { key: "correctness", label: "Correctness" },
    { key: "problemSolvingAbility", label: "Problem-Solving Ability" },
    { key: "overallRating", label: "Overall Rating" },
  ],
  hr: [
    { key: "communicationClarity", label: "Communication & Clarity" },
    { key: "problemUnderstanding", label: "Prompt Relevance" },
    { key: "problemSolvingAbility", label: "Decision & Ownership" },
    { key: "overallRating", label: "Overall HR Rating" },
  ],
  technical: [
    { key: "conceptualDepth", label: "Conceptual Depth" },
    { key: "communicationClarity", label: "Explanation Clarity" },
    { key: "problemUnderstanding", label: "System & Edge Analysis" },
    { key: "overallRating", label: "Overall Technical Rating" },
  ],
  mixed: [
    { key: "problemUnderstanding", label: "Problem Understanding" },
    { key: "approachSelection", label: "Approach Selection" },
    { key: "codeQuality", label: "Code Quality" },
    { key: "correctness", label: "Correctness" },
    { key: "communicationClarity", label: "Communication & HR" },
    { key: "conceptualDepth", label: "Technical Fundamentals" },
    { key: "overallRating", label: "Overall Placement Rating" },
  ],
};

function buildInitialRoundScores(rounds = [], existingScores = []) {
  return rounds.map((r) => {
    const match = existingScores.find(
      (s) => (r.id && s.roundId === r.id) || s.roundTitle === r.title
    );
    return {
      roundId: r.id || "",
      roundTitle: r.title,
      roundType: r.type,
      humanScore: match?.humanScore ?? 4,
      summary: match?.summary || "",
    };
  });
}

export default function EvaluationPanel({
  sessionId,
  isHost,
  interviewType = "dsa",
  rounds = [],
  getCurrentCode,
  getCurrentAnswer,
}) {
  const [evaluation, setEvaluation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generatingAuto, setGeneratingAuto] = useState(false);
  const [savingHuman, setSavingHuman] = useState(false);

  const effectiveType = evaluation?.interviewType || interviewType || "dsa";
  const ratingFields =
    RATING_FIELDS_BY_TYPE[effectiveType] || RATING_FIELDS_BY_TYPE.dsa;

  const [ratings, setRatings] = useState({
    problemUnderstanding: 4,
    approachSelection: 4,
    codeQuality: 4,
    correctness: 4,
    problemSolvingAbility: 4,
    communicationClarity: 4,
    conceptualDepth: 4,
    overallRating: 4,
    strengths: "",
    weaknesses: "",
    interviewerFeedback: "",
    improvementSuggestions: "",
    roundScores: buildInitialRoundScores(rounds),
  });

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        const res = await sessionApi.getEvaluation(sessionId);
        if (!active) return;
        setEvaluation(res.evaluation);
        if (res.evaluation?.humanEvaluation?.submittedAt) {
          const h = res.evaluation.humanEvaluation;
          setRatings({
            problemUnderstanding: h.problemUnderstanding ?? 4,
            approachSelection: h.approachSelection ?? 4,
            codeQuality: h.codeQuality ?? 4,
            correctness: h.correctness ?? 4,
            problemSolvingAbility: h.problemSolvingAbility ?? 4,
            communicationClarity: h.communicationClarity ?? 4,
            conceptualDepth: h.conceptualDepth ?? 4,
            overallRating: h.overallRating ?? 4,
            strengths: h.strengths || "",
            weaknesses: h.weaknesses || "",
            interviewerFeedback: h.interviewerFeedback || "",
            improvementSuggestions: h.improvementSuggestions || "",
            roundScores: buildInitialRoundScores(rounds, h.roundScores || []),
          });
        }
      } catch {
        // ignore if none yet
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [sessionId, rounds]);

  const handleGenerateAuto = async () => {
    try {
      setGeneratingAuto(true);
      const code = getCurrentCode?.() || "";
      const answer = getCurrentAnswer?.() || "";
      const res = await sessionApi.generateAutoEvaluation(sessionId, code, answer);
      setEvaluation(res.evaluation);
      toast.success("Automated evaluation saved");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to generate automated evaluation");
    } finally {
      setGeneratingAuto(false);
    }
  };

  const handleSubmitHuman = async (e) => {
    e.preventDefault();
    try {
      setSavingHuman(true);
      const res = await sessionApi.submitHumanEvaluation(sessionId, ratings);
      setEvaluation(res.evaluation);
      toast.success("Interviewer evaluation saved");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save interviewer evaluation");
    } finally {
      setSavingHuman(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center text-xs text-[#A09E95]">
        <Loader2Icon className="w-4 h-4 animate-spin mr-2" />
        Loading evaluation report...
      </div>
    );
  }

  const auto = evaluation?.automatedEvaluation;
  const human = evaluation?.humanEvaluation;

  return (
    <div className="h-full overflow-y-auto p-4 space-y-5 bg-[#151512]">
      {/* Section 1: Automated Code-Based Evaluation */}
      <div className="rounded-xl bg-[#1B1B18] border border-[#302F29] overflow-hidden">
        <div className="px-4 py-3 border-b border-[#262520] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CpuIcon className="w-4 h-4 text-[#9A87E8]" />
            <div>
              <h3 className="text-xs font-semibold text-[#EAE9E3]">
                Automated {effectiveType.toUpperCase()} Evaluation
              </h3>
              <p className="text-[11px] text-[#77766F]">
                Analyzed from written code/notes & Judge0 output only (distinct from human ratings)
              </p>
            </div>
          </div>

          {isHost && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={handleGenerateAuto}
              disabled={generatingAuto}
            >
              {generatingAuto ? (
                <>
                  <Loader2Icon className="w-3.5 h-3.5 animate-spin" />
                  Evaluating...
                </>
              ) : auto?.generatedAt ? (
                "Re-evaluate Code"
              ) : (
                "Generate AI Evaluation"
              )}
            </Button>
          )}
        </div>

        <div className="p-4 space-y-3 text-xs">
          {!auto?.generatedAt ? (
            <p className="text-[#77766F]">
              No automated evaluation generated yet. Click above to analyze the session&apos;s written code and notes.
            </p>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <StatusBadge variant={auto.score >= 7 ? "success" : "warning"}>
                    AI Score: {auto.score}/10
                  </StatusBadge>
                  {auto.testsPassed !== null && (
                    <StatusBadge variant={auto.testsPassed ? "success" : "error"}>
                      {auto.testsPassed ? "Judge0 Execution OK" : "Judge0 Failed/Error"}
                    </StatusBadge>
                  )}
                </div>
                {auto.language && (effectiveType === "dsa" || effectiveType === "mixed") && (
                  <span className="font-mono text-[11px] text-[#77766F]">
                    {auto.language}
                  </span>
                )}
              </div>

              {(auto.timeComplexity || auto.spaceComplexity) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {auto.timeComplexity && (
                    <div className="p-2.5 rounded-lg bg-[#151512] border border-[#302F29]">
                      <div className="text-[10px] uppercase tracking-wider text-[#77766F]">
                        Time Complexity
                      </div>
                      <div className="font-mono text-[#EAE9E3] mt-0.5">{auto.timeComplexity}</div>
                    </div>
                  )}
                  {auto.spaceComplexity && (
                    <div className="p-2.5 rounded-lg bg-[#151512] border border-[#302F29]">
                      <div className="text-[10px] uppercase tracking-wider text-[#77766F]">
                        Space Complexity
                      </div>
                      <div className="font-mono text-[#EAE9E3] mt-0.5">{auto.spaceComplexity}</div>
                    </div>
                  )}
                </div>
              )}

              {auto.approach && (
                <div>
                  <span className="font-semibold text-[#EAE9E3]">Approach: </span>
                  <span className="text-[#A09E95]">{auto.approach}</span>
                </div>
              )}
              {auto.correctness && (
                <div>
                  <span className="font-semibold text-[#EAE9E3]">Correctness: </span>
                  <span className="text-[#A09E95]">{auto.correctness}</span>
                </div>
              )}
              {auto.codeQuality && (
                <div>
                  <span className="font-semibold text-[#EAE9E3]">Code Quality: </span>
                  <span className="text-[#A09E95]">{auto.codeQuality}</span>
                </div>
              )}
              {auto.edgeCases && (
                <div>
                  <span className="font-semibold text-[#EAE9E3]">Edge Cases:</span>
                  <p className="text-[#A09E95] whitespace-pre-line mt-1">{auto.edgeCases}</p>
                </div>
              )}

              {/* HR Dimensions */}
              {auto.answerStructure && (
                <div>
                  <span className="font-semibold text-[#EAE9E3]">Answer Structure (STAR): </span>
                  <span className="text-[#A09E95]">{auto.answerStructure}</span>
                </div>
              )}
              {auto.relevance && (
                <div>
                  <span className="font-semibold text-[#EAE9E3]">Relevance: </span>
                  <span className="text-[#A09E95]">{auto.relevance}</span>
                </div>
              )}
              {auto.clarity && (
                <div>
                  <span className="font-semibold text-[#EAE9E3]">Clarity: </span>
                  <span className="text-[#A09E95]">{auto.clarity}</span>
                </div>
              )}
              {auto.specificity && (
                <div>
                  <span className="font-semibold text-[#EAE9E3]">Specificity: </span>
                  <span className="text-[#A09E95]">{auto.specificity}</span>
                </div>
              )}

              {/* Technical Dimensions */}
              {auto.conceptualUnderstanding && (
                <div>
                  <span className="font-semibold text-[#EAE9E3]">Conceptual Understanding: </span>
                  <span className="text-[#A09E95]">{auto.conceptualUnderstanding}</span>
                </div>
              )}
              {auto.accuracy && (
                <div>
                  <span className="font-semibold text-[#EAE9E3]">Technical Accuracy: </span>
                  <span className="text-[#A09E95]">{auto.accuracy}</span>
                </div>
              )}
              {auto.explanationQuality && (
                <div>
                  <span className="font-semibold text-[#EAE9E3]">Explanation Quality: </span>
                  <span className="text-[#A09E95]">{auto.explanationQuality}</span>
                </div>
              )}
              {auto.followUpPerformance && (
                <div>
                  <span className="font-semibold text-[#EAE9E3]">Follow-up Depth: </span>
                  <span className="text-[#A09E95]">{auto.followUpPerformance}</span>
                </div>
              )}

              {auto.roundScores?.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  <div className="text-[11px] font-semibold text-[#EAE9E3]">Round Breakdown</div>
                  {auto.roundScores.map((rs, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-lg bg-[#151512] border border-[#302F29] flex items-start justify-between gap-2"
                    >
                      <div>
                        <p className="font-medium text-[#EAE9E3]">{rs.roundTitle}</p>
                        {rs.summary && <p className="text-[#A09E95] mt-0.5">{rs.summary}</p>}
                      </div>
                      {rs.aiScore != null && (
                        <span className="font-mono text-[#9A87E8] shrink-0">{rs.aiScore}/10</span>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {auto.strengths && (
                <div>
                  <span className="font-semibold text-[#49B58A]">Strengths:</span>
                  <p className="text-[#A09E95] whitespace-pre-line mt-1">{auto.strengths}</p>
                </div>
              )}
              {auto.weaknesses && (
                <div>
                  <span className="font-semibold text-[#D5A64D]">Weaknesses / Gaps:</span>
                  <p className="text-[#A09E95] whitespace-pre-line mt-1">{auto.weaknesses}</p>
                </div>
              )}
              {auto.improvementSuggestions && (
                <div>
                  <span className="font-semibold text-[#EAE9E3]">Suggestions:</span>
                  <p className="text-[#A09E95] whitespace-pre-line mt-1">
                    {auto.improvementSuggestions}
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Section 2: Human Interviewer Evaluation */}
      <div className="rounded-xl bg-[#1B1B18] border border-[#302F29] overflow-hidden">
        <div className="px-4 py-3 border-b border-[#262520] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <UserCheckIcon className="w-4 h-4 text-[#C49A65]" />
            <div>
              <h3 className="text-xs font-semibold text-[#EAE9E3]">
                Human Interviewer Rating
              </h3>
              <p className="text-[11px] text-[#77766F]">
                {isHost
                  ? "Submit structured rubric scores and qualitative feedback"
                  : "Ratings and feedback submitted by the interviewer"}
              </p>
            </div>
          </div>
          {human?.submittedAt && (
            <StatusBadge variant="gold">
              <CheckCircle2Icon className="w-3 h-3" />
              Submitted
            </StatusBadge>
          )}
        </div>

        <div className="p-4">
          {!isHost && !human?.submittedAt ? (
            <p className="text-xs text-[#77766F]">
              The host interviewer has not submitted human evaluation ratings yet.
            </p>
          ) : isHost ? (
            <form onSubmit={handleSubmitHuman} className="space-y-4">
              <div className="grid grid-cols-1 gap-2">
                {ratingFields.map((field) => (
                  <div
                    key={field.key}
                    className="p-2.5 rounded-lg bg-[#151512] border border-[#302F29] flex items-center justify-between gap-2"
                  >
                    <span className="text-xs text-[#EAE9E3]">{field.label}</span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setRatings((prev) => ({ ...prev, [field.key]: n }))}
                          className={`w-6 h-6 rounded text-[11px] font-mono cursor-pointer transition-colors ${
                            ratings[field.key] >= n
                              ? "bg-[#C49A65] text-[#11110F] font-semibold"
                              : "bg-[#1B1B18] text-[#77766F] border border-[#302F29]"
                          }`}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {effectiveType === "mixed" && ratings.roundScores?.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-medium text-[#A09E95]">Per-Round Scores</div>
                  {ratings.roundScores.map((rs, idx) => (
                    <div
                      key={rs.roundId || idx}
                      className="p-2.5 rounded-lg bg-[#151512] border border-[#302F29] space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs text-[#EAE9E3] font-medium">
                          {rs.roundTitle}
                        </span>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <button
                              key={n}
                              type="button"
                              onClick={() =>
                                setRatings((prev) => ({
                                  ...prev,
                                  roundScores: prev.roundScores.map((item, i) =>
                                    i === idx ? { ...item, humanScore: n } : item
                                  ),
                                }))
                              }
                              className={`w-5 h-5 rounded text-[10px] font-mono cursor-pointer ${
                                (rs.humanScore ?? 0) >= n
                                  ? "bg-[#9A87E8] text-[#11110F] font-semibold"
                                  : "bg-[#1B1B18] text-[#77766F] border border-[#302F29]"
                              }`}
                            >
                              {n}
                            </button>
                          ))}
                        </div>
                      </div>
                      <input
                        type="text"
                        value={rs.summary}
                        onChange={(e) =>
                          setRatings((prev) => ({
                            ...prev,
                            roundScores: prev.roundScores.map((item, i) =>
                              i === idx ? { ...item, summary: e.target.value } : item
                            ),
                          }))
                        }
                        placeholder="Round note..."
                        className="w-full h-7 px-2 rounded bg-[#1B1B18] border border-[#302F29] text-xs text-[#EAE9E3] placeholder-[#77766F] focus:outline-none focus:border-[#9A87E8]"
                      />
                    </div>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 gap-2">
                <div>
                  <label className="block text-xs font-medium text-[#A09E95] mb-1">
                    Strengths
                  </label>
                  <textarea
                    rows={2}
                    value={ratings.strengths}
                    onChange={(e) =>
                      setRatings((prev) => ({ ...prev, strengths: e.target.value }))
                    }
                    placeholder="Key strengths demonstrated..."
                    className="w-full p-2 rounded-lg bg-[#151512] border border-[#302F29] text-xs text-[#EAE9E3] placeholder-[#77766F] focus:outline-none focus:border-[#9A87E8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#A09E95] mb-1">
                    Weaknesses / Gaps
                  </label>
                  <textarea
                    rows={2}
                    value={ratings.weaknesses}
                    onChange={(e) =>
                      setRatings((prev) => ({ ...prev, weaknesses: e.target.value }))
                    }
                    placeholder="Areas that need practice..."
                    className="w-full p-2 rounded-lg bg-[#151512] border border-[#302F29] text-xs text-[#EAE9E3] placeholder-[#77766F] focus:outline-none focus:border-[#9A87E8]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#A09E95] mb-1">
                  Interviewer Feedback
                </label>
                <textarea
                  rows={3}
                  value={ratings.interviewerFeedback}
                  onChange={(e) =>
                    setRatings((prev) => ({ ...prev, interviewerFeedback: e.target.value }))
                  }
                  placeholder="Observations on communication, problem breakdown, and coding fluency..."
                  className="w-full p-2.5 rounded-lg bg-[#151512] border border-[#302F29] text-xs text-[#EAE9E3] placeholder-[#77766F] focus:outline-none focus:border-[#9A87E8]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#A09E95] mb-1">
                  Improvement Suggestions
                </label>
                <textarea
                  rows={2}
                  value={ratings.improvementSuggestions}
                  onChange={(e) =>
                    setRatings((prev) => ({
                      ...prev,
                      improvementSuggestions: e.target.value,
                    }))
                  }
                  placeholder="Actionable next steps for the candidate..."
                  className="w-full p-2.5 rounded-lg bg-[#151512] border border-[#302F29] text-xs text-[#EAE9E3] placeholder-[#77766F] focus:outline-none focus:border-[#9A87E8]"
                />
              </div>

              <div className="flex justify-end">
                <Button type="submit" variant="gold" size="sm" disabled={savingHuman}>
                  {savingHuman ? "Saving..." : "Save Interviewer Evaluation"}
                </Button>
              </div>
            </form>
          ) : (
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {ratingFields.map((f) => (
                  <div
                    key={f.key}
                    className="p-2.5 rounded-lg bg-[#151512] border border-[#302F29]"
                  >
                    <div className="text-[10px] text-[#77766F]">{f.label}</div>
                    <div className="mt-1 flex items-center gap-1 font-mono text-[#C49A65] font-semibold">
                      <StarIcon className="w-3 h-3 fill-current" />
                      {human[f.key] ?? "—"}/5
                    </div>
                  </div>
                ))}
              </div>
              {human.roundScores?.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[11px] font-semibold text-[#EAE9E3]">Round Scores</div>
                  {human.roundScores.map((rs, idx) => (
                    <div
                      key={idx}
                      className="p-2 rounded-lg bg-[#151512] border border-[#302F29] flex items-center justify-between gap-2"
                    >
                      <div>
                        <span className="text-[#EAE9E3] font-medium">{rs.roundTitle}</span>
                        {rs.summary && (
                          <p className="text-[11px] text-[#A09E95] mt-0.5">{rs.summary}</p>
                        )}
                      </div>
                      <span className="font-mono text-[#C49A65] shrink-0">
                        {rs.humanScore ?? "—"}/5
                      </span>
                    </div>
                  ))}
                </div>
              )}
              {human.strengths && (
                <div>
                  <span className="font-semibold text-[#49B58A]">Strengths: </span>
                  <p className="text-[#A09E95] mt-1">{human.strengths}</p>
                </div>
              )}
              {human.weaknesses && (
                <div>
                  <span className="font-semibold text-[#D5A64D]">Weaknesses: </span>
                  <p className="text-[#A09E95] mt-1">{human.weaknesses}</p>
                </div>
              )}
              {human.interviewerFeedback && (
                <div>
                  <span className="font-semibold text-[#EAE9E3]">Interviewer Feedback: </span>
                  <p className="text-[#A09E95] mt-1">{human.interviewerFeedback}</p>
                </div>
              )}
              {human.improvementSuggestions && (
                <div>
                  <span className="font-semibold text-[#EAE9E3]">Improvement Suggestions: </span>
                  <p className="text-[#A09E95] mt-1">{human.improvementSuggestions}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
