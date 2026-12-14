import { useState } from "react";
import { CpuIcon, Loader2Icon, SendIcon, SparklesIcon } from "lucide-react";
import { Button } from "../ui/Button";
import { askAiInterviewer } from "../../api/ai";
import toast from "react-hot-toast";

const QUICK_ACTIONS = [
  { id: "follow_up", label: "Follow-up questions" },
  { id: "explain_approach", label: "Probe approach" },
  { id: "complexity", label: "Complexity check" },
  { id: "hint", label: "Request hint" },
  { id: "edge_cases", label: "Edge cases" },
  { id: "review", label: "Code review" },
];

export default function AiInterviewerPanel({
  sessionId,
  problemTitle,
  language,
  getCurrentCode,
}) {
  const [customPrompt, setCustomPrompt] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [entries, setEntries] = useState([]);

  const runAction = async (action, promptText = "") => {
    try {
      setIsLoading(true);
      const code = getCurrentCode?.() || "";
      const res = await askAiInterviewer({
        sessionId,
        action,
        customPrompt: promptText,
        code,
        language,
        problemTitle,
      });

      if (res?.interviewer) {
        setEntries((prev) => [res.interviewer, ...prev]);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "AI interviewer request failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    if (!customPrompt.trim()) return;
    const promptToSend = customPrompt.trim();
    setCustomPrompt("");
    runAction("custom", promptToSend);
  };

  return (
    <div className="h-full flex flex-col bg-[#151512] overflow-hidden">
      <div className="p-3.5 border-b border-[#302F29] bg-[#1B1B18] space-y-2.5 shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CpuIcon className="w-4 h-4 text-[#9A87E8]" />
            <span className="text-xs font-semibold text-[#EAE9E3]">AI Interviewer</span>
          </div>
          <span className="text-[10px] font-mono text-[#77766F]">Gemini</span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {QUICK_ACTIONS.map((act) => (
            <button
              key={act.id}
              type="button"
              disabled={isLoading}
              onClick={() => runAction(act.id)}
              className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-[#151512] border border-[#302F29] text-[#A09E95] hover:text-[#EAE9E3] hover:border-[#9A87E8]/50 transition-colors cursor-pointer disabled:opacity-50"
            >
              {act.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleCustomSubmit} className="flex gap-1.5">
          <input
            type="text"
            value={customPrompt}
            onChange={(e) => setCustomPrompt(e.target.value)}
            placeholder="Ask AI interviewer a specific question..."
            className="flex-1 h-8 px-2.5 rounded-lg bg-[#151512] border border-[#302F29] text-xs text-[#EAE9E3] placeholder-[#77766F] focus:outline-none focus:border-[#9A87E8]"
          />
          <Button
            type="submit"
            variant="primary"
            size="sm"
            disabled={isLoading || !customPrompt.trim()}
          >
            {isLoading ? (
              <Loader2Icon className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <SendIcon className="w-3.5 h-3.5" />
            )}
          </Button>
        </form>
      </div>

      <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
        {isLoading && (
          <div className="p-3 rounded-lg bg-[#1B1B18] border border-[#302F29] flex items-center gap-2 text-xs text-[#A09E95]">
            <Loader2Icon className="w-3.5 h-3.5 animate-spin text-[#9A87E8]" />
            Analyzing live session code...
          </div>
        )}

        {entries.length === 0 && !isLoading ? (
          <div className="text-center py-8 px-3 space-y-2">
            <SparklesIcon className="w-5 h-5 text-[#9A87E8] mx-auto" />
            <p className="text-xs text-[#A09E95]">
              Select a quick prompt above to generate follow-up questions, complexity probes, hints,
              or edge-case checks based on the live editor.
            </p>
          </div>
        ) : (
          entries.map((entry, idx) => (
            <div
              key={`${entry.createdAt}-${idx}`}
              className="p-3.5 rounded-xl bg-[#1B1B18] border border-[#302F29] space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#EAE9E3]">{entry.title}</span>
                <span className="text-[10px] text-[#77766F] font-mono">
                  {new Date(entry.createdAt).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>

              {entry.message && (
                <p className="text-xs text-[#A09E95] leading-relaxed">{entry.message}</p>
              )}

              {entry.questions?.length > 0 && (
                <div className="space-y-1 pt-1 border-t border-[#262520]">
                  <div className="text-[10px] uppercase tracking-wider text-[#9A87E8] font-semibold">
                    Questions
                  </div>
                  <ul className="space-y-1">
                    {entry.questions.map((q, i) => (
                      <li key={i} className="text-xs text-[#EAE9E3] flex gap-1.5">
                        <span className="text-[#9A87E8]">•</span>
                        <span>{q}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {entry.edgeCases?.length > 0 && (
                <div className="space-y-1 pt-1 border-t border-[#262520]">
                  <div className="text-[10px] uppercase tracking-wider text-[#C49A65] font-semibold">
                    Edge Cases
                  </div>
                  <ul className="space-y-1">
                    {entry.edgeCases.map((ec, i) => (
                      <li key={i} className="text-xs text-[#A09E95] flex gap-1.5">
                        <span className="text-[#C49A65]">•</span>
                        <span>{ec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
