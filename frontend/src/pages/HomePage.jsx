import { useEffect } from "react";
import { Link, useLocation } from "react-router";
import { useUser } from "@clerk/react";
import {
  ArrowRightIcon,
  BookOpenIcon,
  CheckCircle2Icon,
  Code2Icon,
  CpuIcon,
  LineChartIcon,
  MessageSquareIcon,
  PlayIcon,
  ShieldCheckIcon,
  TerminalIcon,
  UsersIcon,
  VideoIcon,
} from "lucide-react";
import AppNavbar from "../components/Navbar/AppNavbar";
import Footer from "../components/Footer/Footer";
import { Button } from "../components/ui/Button";
import { DifficultyBadge, StatusBadge, TopicTag } from "../components/ui/Badge";

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Select a Problem or Room",
    desc: "Pick from curated DSA problems for solo practice or open a 1-on-1 interview room.",
  },
  {
    step: "02",
    title: "Write & Execute Code",
    desc: "Code in JavaScript, Python, or Java inside Monaco Editor with real Judge0 execution.",
  },
  {
    step: "03",
    title: "Practice Live with a Partner",
    desc: "Connect over low-latency Stream video and in-session chat for realistic mock rounds.",
  },
  {
    step: "04",
    title: "Review & Track Progress",
    desc: "Request structured Gemini code reviews and track solved problems across topics.",
  },
];

const HIGHLIGHTS = [
  {
    icon: Code2Icon,
    title: "Monaco Coding Workspace",
    desc: "Syntax highlighting, persistent cloud drafts with debounced autosave, and instant reset.",
  },
  {
    icon: TerminalIcon,
    title: "Judge0 CE Execution",
    desc: "Run sample test cases or submit solutions across JavaScript, Python, and Java.",
  },
  {
    icon: VideoIcon,
    title: "1-on-1 Video & Chat",
    desc: "Dedicated two-person rooms powered by Stream Video and Stream Chat SDKs.",
  },
  {
    icon: CpuIcon,
    title: "Gemini Code Review",
    desc: "On-demand structured feedback covering correctness, complexity, bugs, and edge cases.",
  },
  {
    icon: LineChartIcon,
    title: "Authentic Progress Tracking",
    desc: "Real statistics computed from your verified submissions, drafts, and completed sessions.",
  },
  {
    icon: ShieldCheckIcon,
    title: "Developer-First Security",
    desc: "Clerk authentication, protected API routes, and server-side AI & execution proxies.",
  },
];

