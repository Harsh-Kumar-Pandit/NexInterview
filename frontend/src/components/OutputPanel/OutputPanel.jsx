import { CheckCircle2Icon, ClockIcon, TerminalIcon, XCircleIcon } from "lucide-react";
import { StatusBadge } from "../ui/Badge";

export default function OutputPanel({
  output,
  isRunning,
  isSubmitting = false,
  expectedOutput,
}) {
  const busy = isRunning || isSubmitting;

  return (
    <div className="flex h-full min-h-0 flex-col bg-[#151512] text-[#EAE9E3]">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#302F29] bg-[#1B1B18] px-4 py-2.5 shrink-0">
        <div className="flex items-center gap-2">
          <TerminalIcon className="w-3.5 h-3.5 text-[#A09E95]" />
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#A09E95]">
            Execution Output
          </h2>
        </div>

        {!busy && output && (
          <div className="flex items-center gap-2">
            {output.actionType && (
              <span className="text-[11px] font-mono text-[#77766F] uppercase">
                {output.actionType}
              </span>
            )}
            {output.testsPassed === true && (
              <StatusBadge variant="success">
                <CheckCircle2Icon className="w-3 h-3" />
                {output.hiddenTotal > 0
                  ? `All tests passed (${output.publicPassed}/${output.publicTotal} public, ${output.hiddenPassed}/${output.hiddenTotal} hidden)`
                  : "Sample tests passed"}
              </StatusBadge>
            )}
            {output.testsPassed === false && !output.error && (
              <StatusBadge variant="warning">
                <XCircleIcon className="w-3 h-3" />
                {output.hiddenTotal > 0
                  ? `${output.publicPassed}/${output.publicTotal} public · ${output.hiddenPassed}/${output.hiddenTotal} hidden`
                  : "Output mismatch"}
              </StatusBadge>
            )}
            {output.error && (
              <StatusBadge variant="error">
                <XCircleIcon className="w-3 h-3" />
                {output.statusDescription || "Error"}
              </StatusBadge>
            )}
            {output.executionTimeMs != null && (
              <span className="inline-flex items-center gap-1 text-[11px] font-mono text-[#77766F]">
                <ClockIcon className="w-3 h-3" />
                {output.executionTimeMs}ms
              </span>
            )}
          </div>
        )}
      </div>

      {/* Body */}
      <div className="min-h-0 flex-1 overflow-auto p-4 space-y-3">
        {busy ? (
          <div className="text-xs font-mono text-[#D5A64D]">
            {isSubmitting
              ? "Submitting and validating against public & hidden test cases via Judge0..."
              : "Running code via Judge0..."}
          </div>
        ) : !output ? (
          <p className="text-xs text-[#77766F]">
            Click <span className="text-[#EAE9E3] font-medium">Run</span> to execute sample test
            cases, or <span className="text-[#EAE9E3] font-medium">Submit</span> to record and
            validate your solution.
          </p>
        ) : (
          <>
            {output.error ? (
              <div className="rounded-lg bg-[#D66B6B]/10 border border-[#D66B6B]/30 p-3">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#D66B6B] mb-1">
                  {output.statusDescription || "Compilation / Runtime Error"}
                </div>
                <pre className="whitespace-pre-wrap break-words font-mono text-xs text-[#EAE9E3] leading-relaxed">
                  {output.error}
                </pre>
              </div>
            ) : (
              <div className="rounded-lg bg-[#11110F] border border-[#302F29] p-3">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#77766F] mb-1">
                  Stdout
                </div>
                <pre
                  className={`whitespace-pre-wrap break-words font-mono text-xs leading-relaxed ${
                    output.testsPassed === true ? "text-[#49B58A]" : "text-[#EAE9E3]"
                  }`}
                >
                  {output.output || "No output"}
                </pre>
              </div>
            )}

            {expectedOutput && output.testsPassed === false && !output.error && (
              <div className="rounded-lg bg-[#1B1B18] border border-[#302F29] p-3">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#77766F] mb-1">
                  Expected Sample Output
                </div>
                <pre className="whitespace-pre-wrap break-words font-mono text-xs text-[#A09E95] leading-relaxed">
                  {expectedOutput}
                </pre>
              </div>
            )}

            {Array.isArray(output.publicResults) && output.publicResults.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#77766F]">
                  Public Test Breakdown
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {output.publicResults.map((tc) => (
                    <div
                      key={tc.index}
                      className={`rounded-lg border p-2.5 text-xs font-mono space-y-1 ${
                        tc.passed
                          ? "bg-[#49B58A]/5 border-[#49B58A]/30"
                          : "bg-[#D66B6B]/5 border-[#D66B6B]/30"
                      }`}
                    >
                      <div className="flex items-center justify-between font-sans font-medium">
                        <span className={tc.passed ? "text-[#49B58A]" : "text-[#D66B6B]"}>
                          Case #{tc.index} · {tc.passed ? "Passed" : "Failed"}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#A09E95] truncate" title={tc.input}>
                        In: {tc.input}
                      </div>
                      <div className="text-[11px] text-[#77766F]">
                        Expected: <span className="text-[#EAE9E3]">{tc.expectedOutput}</span>
                      </div>
                      {!tc.passed && (
                        <div className="text-[11px] text-[#D66B6B]">
                          Actual: {tc.actualOutput || "(empty)"}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {output.hiddenTotal > 0 && output.firstFailedHiddenIndex != null && !output.error && (
              <div className="rounded-lg bg-[#D5A64D]/10 border border-[#D5A64D]/30 p-3 text-xs text-[#EAE9E3]">
                Hidden test suite: passed{" "}
                <span className="font-mono font-semibold text-[#D5A64D]">
                  {output.hiddenPassed}/{output.hiddenTotal}
                </span>
                . First failure occurred at hidden test #{output.firstFailedHiddenIndex} (hidden
                cases remain private on the server).
              </div>
            )}

            {(output.judgeTime || output.judgeMemory) && (
              <div className="text-[11px] font-mono text-[#77766F] flex items-center gap-4">
                {output.judgeTime && <span>CPU time: {output.judgeTime}s</span>}
                {output.judgeMemory && <span>Memory: {output.judgeMemory} KB</span>}
                <span>
                  {output.hiddenTotal > 0
                    ? `Validated ${output.publicTotal} public + ${output.hiddenTotal} hidden cases`
                    : "Note: Validated against sample test cases"}
                </span>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
