import { useState } from "react";
import { PlayIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { Button } from "../ui/Button";

export default function CustomTestCasesPanel({
  testCases = [],
  onChange,
  onRunCustomCase,
  isRunning = false,
}) {
  const [label, setLabel] = useState("");
  const [stdinInput, setStdinInput] = useState("");
  const [expectedOutput, setExpectedOutput] = useState("");

  const handleAdd = (e) => {
    e.preventDefault();
    if (!stdinInput.trim() && !expectedOutput.trim()) return;
    const next = [
      ...testCases,
      {
        id: `tc_${Date.now()}`,
        label: label.trim() || `Custom Case ${testCases.length + 1}`,
        input: stdinInput,
        expectedOutput,
      },
    ];
    onChange?.(next);
    setLabel("");
    setStdinInput("");
    setExpectedOutput("");
  };

  const handleRemove = (id) => {
    onChange?.(testCases.filter((tc) => tc.id !== id));
  };

  return (
    <div className="space-y-3">
      <form
        onSubmit={handleAdd}
        className="p-3 rounded-lg bg-[#1B1B18] border border-[#302F29] space-y-2.5"
      >
        <div className="text-xs font-semibold text-[#EAE9E3]">Add Custom Test Case</div>
        <input
          type="text"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="Label (e.g. Empty array / Edge case)"
          className="w-full h-8 px-2.5 rounded-lg bg-[#151512] border border-[#302F29] text-xs text-[#EAE9E3] placeholder-[#77766F] focus:outline-none focus:border-[#9A87E8]"
        />
        <textarea
          rows={2}
          value={stdinInput}
          onChange={(e) => setStdinInput(e.target.value)}
          placeholder="Standard input (stdin) or test notes..."
          className="w-full p-2 rounded-lg bg-[#151512] border border-[#302F29] font-mono text-xs text-[#EAE9E3] placeholder-[#77766F] focus:outline-none focus:border-[#9A87E8]"
        />
        <input
          type="text"
          value={expectedOutput}
          onChange={(e) => setExpectedOutput(e.target.value)}
          placeholder="Expected stdout (optional)"
          className="w-full h-8 px-2.5 rounded-lg bg-[#151512] border border-[#302F29] font-mono text-xs text-[#EAE9E3] placeholder-[#77766F] focus:outline-none focus:border-[#9A87E8]"
        />
        <Button type="submit" variant="secondary" size="sm" className="w-full">
          <PlusIcon className="w-3.5 h-3.5" />
          Add Test Case
        </Button>
      </form>

      {testCases.length === 0 ? (
        <p className="text-xs text-[#77766F] text-center py-3">
          No custom test cases added yet.
        </p>
      ) : (
        <div className="space-y-2">
          {testCases.map((tc) => (
            <div
              key={tc.id}
              className="p-3 rounded-lg bg-[#1B1B18] border border-[#302F29] space-y-1.5 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[#EAE9E3]">{tc.label}</span>
                <div className="flex items-center gap-1.5">
                  {onRunCustomCase && (
                    <button
                      type="button"
                      disabled={isRunning}
                      onClick={() => onRunCustomCase(tc)}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#9A87E8]/15 text-[#9A87E8] hover:bg-[#9A87E8]/25 text-[11px] cursor-pointer disabled:opacity-50"
                    >
                      <PlayIcon className="w-3 h-3" />
                      Run
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleRemove(tc.id)}
                    className="p-1 text-[#77766F] hover:text-[#D66B6B] cursor-pointer"
                    aria-label="Remove test case"
                  >
                    <Trash2Icon className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              {tc.input && (
                <div className="font-mono text-[11px] text-[#A09E95] bg-[#151512] p-2 rounded">
                  <span className="text-[#77766F]">stdin: </span>
                  {tc.input}
                </div>
              )}
              {tc.expectedOutput && (
                <div className="font-mono text-[11px] text-[#49B58A]">
                  <span className="text-[#77766F]">expected: </span>
                  {tc.expectedOutput}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
