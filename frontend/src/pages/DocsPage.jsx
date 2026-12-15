import { Link } from "react-router";
import {
  ArrowRightIcon,
  BookOpenIcon,
  CheckCircle2Icon,
  Code2Icon,
  CpuIcon,
  HelpCircleIcon,
  LayersIcon,
  MicIcon,
  PlayIcon,
  ShieldCheckIcon,
  TerminalIcon,
  UsersIcon,
  VideoIcon,
} from "lucide-react";
import AppNavbar from "../components/Navbar/AppNavbar";
import Footer from "../components/Footer/Footer";
import { Button } from "../components/ui/Button";
import { StatusBadge } from "../components/ui/Badge";
import { DSA_CATEGORIES } from "../data/problems";

const DOC_SECTIONS = [
  { id: "overview", label: "Overview & Pillars" },
  { id: "dsa-practice", label: "100-Problem DSA Bank" },
  { id: "hr-tech", label: "HR & Technical Practice" },
  { id: "live-sessions", label: "Live 2-Person Rooms" },
  { id: "ai-resume", label: "AI Resume & Tokens" },
  { id: "evaluation", label: "6 Evaluation Dimensions" },
  { id: "faq", label: "FAQ & Troubleshooting" },
];

const EVALUATION_DIMENSIONS = [
  {
    name: "Problem Understanding",
    desc: "Clarifying constraints, edge cases, input formats, and expected outputs before coding.",
  },
  {
    name: "Approach Selection",
    desc: "Choosing appropriate data structures, algorithms, and trade-offs rather than brute force.",
  },
  {
    name: "Code Quality & Readability",
    desc: "Modular helpers, clean naming, clear control flow, and maintainable code hygiene.",
  },
  {
    name: "Correctness & Edge Cases",
    desc: "Passing public sample tests and hidden backend boundary suites without subtle bugs.",
  },
  {
    name: "Complexity Analysis",
    desc: "Accurately reasoning about Big-O time and auxiliary space complexity.",
  },
  {
    name: "Communication & Follow-ups",
    desc: "Explaining reasoning clearly during the session and handling interviewer follow-up prompts.",
  },
];

const FAQ_ITEMS = [
  {
    q: "What is the difference between Run and Submit in DSA Practice?",
    a: "Run executes your code on Judge0 CE against the visible sample test cases (or a custom stdin case) and logs a run attempt. Submit sends your solution to the backend, where Judge0 CE validates both the public examples and private hidden test cases before marking a problem as solved.",
  },
  {
    q: "Where do hidden test cases live?",
    a: "Hidden test cases remain stored strictly on the backend (`select: false` in MongoDB) and are never sent to the browser. You see how many hidden cases passed or failed without leaking private inputs.",
  },
  {
    q: "How does collaborative coding stay in sync during Sessions?",
    a: "Live rooms use Yjs CRDT updates over authenticated Socket.IO connections, keeping editor contents, remote colored cursors, typing indicators, selected language, and Judge0 execution snapshots in sync for both participants.",
  },
  {
    q: "How do the 2 free AI Resume interviews work?",
    a: "Every registered account gets 2 free completed AI Resume Mock Interviews. A free credit or token is only consumed once an interview finishes cleanly and its final report is saved; upload errors or generation failures are never charged.",
  },
];

