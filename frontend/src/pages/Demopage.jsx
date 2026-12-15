import { useRef, useState } from "react";
import { Link } from "react-router";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BookOpenIcon,
  CheckCircle2Icon,
  Code2Icon,
  CpuIcon,
  FilmIcon,
  InfoIcon,
  LayersIcon,
  LineChartIcon,
  MessageSquareIcon,
  MicIcon,
  PlayIcon,
  RotateCcwIcon,
  ShieldCheckIcon,
  SparklesIcon,
  TerminalIcon,
  UsersIcon,
  VideoIcon,
} from "lucide-react";
import AppNavbar from "../components/Navbar/AppNavbar";
import Footer from "../components/Footer/Footer";
import CodeAnalyse from "../components/CodeAnalyse/CodeAnalyse";
import { Button } from "../components/ui/Button";
import { DifficultyBadge, StatusBadge, TopicTag } from "../components/ui/Badge";
import { DSA_CATEGORIES, PROBLEMS } from "../data/problems";

const DEMO_STEPS = [
  {
    id: 1,
    title: "Pick a Problem",
    subtitle: "Browse 100 curated problems across 12 DSA categories.",
    icon: Code2Icon,
  },
  {
    id: 2,
    title: "Write Code",
    subtitle: "Code in JavaScript, Python, or Java with cloud autosave.",
    icon: TerminalIcon,
  },
  {
    id: 3,
    title: "Run & Submit",
    subtitle: "Validate sample tests & backend-private hidden suites.",
    icon: PlayIcon,
  },
  {
    id: 4,
    title: "AI Code Review",
    subtitle: "Get structured complexity, edge-case, and quality feedback.",
    icon: CpuIcon,
  },
  {
    id: 5,
    title: "Live Interview",
    subtitle: "Collaborate in real time with Yjs, Video, or AI Resume Mock.",
    icon: VideoIcon,
  },
  {
    id: 6,
    title: "Track Progress",
    subtitle: "Review verified solved stats and interview scorecards.",
    icon: LineChartIcon,
  },
];

const DEMO_CODE_BY_LANG = {
  javascript: `function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    if (seen.has(complement)) {
      return [seen.get(complement), i];
    }
    seen.set(nums[i], i);
  }
  return [];
}`,
  python: `def twoSum(nums, target):
    seen = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in seen:
            return [seen[complement], i]
        seen[num] = i
    return []`,
  java: `public static int[] twoSum(int[] nums, int target) {
    Map<Integer, Integer> seen = new HashMap<>();
    for (int i = 0; i < nums.length; i++) {
        int complement = target - nums[i];
        if (seen.containsKey(complement)) {
            return new int[]{seen.get(complement), i};
        }
        seen.put(nums[i], i);
    }
    return new int[0];
}`,
};

const SAMPLE_AI_REVIEW = {
  score: 9,
  correctness:
    "Correctly uses a single-pass hash map to locate the complement index without reusing the same index.",
  bugs: "None found",
  timeComplexity: "O(n) — Linear scan with constant-time average map lookups.",
  spaceComplexity: "O(n) — Stores up to n seen numbers in the map.",
  codeQuality: "Clear naming, early return on match, and concise loop bounds.",
  betterApproach:
    "Time and space are already optimal for an unsorted array; sorting + two pointers would take O(n log n).",
  edgeCases:
    "- Handles negative integers and zeros accurately.\n- Handles duplicates (e.g. [3, 3], target = 6) safely by checking before inserting.",
  suggestions:
    "- Keep explicit fallback return at the end for strict type safety.",
};

