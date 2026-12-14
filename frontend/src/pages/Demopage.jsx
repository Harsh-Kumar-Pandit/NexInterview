import { useState } from "react";
import { Link } from "react-router";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckCircle2Icon,
  Code2Icon,
  CpuIcon,
  InfoIcon,
  LineChartIcon,
  MessageSquareIcon,
  PlayIcon,
  RotateCcwIcon,
  VideoIcon,
} from "lucide-react";
import AppNavbar from "../components/Navbar/AppNavbar";
import Footer from "../components/Footer/Footer";
import CodeAnalyse from "../components/CodeAnalyse/CodeAnalyse";
import { Button } from "../components/ui/Button";
import { DifficultyBadge, StatusBadge, TopicTag } from "../components/ui/Badge";
import { PROBLEMS } from "../data/problems";

const DEMO_STEPS = [
  {
    id: 1,
    title: "Explore a coding problem",
    subtitle: "Inspect structured problem statements, constraints, and sample examples.",
    icon: Code2Icon,
  },
  {
    id: 2,
    title: "Write code",
    subtitle: "Draft a solution in JavaScript, Python, or Java with persistent cloud autosave.",
    icon: Code2Icon,
  },
  {
    id: 3,
    title: "Run test cases",
    subtitle: "Execute sample test cases and inspect stdout, timing, and expected output.",
    icon: PlayIcon,
  },
  {
    id: 4,
    title: "View an example AI code review",
    subtitle: "See how Gemini evaluates correctness, complexity, bugs, and edge cases.",
    icon: CpuIcon,
  },
  {
    id: 5,
    title: "Explore a mock interview",
    subtitle: "Preview the three-panel 1-on-1 Stream video, chat, and editor workspace.",
    icon: VideoIcon,
  },
  {
    id: 6,
    title: "View a sample performance report",
    subtitle: "Review how solved problems, topic progress, and AI feedback come together.",
    icon: LineChartIcon,
  },
];

const INITIAL_DEMO_CODE = `function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    if (seen.has(complement)) {
      return [seen.get(complement), i];
    }
    seen.set(nums[i], i);
  }
}`;

const SAMPLE_AI_REVIEW = {
  score: 9,
  correctness:
    "Correctly uses a single-pass hash map to locate the complement index without reusing the same element.",
  bugs: "None found",
  timeComplexity: "O(n) — Single pass over the input array with O(1) average map lookups.",
  spaceComplexity: "O(n) — Stores up to n elements in the hash map in the worst case.",
  codeQuality: "Clear variable naming, early return on match, and concise loop structure.",
  betterApproach:
    "Time and space are already optimal for an unsorted array. A two-pointer approach would require O(n log n) sorting and extra index tracking.",
  edgeCases:
    "- Negative numbers and zero values are handled properly.\n- Duplicate values (e.g. [3, 3], target = 6) are handled correctly because lookup occurs before insertion.",
  suggestions:
    "- Consider adding a fallback return `[]` if an input ever violates the guaranteed-solution constraint.",
};