export default function DocsPage() {
  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="min-h-screen bg-[#11110F] text-[#EAE9E3] flex flex-col">
      <AppNavbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {/* Top Banner */}
        <div className="bg-[#1B1B18] border border-[#302F29] rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8">
          <div className="space-y-2 max-w-2xl">
            <StatusBadge variant="accent">
              <BookOpenIcon className="w-3 h-3" />
              Platform Documentation
            </StatusBadge>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#EAE9E3]">
              How NexInterview Works
            </h1>
            <p className="text-sm text-[#A09E95] leading-relaxed">
              A complete guide to practicing the 100-problem DSA bank, preparing HR & technical
              fundamentals, running live two-person mock interviews, and using the AI Resume
              Interviewer.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link to="/demo">
              <Button variant="secondary" size="md">
                <PlayIcon className="w-4 h-4 text-[#C49A65]" />
                Watch Demo
              </Button>
            </Link>
            <Link to="/problems">
              <Button variant="primary" size="md">
                Open Practice
                <ArrowRightIcon className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Mobile Quick-Jump Pills */}
        <div className="flex lg:hidden flex-wrap gap-1.5 mb-6">
          {DOC_SECTIONS.map((sec) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => scrollToSection(sec.id)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#1B1B18] border border-[#302F29] text-[#A09E95] hover:text-[#EAE9E3] cursor-pointer"
            >
              {sec.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Sticky Desktop Table of Contents */}
          <aside className="hidden lg:block lg:col-span-3 sticky top-24 bg-[#1B1B18] border border-[#302F29] rounded-xl p-4 space-y-2">
            <div className="text-[11px] font-mono uppercase tracking-wider text-[#77766F] px-2 pb-1">
              Contents
            </div>
            {DOC_SECTIONS.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => scrollToSection(sec.id)}
                className="w-full text-left px-2.5 py-2 rounded-lg text-xs font-medium text-[#A09E95] hover:text-[#EAE9E3] hover:bg-[#22221E] transition-colors cursor-pointer"
              >
                {sec.label}
              </button>
            ))}
          </aside>

          {/* Documentation Body */}
          <div className="lg:col-span-9 space-y-8">
            {/* Section 1: Overview */}
            <section
              id="overview"
              className="scroll-mt-20 bg-[#1B1B18] border border-[#302F29] rounded-xl p-6 space-y-4"
            >
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#C49A65]">
                <LayersIcon className="w-4 h-4" />
                01 · Platform Overview
              </div>
              <h2 className="text-xl font-semibold text-[#EAE9E3]">
                Three Core Preparation Pillars
              </h2>
              <p className="text-sm text-[#A09E95] leading-relaxed">
                NexInterview combines solo problem-solving, peer-to-peer mock interviews, and
                AI-assisted feedback in one unified warm-charcoal workspace powered by React 19,
                Monaco Editor, Judge0 CE, Yjs + Socket.IO, Stream Video/Chat, MongoDB, Clerk, and
                Gemini.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="p-4 rounded-xl bg-[#151512] border border-[#302F29] space-y-1.5">
                  <div className="text-xs font-mono text-[#9A87E8]">01. PRACTICE</div>
                  <div className="text-sm font-semibold text-[#EAE9E3]">Solo Preparation</div>
                  <p className="text-xs text-[#A09E95] leading-relaxed">
                    100 curated DSA problems + preserved classics, HR behavioral bank, and CS
                    fundamentals with private notes and cloud drafts.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-[#151512] border border-[#302F29] space-y-1.5">
                  <div className="text-xs font-mono text-[#49B58A]">02. SESSIONS</div>
                  <div className="text-sm font-semibold text-[#EAE9E3]">Mock Interviews</div>
                  <p className="text-xs text-[#A09E95] leading-relaxed">
                    Private invited or public two-person rooms supporting DSA, HR, Technical, and
                    multi-round Mixed Placement formats.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-[#151512] border border-[#302F29] space-y-1.5">
                  <div className="text-xs font-mono text-[#C49A65]">03. AI RESUME</div>
                  <div className="text-sm font-semibold text-[#EAE9E3]">Voice Mock & Reports</div>
                  <p className="text-xs text-[#A09E95] leading-relaxed">
                    PDF resume extraction, live Speech-to-Text answers, per-question scoring, and
                    personalized study plans.
                  </p>
                </div>
              </div>
            </section>

            {/* Section 2: 100 DSA Bank */}
            <section
              id="dsa-practice"
              className="scroll-mt-20 bg-[#1B1B18] border border-[#302F29] rounded-xl p-6 space-y-4"
            >
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#9A87E8]">
                <Code2Icon className="w-4 h-4" />
                02 · DSA Practice & Execution
              </div>
              <h2 className="text-xl font-semibold text-[#EAE9E3]">
                100-Problem Bank, Editorials & Judge0 Evaluation
              </h2>
              <p className="text-sm text-[#A09E95] leading-relaxed">
                Problems live in MongoDB across all{" "}
                <strong className="text-[#EAE9E3]">12 structured interview topics</strong>, with full
                JavaScript, Python, and Java starter templates, constraints, hints, and an{" "}
                <strong className="text-[#EAE9E3]">Editorial</strong> tab listing Big-O time/space
                complexity and key takeaways.
              </p>

              <div className="flex flex-wrap gap-1.5">
                {DSA_CATEGORIES.map((cat) => (
                  <span
                    key={cat}
                    className="px-2.5 py-1 rounded-lg text-xs bg-[#151512] border border-[#302F29] text-[#A09E95]"
                  >
                    {cat}
                  </span>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="p-4 rounded-xl bg-[#151512] border border-[#302F29] space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#C49A65]">
                    <TerminalIcon className="w-3.5 h-3.5" />
                    Run vs Submit
                  </div>
                  <p className="text-xs text-[#A09E95] leading-relaxed">
                    <strong className="text-[#EAE9E3]">Run</strong> executes public sample cases (or
                    custom test inputs). <strong className="text-[#EAE9E3]">Submit</strong> validates
                    both public examples and backend-private hidden test cases before marking a
                    problem Solved.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-[#151512] border border-[#302F29] space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#49B58A]">
                    <CheckCircle2Icon className="w-3.5 h-3.5" />
                    Autosave & AI Analyze
                  </div>
                  <p className="text-xs text-[#A09E95] leading-relaxed">
                    Code drafts sync to MongoDB per user + problem + language after short pauses.
                    Click <strong className="text-[#EAE9E3]">AI Analyze</strong> anytime to inspect
                    time/space complexity and missed edge cases via Gemini.
                  </p>
                </div>
              </div>
            </section>

            {/* Section 3: HR & Tech */}
            <section
              id="hr-tech"
              className="scroll-mt-20 bg-[#1B1B18] border border-[#302F29] rounded-xl p-6 space-y-3"
            >
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#49B58A]">
                <BookOpenIcon className="w-4 h-4" />
                03 · HR Behavioral & Technical Fundamentals
              </div>
              <h2 className="text-xl font-semibold text-[#EAE9E3]">
                STAR Answers & Core CS Subjects
              </h2>
              <p className="text-sm text-[#A09E95] leading-relaxed">
                Alongside DSA, the Practice workspace includes dedicated tabs for{" "}
                <strong className="text-[#EAE9E3]">HR & Behavioral</strong> (16 placement-ready
                questions with interviewer expectations, prepared examples, and private user-editable
                answers) and <strong className="text-[#EAE9E3]">Technical Fundamentals</strong>{" "}
                (OOP, DBMS, OS, Computer Networks, SQL, Java, JavaScript, REST APIs, and System
                Design). Bookmarks and personal answers persist privately per account.
              </p>
            </section>

            {/* Section 4: Live 2-Person Sessions */}
            <section
              id="live-sessions"
              className="scroll-mt-20 bg-[#1B1B18] border border-[#302F29] rounded-xl p-6 space-y-4"
            >
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#9A87E8]">
                <VideoIcon className="w-4 h-4" />
                04 · Live 2-Person Mock Interviews
              </div>
              <h2 className="text-xl font-semibold text-[#EAE9E3]">
                Private Invites, Collaborative Editor & Mixed Placement Rounds
              </h2>
              <ul className="space-y-2.5 text-xs sm:text-sm text-[#A09E95] leading-relaxed">
                <li className="flex items-start gap-2.5">
                  <UsersIcon className="w-4 h-4 text-[#9A87E8] shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-[#EAE9E3]">All Meetings Feed & Invitations:</strong>{" "}
                    Browse open public sessions or create a private email-invited room with a
                    unique invitation link.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Code2Icon className="w-4 h-4 text-[#49B58A] shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-[#EAE9E3]">Real-Time Yjs Collaboration:</strong> Both
                    participants edit the same Monaco document seamlessly with live cursor
                    tracking, typing indicators, language sync, and synchronized execution results.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <LayersIcon className="w-4 h-4 text-[#C49A65] shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-[#EAE9E3]">Mixed Placement Timeline:</strong> Combine HR,
                    DSA, Technical, and Project rounds with timed durations, shared question
                    stepping (<code className="text-[#EAE9E3]">Prev</code> /{" "}
                    <code className="text-[#EAE9E3]">Next Question</code> /{" "}
                    <code className="text-[#EAE9E3]">Next Round</code>), and Stream HD Video + Chat.
                  </span>
                </li>
              </ul>
            </section>

            {/* Section 5: AI Resume Interview & Token System */}
            <section
              id="ai-resume"
              className="scroll-mt-20 bg-[#1B1B18] border border-[#302F29] rounded-xl p-6 space-y-4"
            >
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#C49A65]">
                <CpuIcon className="w-4 h-4" />
                05 · AI Resume Mock Interview & Token System
              </div>
              <h2 className="text-xl font-semibold text-[#EAE9E3]">
                Resume-Grounded Practice with Voice & Text
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-4 rounded-xl bg-[#151512] border border-[#302F29] space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#EAE9E3]">
                    <MicIcon className="w-3.5 h-3.5 text-[#9A87E8]" />
                    Voice-to-Text + Editable Transcript
                  </div>
                  <p className="text-xs text-[#A09E95] leading-relaxed">
                    Answer questions via microphone (Speech-to-Text powered by backend transcription)
                    or keyboard, review your transcript before submitting, and receive instant
                    follow-ups.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-[#151512] border border-[#302F29] space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#EAE9E3]">
                    <ShieldCheckIcon className="w-3.5 h-3.5 text-[#49B58A]" />
                    2 Free Credits + Safe Refunds
                  </div>
                  <p className="text-xs text-[#A09E95] leading-relaxed">
                    Every user gets <strong className="text-[#EAE9E3]">2 free AI interviews</strong>
                    . Usage is enforced atomically on the backend and automatically refunded if an AI
                    generation or system error prevents completing your report.
                  </p>
                </div>
              </div>
            </section>

            {/* Section 6: Six Evaluation Dimensions */}
            <section
              id="evaluation"
              className="scroll-mt-20 bg-[#1B1B18] border border-[#302F29] rounded-xl p-6 space-y-4"
            >
              <div className="text-xs font-mono uppercase tracking-wider text-[#9A87E8]">
                06 · Scorecard Rubric
              </div>
              <h2 className="text-xl font-semibold text-[#EAE9E3]">
                The Six Interview Evaluation Dimensions
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {EVALUATION_DIMENSIONS.map((dim, idx) => (
                  <div
                    key={dim.name}
                    className="p-3.5 rounded-xl bg-[#151512] border border-[#302F29] space-y-1"
                  >
                    <div className="text-xs font-semibold text-[#EAE9E3]">
                      <span className="font-mono text-[#C49A65] mr-1.5">0{idx + 1}.</span>
                      {dim.name}
                    </div>
                    <p className="text-xs text-[#A09E95] leading-relaxed">{dim.desc}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Section 7: FAQ */}
            <section
              id="faq"
              className="scroll-mt-20 bg-[#1B1B18] border border-[#302F29] rounded-xl p-6 space-y-4"
            >
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#C49A65]">
                <HelpCircleIcon className="w-4 h-4" />
                07 · Frequently Asked Questions
              </div>
              <div className="space-y-3">
                {FAQ_ITEMS.map((item) => (
                  <div
                    key={item.q}
                    className="p-4 rounded-xl bg-[#151512] border border-[#302F29] space-y-1.5"
                  >
                    <h3 className="text-sm font-semibold text-[#EAE9E3]">{item.q}</h3>
                    <p className="text-xs text-[#A09E95] leading-relaxed">{item.a}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