export default function HomePage() {
  const { isSignedIn } = useUser();
  const { hash } = useLocation();

  useEffect(() => {
    if (hash !== "#hero") return;
    document.getElementById("hero")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [hash]);

  return (
    <div className="min-h-screen bg-[#11110F] text-[#EAE9E3] flex flex-col">
      <AppNavbar />

      <main className="flex-1">
        {/* ── Hero ── */}
        <section id="hero" className="border-b border-[#302F29] scroll-mt-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 pb-20 lg:pt-20 lg:pb-24">
            <div className="max-w-3xl">
              <StatusBadge variant="accent">Practice · Sessions · Improve</StatusBadge>

              <h1 className="mt-6 text-3xl sm:text-5xl font-semibold tracking-tight text-[#EAE9E3] leading-[1.12]">
                Focused technical interview preparation, built for working developers.
              </h1>

              <p className="mt-5 text-base sm:text-lg text-[#A09E95] leading-relaxed max-w-2xl">
                Practice algorithmic problems in a persistent coding workspace, run live
                two-person mock interviews over video and chat, and review your solutions with
                structured complexity and edge-case feedback.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link to={isSignedIn ? "/problems" : "/sign-up"}>
                  <Button variant="primary" size="lg">
                    Start Practicing
                    <ArrowRightIcon className="w-4 h-4" />
                  </Button>
                </Link>
                <Link to="/demo">
                  <Button variant="secondary" size="lg">
                    <PlayIcon className="w-4 h-4 text-[#C49A65]" />
                    Explore Demo
                  </Button>
                </Link>
                <Link to="/docs">
                  <Button variant="ghost" size="lg">
                    <BookOpenIcon className="w-4 h-4 text-[#9A87E8]" />
                    Docs
                  </Button>
                </Link>
              </div>
            </div>

            {/* ── Real Component Product Preview ── */}
            <div className="mt-14 bg-[#151512] border border-[#302F29] rounded-xl overflow-hidden">
              <div className="px-4 py-3 bg-[#1B1B18] border-b border-[#302F29] flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#302F29]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#302F29]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#302F29]" />
                  <span className="ml-2 text-xs font-mono text-[#77766F]">
                    workspace / two-sum
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge variant="success">
                    <CheckCircle2Icon className="w-3 h-3" />
                    Draft saved
                  </StatusBadge>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#302F29]">
                {/* Left preview: Problem */}
                <div className="lg:col-span-4 p-5 bg-[#151512] space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold text-[#EAE9E3]">Two Sum</h2>
                    <DifficultyBadge difficulty="Easy" />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <TopicTag>Arrays</TopicTag>
                    <TopicTag>Hash Tables</TopicTag>
                  </div>
                  <p className="text-xs text-[#A09E95] leading-relaxed">
                    Given an array of integers <code className="text-[#EAE9E3]">nums</code> and an
                    integer <code className="text-[#EAE9E3]">target</code>, return indices of the
                    two numbers in the array such that they add up to target.
                  </p>
                  <div className="p-3 rounded-lg bg-[#1B1B18] border border-[#302F29] font-mono text-[11px] text-[#A09E95] space-y-1">
                    <div>
                      <span className="text-[#77766F]">Input: </span>nums = [2,7,11,15], target = 9
                    </div>
                    <div>
                      <span className="text-[#77766F]">Output: </span>
                      <span className="text-[#49B58A]">[0,1]</span>
                    </div>
                  </div>
                </div>

                {/* Center preview: Code & Execution */}
                <div className="lg:col-span-5 p-5 bg-[#11110F] flex flex-col justify-between gap-4">
                  <pre className="font-mono text-xs leading-6 text-[#EAE9E3] overflow-x-auto">
{`function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
}`}
                  </pre>
                  <div className="p-3 rounded-lg bg-[#1B1B18] border border-[#302F29] flex items-center justify-between text-xs">
                    <div className="font-mono text-[#49B58A]">
                      Sample tests: [0,1] · [1,2] · [0,1]
                    </div>
                    <span className="text-[#77766F]">Judge0 CE</span>
                  </div>
                </div>

                {/* Right preview: AI Review Dimensions */}
                <div className="lg:col-span-3 p-5 bg-[#151512] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#EAE9E3]">
                      Gemini Code Review
                    </span>
                    <span className="text-xs font-mono font-semibold text-[#9A87E8]">9/10</span>
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="p-2.5 rounded-lg bg-[#1B1B18] border border-[#302F29]">
                      <div className="text-[#77766F] text-[10px] uppercase tracking-wider">
                        Time / Space
                      </div>
                      <div className="font-mono text-[#EAE9E3] mt-0.5">O(n) time · O(n) space</div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[#1B1B18] border border-[#302F29]">
                      <div className="text-[#77766F] text-[10px] uppercase tracking-wider">
                        Correctness
                      </div>
                      <div className="text-[#A09E95] mt-0.5 leading-snug">
                        Single-pass lookup prevents reusing the same index.
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Three Pillars ── */}
        <section className="border-b border-[#302F29] bg-[#151512]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-20 space-y-12">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#C49A65]">
                Core Workflows
              </p>
              <h2 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-[#EAE9E3]">
                Three integrated pillars for end-to-end readiness
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Pillar 1: Practice */}
              <div className="bg-[#1B1B18] border border-[#302F29] rounded-xl p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-[#9A87E8]">01 / PRACTICE</span>
                    <Code2Icon className="w-4 h-4 text-[#9A87E8]" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-[#EAE9E3]">
                    Individual Coding Practice
                  </h3>
                  <p className="mt-2 text-sm text-[#A09E95] leading-relaxed">
                    Solve DSA problems in JavaScript, Python, or Java with Monaco Editor,
                    debounced server-side draft autosave, and clear distinction between running
                    samples and submitting solutions.
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-[#262520]">
                  <Link
                    to="/problems"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#EAE9E3] hover:text-[#9A87E8] transition-colors"
                  >
                    Browse problems <ArrowRightIcon className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              {/* Pillar 2: Sessions */}
              <div className="bg-[#1B1B18] border border-[#302F29] rounded-xl p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-[#C49A65]">02 / SESSIONS</span>
                    <UsersIcon className="w-4 h-4 text-[#C49A65]" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-[#EAE9E3]">
                    Two-Person Mock Interviews
                  </h3>
                  <p className="mt-2 text-sm text-[#A09E95] leading-relaxed">
                    Create a dedicated two-participant room with a coding prompt, share the room
                    link, and conduct live mock interviews with Stream Video calling and persistent
                    session chat.
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-[#262520]">
                  <Link
                    to="/sessions"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#EAE9E3] hover:text-[#C49A65] transition-colors"
                  >
                    Open sessions <ArrowRightIcon className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              {/* Pillar 3: Improve */}
              <div className="bg-[#1B1B18] border border-[#302F29] rounded-xl p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-[#49B58A]">03 / IMPROVE</span>
                    <MessageSquareIcon className="w-4 h-4 text-[#49B58A]" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-[#EAE9E3]">
                    Performance Feedback & History
                  </h3>
                  <p className="mt-2 text-sm text-[#A09E95] leading-relaxed">
                    Review your submission history, topic coverage, and Gemini-generated code
                    reviews evaluating correctness, complexity, code quality, and missed edge
                    cases.
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-[#262520]">
                  <Link
                    to={isSignedIn ? "/progress" : "/demo"}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#EAE9E3] hover:text-[#49B58A] transition-colors"
                  >
                    {isSignedIn ? "View your progress" : "See feedback walkthrough"}{" "}
                    <ArrowRightIcon className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── How It Works ── */}
        <section className="border-b border-[#302F29]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-20">
            <div className="max-w-2xl mb-10">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#9A87E8]">
                How It Works
              </p>
              <h2 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-[#EAE9E3]">
                From solo warm-ups to live mock rounds
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {HOW_IT_WORKS.map((item) => (
                <div
                  key={item.step}
                  className="bg-[#1B1B18] border border-[#302F29] rounded-xl p-5"
                >
                  <div className="text-xs font-mono text-[#C49A65]">{item.step}</div>
                  <h3 className="mt-3 text-sm font-semibold text-[#EAE9E3]">{item.title}</h3>
                  <p className="mt-2 text-xs text-[#A09E95] leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Feature Highlights ── */}
        <section className="bg-[#151512]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-20">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#C49A65]">
                  Platform Capabilities
                </p>
                <h2 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-[#EAE9E3]">
                  Built with real engineering tools
                </h2>
              </div>
              <Link to="/demo">
                <Button variant="secondary" size="sm">
                  Walk through the interactive demo
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {HIGHLIGHTS.map((item) => (
                <div
                  key={item.title}
                  className="bg-[#1B1B18] border border-[#302F29] rounded-xl p-5 flex items-start gap-4"
                >
                  <div className="w-9 h-9 rounded-lg bg-[#22221E] border border-[#302F29] flex items-center justify-center text-[#9A87E8] shrink-0">
                    <item.icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#EAE9E3]">{item.title}</h3>
                    <p className="mt-1.5 text-xs text-[#A09E95] leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
