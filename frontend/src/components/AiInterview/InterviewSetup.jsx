import { Loader2Icon, PlayIcon } from "lucide-react";
import { Button } from "../ui/Button";
import FreeTrialIndicator from "./FreeTrialIndicator";
import TokenBalance from "./TokenBalance";

const INTERVIEW_TYPES = [
  { id: "hr", label: "HR Interview", desc: "Behavioral, teamwork, career goals & resume story" },
  { id: "technical", label: "Technical Interview", desc: "Core stack, APIs, databases & architecture" },
  { id: "dsa", label: "DSA Interview", desc: "Algorithms, complexity trade-offs & edge cases" },
  { id: "project", label: "Project-Based", desc: "Deep-dive on projects, RAG/AI, scaling & choices" },
  { id: "mixed", label: "Mixed Placement", desc: "Balanced HR, project, technical & problem solving" },
];

const DIFFICULTIES = [
  { id: "beginner", label: "Beginner" },
  { id: "intermediate", label: "Intermediate" },
  { id: "advanced", label: "Advanced" },
];

const DURATIONS = [15, 30, 45];

const STYLES = [
  { id: "friendly", label: "Friendly Practice", desc: "Encouraging coaching & constructive probes" },
  { id: "realistic", label: "Realistic Interview", desc: "Crisp industry interviewer pace & follow-ups" },
];

export default function InterviewSetup({
  config,
  onChange,
  hasResume,
  eligibility,
  isStarting,
  onStart,
  onBuyTokens,
}) {
  const wallet = eligibility;
  const blockedExhausted =
    wallet &&
    wallet.enabled &&
    !wallet.unlimited &&
    (wallet.availableFreeToStart ?? 0) === 0 &&
    (wallet.tokenBalance ?? 0) < (wallet.tokenCost ?? 1);

  return (
    <div className="bg-[#1B1B18] border border-[#302F29] rounded-xl p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#262520]">
        <div>
          <h3 className="text-sm font-semibold text-[#EAE9E3]">Configure AI Interview</h3>
          <p className="text-xs text-[#A09E95] mt-0.5">
            Questions adapt live to your resume evidence and submitted responses.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <FreeTrialIndicator wallet={wallet} />
          <TokenBalance wallet={wallet} onBuyTokens={onBuyTokens} />
        </div>
      </div>

      {/* Interview Type */}
      <div className="space-y-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-[#77766F]">
          1. Interview Type
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {INTERVIEW_TYPES.map((t) => {
            const active = config.interviewType === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onChange({ ...config, interviewType: t.id })}
                className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                  active
                    ? "bg-[#9A87E8]/12 border-[#9A87E8]/60"
                    : "bg-[#151512] border-[#302F29] hover:border-[#424038]"
                }`}
              >
                <div className="text-xs font-semibold text-[#EAE9E3]">{t.label}</div>
                <p className="text-[11px] text-[#77766F] mt-1 leading-snug">{t.desc}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Difficulty, Duration, Style */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-[#77766F]">
            2. Difficulty
          </label>
          <div className="grid grid-cols-3 gap-1.5 bg-[#151512] border border-[#302F29] rounded-lg p-1">
            {DIFFICULTIES.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => onChange({ ...config, difficulty: d.id })}
                className={`py-1.5 rounded text-xs font-medium cursor-pointer transition-colors ${
                  config.difficulty === d.id
                    ? "bg-[#22221E] text-[#EAE9E3] border border-[#302F29]"
                    : "text-[#77766F] hover:text-[#EAE9E3]"
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-[#77766F]">
            3. Duration
          </label>
          <div className="grid grid-cols-3 gap-1.5 bg-[#151512] border border-[#302F29] rounded-lg p-1">
            {DURATIONS.map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() => onChange({ ...config, durationMinutes: mins })}
                className={`py-1.5 rounded text-xs font-mono font-medium cursor-pointer transition-colors ${
                  config.durationMinutes === mins
                    ? "bg-[#22221E] text-[#EAE9E3] border border-[#302F29]"
                    : "text-[#77766F] hover:text-[#EAE9E3]"
                }`}
              >
                {mins} min
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-[#77766F]">
            4. Interview Style
          </label>
          <div className="grid grid-cols-2 gap-1.5 bg-[#151512] border border-[#302F29] rounded-lg p-1">
            {STYLES.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => onChange({ ...config, style: st.id })}
                title={st.desc}
                className={`py-1.5 px-2 rounded text-xs font-medium cursor-pointer transition-colors ${
                  config.style === st.id
                    ? "bg-[#22221E] text-[#EAE9E3] border border-[#302F29]"
                    : "text-[#77766F] hover:text-[#EAE9E3]"
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Exhausted State or Start CTA */}
      {blockedExhausted ? (
        <div className="p-4 rounded-xl bg-[#C49A65]/10 border border-[#C49A65]/35 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm font-semibold text-[#EAE9E3]">
              Your free AI interviews are completed.
            </p>
            <p className="text-xs text-[#A09E95]">
              Get more tokens to continue practising with personalized AI interviews.
            </p>
          </div>
          <Button type="button" variant="gold" size="md" onClick={onBuyTokens}>
            Buy Tokens
          </Button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#262520]">
          <p className="text-xs text-[#77766F]">
            {!hasResume
              ? "Upload and analyze your PDF resume above to unlock Start Interview."
              : wallet?.unlimited
                ? "Unlimited backend mode enabled."
                : (wallet?.availableFreeToStart ?? 0) > 0
                  ? "Uses 1 free trial interview only after completion and final report generation."
                  : `Reserves ${wallet?.tokenCost ?? 1} token on start (automatically refunded if system fails).`}
          </p>

          <Button
            type="button"
            variant="primary"
            size="md"
            disabled={!hasResume || isStarting || wallet?.enabled === false}
            onClick={onStart}
          >
            {isStarting ? (
              <>
                <Loader2Icon className="w-4 h-4 animate-spin" />
                Generating First Question...
              </>
            ) : (
              <>
                <PlayIcon className="w-4 h-4" />
                Start AI Resume Interview
              </>
            )}
          </Button>
        </div>
      )}
    </div>
  );
}