export default function DemoPage() {
  const [stepIndex, setStepIndex] = useState(0);
  const [demoCode, setDemoCode] = useState(INITIAL_DEMO_CODE);
  const [simulatedRunDone, setSimulatedRunDone] = useState(false);

  const problem = PROBLEMS["two-sum"];
  const currentStep = DEMO_STEPS[stepIndex];
  const progressPct = Math.round(((stepIndex + 1) / DEMO_STEPS.length) * 100);

  const handleRestart = () => {
    setStepIndex(0);
    setDemoCode(INITIAL_DEMO_CODE);
    setSimulatedRunDone(false);
  };

  return (
    <div className="min-h-screen bg-[#11110F] text-[#EAE9E3] flex flex-col">
      <AppNavbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
        {/* Header & Simulated Notice */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <StatusBadge variant="gold">
                <InfoIcon className="w-3 h-3" />
                Simulated Walkthrough
              </StatusBadge>
              <span className="text-xs text-[#77766F]">
                No real sessions or database writes are created
              </span>
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-[#EAE9E3] mt-2">
              Interactive Product Walkthrough
            </h1>
            <p className="text-sm text-[#A09E95] mt-1">
              Step through the core NexInterview workflow from problem discovery to feedback.
            </p>
          </div>

          <Button type="button" variant="secondary" size="sm" onClick={handleRestart}>
            <RotateCcwIcon className="w-3.5 h-3.5" />
            Restart demo
          </Button>
        </div>

        {/* Progress Indicator & Stepper */}
        <div className="bg-[#1B1B18] border border-[#302F29] rounded-xl p-4 space-y-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#EAE9E3]">
              Step {stepIndex + 1} of {DEMO_STEPS.length}: {currentStep.title}
            </span>
            <span className="font-mono text-[#9A87E8]">{progressPct}%</span>
          </div>

          <div className="h-1.5 w-full rounded-full bg-[#151512] overflow-hidden border border-[#262520]">
            <div
              className="h-full bg-[#9A87E8] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {DEMO_STEPS.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStepIndex(idx)}
                className={`text-left px-3 py-2 rounded-lg border text-xs transition-colors cursor-pointer ${
                  idx === stepIndex
                    ? "bg-[#22221E] border-[#9A87E8]/50 text-[#EAE9E3]"
                    : idx < stepIndex
                      ? "bg-[#151512] border-[#302F29] text-[#49B58A]"
                      : "bg-[#151512] border-[#262520] text-[#77766F] hover:text-[#A09E95]"
                }`}
              >
                <div className="font-mono text-[10px]">0{s.id}</div>
                <div className="truncate font-medium mt-0.5">{s.title}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Step Content Stage */}
        <div className="bg-[#1B1B18] border border-[#302F29] rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 bg-[#151512] border-b border-[#302F29] flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-[#EAE9E3]">{currentStep.title}</h2>
              <p className="text-xs text-[#77766F] mt-0.5">{currentStep.subtitle}</p>
            </div>
            <StatusBadge variant="neutral">Simulated preview</StatusBadge>
          </div>

          <div className="p-5 sm:p-6">
            {stepIndex === 0 && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 space-y-4">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="text-lg font-semibold text-[#EAE9E3]">{problem.title}</h3>
                    <DifficultyBadge difficulty={problem.difficulty} />
                    {problem.topics.map((t) => (
                      <TopicTag key={t}>{t}</TopicTag>
                    ))}
                  </div>
                  <p className="text-sm text-[#A09E95] leading-relaxed">
                    {problem.description.text}
                  </p>
                  <div className="space-y-2">
                    {problem.examples.slice(0, 2).map((ex, i) => (
                      <div
                        key={i}
                        className="p-3 rounded-lg bg-[#151512] border border-[#302F29] font-mono text-xs space-y-1"
                      >
                        <div>
                          <span className="text-[#77766F]">Input: </span>
                          {ex.input}
                        </div>
                        <div className="text-[#49B58A]">
                          <span className="text-[#77766F]">Output: </span>
                          {ex.output}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="lg:col-span-5 bg-[#151512] border border-[#302F29] rounded-xl p-4 space-y-3">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-[#77766F]">
                    Constraints
                  </h4>
                  <ul className="space-y-1.5 text-xs font-mono text-[#A09E95]">
                    {problem.constraints.map((c, i) => (
                      <li key={i}>• {c}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {stepIndex === 1 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-[#A09E95]">
                  <span>Editable JavaScript Scratchpad (simulated — not saved)</span>
                  <span className="font-mono text-[#49B58A]">Draft autosave preview</span>
                </div>
                <textarea
                  value={demoCode}
                  onChange={(e) => setDemoCode(e.target.value)}
                  rows={12}
                  spellCheck={false}
                  className="w-full p-4 rounded-xl bg-[#11110F] border border-[#302F29] font-mono text-xs text-[#EAE9E3] leading-6 focus:outline-none focus:border-[#9A87E8]"
                />
              </div>
            )}

            {stepIndex === 2 && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-[#A09E95]">
                    Simulate running sample test cases against the expected output format.
                  </p>
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={() => setSimulatedRunDone(true)}
                  >
                    <PlayIcon className="w-3.5 h-3.5" />
                    Run Simulated Sample Tests
                  </Button>
                </div>

                <div className="rounded-xl bg-[#11110F] border border-[#302F29] p-4 space-y-3 font-mono text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[#77766F]">Judge0 CE Sample Output Preview</span>
                    {simulatedRunDone && (
                      <StatusBadge variant="success">
                        <CheckCircle2Icon className="w-3 h-3" />
                        Sample tests matched
                      </StatusBadge>
                    )}
                  </div>
                  <pre className="text-[#49B58A] leading-relaxed">
                    {simulatedRunDone
                      ? "[0,1]\n[1,2]\n[0,1]\n\nSimulated execution: 42ms · Sample cases verified"
                      : "Click 'Run Simulated Sample Tests' to preview sample output."}
                  </pre>
                </div>
              </div>
            )}

            {stepIndex === 3 && (
              <div className="max-w-2xl mx-auto border border-[#302F29] rounded-xl overflow-hidden">
                <CodeAnalyse review={SAMPLE_AI_REVIEW} />
              </div>
            )}

            {stepIndex === 4 && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-4 bg-[#151512] border border-[#302F29] rounded-xl p-4 space-y-2">
                  <span className="text-[11px] font-mono text-[#77766F]">LEFT PANEL</span>
                  <h3 className="text-sm font-semibold text-[#EAE9E3]">Problem Prompt</h3>
                  <p className="text-xs text-[#A09E95] leading-relaxed">
                    Host and participant view the shared problem prompt, examples, and constraints
                    side by side.
                  </p>
                </div>
                <div className="lg:col-span-4 bg-[#151512] border border-[#302F29] rounded-xl p-4 space-y-2">
                  <span className="text-[11px] font-mono text-[#77766F]">CENTER PANEL</span>
                  <h3 className="text-sm font-semibold text-[#EAE9E3]">Editor & Judge0</h3>
                  <p className="text-xs text-[#A09E95] leading-relaxed">
                    Write and execute JavaScript, Python, or Java locally while walking through
                    your solution live on call.
                  </p>
                </div>
                <div className="lg:col-span-4 bg-[#151512] border border-[#302F29] rounded-xl p-4 space-y-3">
                  <span className="text-[11px] font-mono text-[#77766F]">RIGHT PANEL</span>
                  <h3 className="text-sm font-semibold text-[#EAE9E3]">
                    Stream Video & Chat
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="h-20 rounded-lg bg-[#1B1B18] border border-[#302F29] flex items-center justify-center text-xs text-[#A09E95]">
                      Host (Video)
                    </div>
                    <div className="h-20 rounded-lg bg-[#1B1B18] border border-[#302F29] flex items-center justify-center text-xs text-[#A09E95]">
                      Partner (Video)
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[#77766F]">
                    <MessageSquareIcon className="w-3.5 h-3.5 text-[#9A87E8]" />
                    In-session Stream Chat drawer
                  </div>
                </div>
              </div>
            )}

            {stepIndex === 5 && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl bg-[#151512] border border-[#302F29]">
                    <div className="text-xs text-[#77766F]">Sample Solved</div>
                    <div className="text-xl font-mono font-semibold text-[#49B58A] mt-1">
                      4 / 7
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-[#151512] border border-[#302F29]">
                    <div className="text-xs text-[#77766F]">Sample AI Score</div>
                    <div className="text-xl font-mono font-semibold text-[#9A87E8] mt-1">
                      9 / 10
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-[#151512] border border-[#302F29]">
                    <div className="text-xs text-[#77766F]">Sample Mock Rounds</div>
                    <div className="text-xl font-mono font-semibold text-[#C49A65] mt-1">
                      2 completed
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#151512] border border-[#302F29] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-semibold text-[#EAE9E3]">
                      Ready to start with your real workspace?
                    </h3>
                    <p className="text-xs text-[#A09E95] mt-1">
                      All statistics in your Dashboard and Progress pages are computed exclusively
                      from your actual runs, submissions, and sessions.
                    </p>
                  </div>
                  <Link to="/problems">
                    <Button variant="primary" size="md">
                      Start Practicing
                      <ArrowRightIcon className="w-4 h-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Stepper Footer */}
          <div className="px-5 py-3.5 bg-[#151512] border-t border-[#302F29] flex items-center justify-between">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={stepIndex === 0}
              onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
            >
              <ArrowLeftIcon className="w-3.5 h-3.5" />
              Previous
            </Button>

            {stepIndex < DEMO_STEPS.length - 1 ? (
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => setStepIndex((i) => Math.min(DEMO_STEPS.length - 1, i + 1))}
              >
                Next
                <ArrowRightIcon className="w-3.5 h-3.5" />
              </Button>
            ) : (
              <Link to="/problems">
                <Button variant="primary" size="sm">
                  Go to Practice
                  <ArrowRightIcon className="w-3.5 h-3.5" />
                </Button>
              </Link>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