export default function DemoPage() {
  const walkthroughRef = useRef(null);
  const videoRef = useRef(null);

  const [stepIndex, setStepIndex] = useState(0);
  const [demoLang, setDemoLang] = useState("javascript");
  const [demoCode, setDemoCode] = useState(DEMO_CODE_BY_LANG.javascript);
  const [runMode, setRunMode] = useState(null); // null | "run" | "submit"

  const problem = PROBLEMS["two-sum"];
  const currentStep = DEMO_STEPS[stepIndex];
  const progressPct = Math.round(((stepIndex + 1) / DEMO_STEPS.length) * 100);

  const handleLangSwitch = (lang) => {
    setDemoLang(lang);
    setDemoCode(DEMO_CODE_BY_LANG[lang]);
  };

  const handleRestart = () => {
    setStepIndex(0);
    setDemoLang("javascript");
    setDemoCode(DEMO_CODE_BY_LANG.javascript);
    setRunMode(null);
  };

  const scrollToSteps = () => {
    walkthroughRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="min-h-screen bg-[#11110F] text-[#EAE9E3] flex flex-col">
      <AppNavbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
        {/* Hero Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <StatusBadge variant="gold">
                <InfoIcon className="w-3 h-3" />
                Guided Product Demo
              </StatusBadge>
              <span className="text-xs text-[#77766F]">
                Simulated sandbox — no account or database writes required
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#EAE9E3] mt-2">
              See NexInterview in Action
            </h1>
            <p className="text-sm text-[#A09E95] mt-1 max-w-2xl">
              Watch how candidates and interviewers code together in real time, then click through the
              6-step interactive workflow below.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Button type="button" variant="secondary" size="sm" onClick={scrollToSteps}>
              <LayersIcon className="w-3.5 h-3.5 text-[#9A87E8]" />
              Interactive Steps
            </Button>
            <Link to="/docs">
              <Button type="button" variant="secondary" size="sm">
                <BookOpenIcon className="w-3.5 h-3.5 text-[#C49A65]" />
                Read Docs
              </Button>
            </Link>
          </div>
        </div>

        {/* Video Showcase Card */}
        <section className="rounded-2xl bg-[#1B1B18] border border-[#302F29] overflow-hidden">
          <div className="px-4 sm:px-5 py-3 bg-[#151512] border-b border-[#302F29] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#D66B6B]/70" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#D5A64D]/70" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#49B58A]/70" />
              </div>
              <span className="text-xs font-mono text-[#A09E95] inline-flex items-center gap-1.5 ml-1">
                <FilmIcon className="w-3.5 h-3.5 text-[#9A87E8]" />
                NexInterview.mp4 · Live Collaborative Session Preview
              </span>
            </div>

            <StatusBadge variant="accent">
              <VideoIcon className="w-3 h-3" />
              Yjs + Stream Video + Judge0
            </StatusBadge>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Video Player */}
            <div className="lg:col-span-8 bg-[#11110F] flex items-center justify-center border-b lg:border-b-0 lg:border-r border-[#302F29]">
              <video
                ref={videoRef}
                src="/NexInterview.mp4"
                poster="/Thumbnail.png"
                controls
                playsInline
                preload="metadata"
                className="w-full aspect-video object-cover bg-[#11110F]"
              >
                Your browser does not support embedded video playback.
              </video>
            </div>

            {/* Plain-English Breakdown Beside the Video */}
            <div className="lg:col-span-4 p-5 bg-[#1B1B18] flex flex-col justify-between gap-5">
              <div className="space-y-4">
                <div>
                  <p className="text-[11px] font-mono uppercase tracking-wider text-[#C49A65]">
                    Inside the Room
                  </p>
                  <h2 className="text-base font-semibold text-[#EAE9E3] mt-1">
                    One workspace for everything
                  </h2>
                  <p className="text-xs text-[#A09E95] mt-1 leading-relaxed">
                    Instead of juggling separate docs, editors, and calls, both participants share one
                    synchronized environment.
                  </p>
                </div>

                <div className="space-y-2.5">
                  <div className="p-3 rounded-xl bg-[#151512] border border-[#302F29] flex items-start gap-2.5">
                    <Code2Icon className="w-4 h-4 text-[#9A87E8] shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-semibold text-[#EAE9E3]">
                        Shared Monaco + Yjs Cursors
                      </div>
                      <p className="text-[11px] text-[#A09E95] mt-0.5 leading-relaxed">
                        Conflict-free real-time editing with distinct cursor colors per participant.
                      </p>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-[#151512] border border-[#302F29] flex items-start gap-2.5">
                    <VideoIcon className="w-4 h-4 text-[#49B58A] shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-semibold text-[#EAE9E3]">
                        HD Video, Chat & Rounds
                      </div>
                      <p className="text-[11px] text-[#A09E95] mt-0.5 leading-relaxed">
                        Stream Video + Chat alongside timed HR, DSA, Technical, and Project rounds.
                      </p>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-[#151512] border border-[#302F29] flex items-start gap-2.5">
                    <ShieldCheckIcon className="w-4 h-4 text-[#C49A65] shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-semibold text-[#EAE9E3]">
                        Judge0 + Structured Reports
                      </div>
                      <p className="text-[11px] text-[#A09E95] mt-0.5 leading-relaxed">
                        Run sample cases live, validate hidden cases on submit, and save evaluation scorecards.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-[#302F29] flex flex-wrap gap-2">
                <Link to="/problems" className="flex-1">
                  <Button variant="primary" size="sm" className="w-full">
                    Try Practice Now
                    <ArrowRightIcon className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive 6-Step Walkthrough */}
        <section ref={walkthroughRef} className="space-y-5 scroll-mt-20">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-[#EAE9E3]">
                6-Step Interactive Walkthrough
              </h2>
              <p className="text-xs text-[#A09E95] mt-0.5">
                Click any step card or use Next / Previous to explore each part of NexInterview.
              </p>
            </div>
            <Button type="button" variant="secondary" size="sm" onClick={handleRestart}>
              <RotateCcwIcon className="w-3.5 h-3.5" />
              Restart steps
            </Button>
          </div>

          {/* Progress Bar + Step Selector */}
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
              {DEMO_STEPS.map((s, idx) => {
                const Icon = s.icon;
                const active = idx === stepIndex;
                const completed = idx < stepIndex;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setStepIndex(idx)}
                    className={`text-left px-3 py-2.5 rounded-xl border text-xs transition-colors cursor-pointer ${
                      active
                        ? "bg-[#22221E] border-[#9A87E8]/60 text-[#EAE9E3]"
                        : completed
                          ? "bg-[#151512] border-[#49B58A]/35 text-[#49B58A]"
                          : "bg-[#151512] border-[#262520] text-[#77766F] hover:text-[#A09E95]"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px]">0{s.id}</span>
                      <Icon className="w-3.5 h-3.5 opacity-80" />
                    </div>
                    <div className="truncate font-medium mt-1">{s.title}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step Stage */}
          <div className="bg-[#1B1B18] border border-[#302F29] rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 bg-[#151512] border-b border-[#302F29] flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-[#EAE9E3]">{currentStep.title}</h3>
                <p className="text-xs text-[#77766F] mt-0.5">{currentStep.subtitle}</p>
              </div>
              <StatusBadge variant="neutral">Simulated preview</StatusBadge>
            </div>

            <div className="p-5 sm:p-6">
              {/* STEP 1: Problem Discovery */}
              {stepIndex === 0 && (
                <div className="space-y-5">
                  <div className="flex flex-wrap gap-1.5">
                    {DSA_CATEGORIES.slice(0, 8).map((cat, idx) => (
                      <span
                        key={cat}
                        className={`px-2.5 py-1 rounded-lg text-[11px] border ${
                          idx === 0
                            ? "bg-[#9A87E8]/15 text-[#9A87E8] border-[#9A87E8]/40"
                            : "bg-[#151512] text-[#A09E95] border-[#302F29]"
                        }`}
                      >
                        {cat}
                      </span>
                    ))}
                    <span className="px-2.5 py-1 rounded-lg text-[11px] bg-[#151512] text-[#77766F] border border-[#302F29]">
                      +4 more (100 curated problems)
                    </span>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                    <div className="lg:col-span-7 space-y-4">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="text-xs font-mono text-[#77766F]">#01</span>
                        <h4 className="text-lg font-semibold text-[#EAE9E3]">{problem.title}</h4>
                        <DifficultyBadge difficulty={problem.difficulty} />
                        {problem.topics.map((t) => (
                          <TopicTag key={t}>{t}</TopicTag>
                        ))}
                      </div>
                      <p className="text-sm text-[#A09E95] leading-relaxed">
                        {problem.description.text}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {problem.examples.slice(0, 2).map((ex, i) => (
                          <div
                            key={i}
                            className="p-3 rounded-lg bg-[#151512] border border-[#302F29] font-mono text-xs space-y-1"
                          >
                            <div className="text-[10px] text-[#77766F] uppercase">
                              Example {i + 1}
                            </div>
                            <div className="text-[#EAE9E3]">Input: {ex.input}</div>
                            <div className="text-[#49B58A]">Output: {ex.output}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="lg:col-span-5 bg-[#151512] border border-[#302F29] rounded-xl p-4 space-y-3">
                      <h5 className="text-xs font-semibold uppercase tracking-wider text-[#77766F]">
                        Constraints & Editorial Hints
                      </h5>
                      <ul className="space-y-1.5 text-xs font-mono text-[#A09E95]">
                        {problem.constraints.map((c, i) => (
                          <li key={i}>• {c}</li>
                        ))}
                      </ul>
                      <div className="pt-3 border-t border-[#262520] text-xs text-[#A09E95]">
                        <span className="text-[#C49A65] font-medium">Hint: </span>
                        {problem.hints?.[1] || problem.hints?.[0]}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: Multi-language Editor & Autosave */}
              {stepIndex === 1 && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-1.5">
                      {[
                        { id: "javascript", label: "JavaScript" },
                        { id: "python", label: "Python" },
                        { id: "java", label: "Java" },
                      ].map((l) => (
                        <button
                          key={l.id}
                          type="button"
                          onClick={() => handleLangSwitch(l.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer transition-colors ${
                            demoLang === l.id
                              ? "bg-[#9A87E8]/15 text-[#9A87E8] border-[#9A87E8]/40"
                              : "bg-[#151512] text-[#A09E95] border-[#302F29] hover:text-[#EAE9E3]"
                          }`}
                        >
                          {l.label}
                        </button>
                      ))}
                    </div>

                    <StatusBadge variant="success">
                      <CheckCircle2Icon className="w-3 h-3" />
                      Simulated cloud draft saved
                    </StatusBadge>
                  </div>

                  <textarea
                    value={demoCode}
                    onChange={(e) => setDemoCode(e.target.value)}
                    rows={11}
                    spellCheck={false}
                    className="w-full p-4 rounded-xl bg-[#11110F] border border-[#302F29] font-mono text-xs text-[#EAE9E3] leading-6 focus:outline-none focus:border-[#9A87E8]"
                  />
                  <p className="text-[11px] text-[#77766F]">
                    In the real workspace, edits autosave to MongoDB after ~1.5s of inactivity per
                    user + problem + language.
                  </p>
                </div>
              )}

              {/* STEP 3: Run vs Submit (Public + Hidden Tests) */}
              {stepIndex === 2 && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-[#A09E95]">
                      Compare quick sample <strong className="text-[#EAE9E3]">Run</strong> vs
                      official <strong className="text-[#EAE9E3]">Submit</strong> (which validates
                      hidden test cases securely on the backend).
                    </p>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => setRunMode("run")}
                      >
                        <PlayIcon className="w-3.5 h-3.5 text-[#C49A65]" />
                        Simulate Run
                      </Button>
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        onClick={() => setRunMode("submit")}
                      >
                        <CheckCircle2Icon className="w-3.5 h-3.5" />
                        Simulate Submit
                      </Button>
                    </div>
                  </div>

                  <div className="rounded-xl bg-[#11110F] border border-[#302F29] p-4 space-y-3 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[#77766F]">
                        Judge0 CE Execution Preview
                      </span>
                      {runMode === "run" && (
                        <StatusBadge variant="success">
                          <CheckCircle2Icon className="w-3 h-3" />
                          Sample cases matched (38ms)
                        </StatusBadge>
                      )}
                      {runMode === "submit" && (
                        <StatusBadge variant="success">
                          <CheckCircle2Icon className="w-3 h-3" />
                          2/2 public · 3/3 hidden passed (44ms)
                        </StatusBadge>
                      )}
                    </div>

                    {!runMode ? (
                      <p className="font-mono text-[#77766F] py-3">
                        Click "Simulate Run" or "Simulate Submit" above to inspect test verification.
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 font-mono">
                        <div className="rounded-lg bg-[#49B58A]/5 border border-[#49B58A]/30 p-3 space-y-1">
                          <div className="font-sans font-semibold text-[#49B58A]">
                            Public Case #1 · Passed
                          </div>
                          <div className="text-[#A09E95]">In: nums=[2,7,11,15], target=9</div>
                          <div className="text-[#EAE9E3]">Output: [0,1]</div>
                        </div>
                        <div className="rounded-lg bg-[#49B58A]/5 border border-[#49B58A]/30 p-3 space-y-1">
                          <div className="font-sans font-semibold text-[#49B58A]">
                            Public Case #2 · Passed
                          </div>
                          <div className="text-[#A09E95]">In: nums=[3,2,4], target=6</div>
                          <div className="text-[#EAE9E3]">Output: [1,2]</div>
                        </div>
                        {runMode === "submit" && (
                          <div className="sm:col-span-2 rounded-lg bg-[#9A87E8]/10 border border-[#9A87E8]/35 p-3 font-sans text-[#EAE9E3] flex items-center justify-between gap-2">
                            <span>
                              Hidden Test Suite Verified on Server: <strong>3 / 3 passed</strong>
                            </span>
                            <span className="text-[11px] font-mono text-[#9A87E8]">
                              Hidden inputs stay private
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* STEP 4: AI Code Review */}
              {stepIndex === 3 && (
                <div className="max-w-2xl mx-auto border border-[#302F29] rounded-xl overflow-hidden">
                  <CodeAnalyse review={SAMPLE_AI_REVIEW} />
                </div>
              )}

              {/* STEP 5: Live Interview Room & AI Resume */}
              {stepIndex === 4 && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  <div className="lg:col-span-8 bg-[#151512] border border-[#302F29] rounded-xl p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#EAE9E3] inline-flex items-center gap-1.5">
                        <UsersIcon className="w-3.5 h-3.5 text-[#9A87E8]" />
                        2-Person Live Collaborative Room
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#9A87E8]/15 text-[#9A87E8]">
                          Host (Violet Cursor)
                        </span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#49B58A]/15 text-[#49B58A]">
                          Candidate (Green Cursor)
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                      <div className="p-3 rounded-lg bg-[#1B1B18] border border-[#302F29] space-y-1">
                        <div className="text-[10px] font-mono text-[#77766F]">LEFT PANEL</div>
                        <div className="font-medium text-[#EAE9E3]">Rounds & Prompt</div>
                        <p className="text-[11px] text-[#A09E95]">
                          Switch HR, DSA, Technical & Project rounds with live timer & question
                          controls.
                        </p>
                      </div>
                      <div className="p-3 rounded-lg bg-[#1B1B18] border border-[#302F29] space-y-1">
                        <div className="text-[10px] font-mono text-[#77766F]">CENTER PANEL</div>
                        <div className="font-medium text-[#EAE9E3]">Yjs Shared Editor</div>
                        <p className="text-[11px] text-[#A09E95]">
                          CRDT conflict-free code editing + shared Judge0 output panel.
                        </p>
                      </div>
                      <div className="p-3 rounded-lg bg-[#1B1B18] border border-[#302F29] space-y-1">
                        <div className="text-[10px] font-mono text-[#77766F]">RIGHT PANEL</div>
                        <div className="font-medium text-[#EAE9E3]">Stream Video & Chat</div>
                        <p className="text-[11px] text-[#A09E95]">
                          HD call tiles, live text chat, private interviewer notes & rubric.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-4 bg-[#151512] border border-[#302F29] rounded-xl p-4 flex flex-col justify-between space-y-3">
                    <div className="space-y-2">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-[#C49A65] inline-flex items-center gap-1">
                        <SparklesIcon className="w-3 h-3" />
                        AI Resume Mock Mode
                      </span>
                      <h4 className="text-sm font-semibold text-[#EAE9E3]">
                        Voice + Resume Grounded
                      </h4>
                      <p className="text-xs text-[#A09E95] leading-relaxed">
                        Upload a PDF resume, answer tailored questions using voice-to-text or typing,
                        and earn your 0–100 interview report. New accounts include 2 free trials.
                      </p>
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-[#49B58A]">
                      <MicIcon className="w-3.5 h-3.5" />
                      Live editable Speech-to-Text transcript
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 6: Progress & Reports */}
              {stepIndex === 5 && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="p-4 rounded-xl bg-[#151512] border border-[#302F29]">
                      <div className="text-xs text-[#77766F]">Sample DSA Solved</div>
                      <div className="text-xl font-mono font-semibold text-[#49B58A] mt-1">
                        24 / 101
                      </div>
                      <div className="text-[11px] text-[#77766F] mt-1">Across 12 topics</div>
                    </div>
                    <div className="p-4 rounded-xl bg-[#151512] border border-[#302F29]">
                      <div className="text-xs text-[#77766F]">Sample AI Review Score</div>
                      <div className="text-xl font-mono font-semibold text-[#9A87E8] mt-1">
                        9 / 10
                      </div>
                      <div className="text-[11px] text-[#77766F] mt-1">
                        Time & space verified
                      </div>
                    </div>
                    <div className="p-4 rounded-xl bg-[#151512] border border-[#302F29]">
                      <div className="text-xs text-[#77766F]">Sample Evaluations</div>
                      <div className="text-xl font-mono font-semibold text-[#C49A65] mt-1">
                        3 reports saved
                      </div>
                      <div className="text-[11px] text-[#77766F] mt-1">
                        6 evaluation dimensions
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-[#151512] border border-[#302F29] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h4 className="text-sm font-semibold text-[#EAE9E3]">
                        Ready to try it with your real workspace?
                      </h4>
                      <p className="text-xs text-[#A09E95] mt-1">
                        Dashboard metrics, drafts, and interview scorecards are built strictly from
                        your real runs, submissions, and saved answers.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      <Link to="/docs">
                        <Button variant="secondary" size="md">
                          <BookOpenIcon className="w-4 h-4 text-[#C49A65]" />
                          Read Docs
                        </Button>
                      </Link>
                      <Link to="/problems">
                        <Button variant="primary" size="md">
                          Start Practicing
                          <ArrowRightIcon className="w-4 h-4" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Footer Navigation */}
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
                  Next Step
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
        </section>
      </main>

      <Footer />
    </div>
  );
}
