import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { useClerk, useUser } from "@clerk/react";
import {
  ArrowRightIcon,
  BookOpenIcon,
  CalendarIcon,
  ClockIcon,
  Code2Icon,
  MessageSquareTextIcon,
  SearchIcon,
} from "lucide-react";
import AppNavbar from "../components/Navbar/AppNavbar";
import Footer from "../components/Footer/Footer";
import ProblemCard from "../components/ProblemCard/ProblemCard";
import HrPracticeView from "../components/Practice/HrPracticeView";
import TechFundamentalsView from "../components/Practice/TechFundamentalsView";
import { COMPANIES, getDailyChallenge, PROBLEM_TOPICS, PROBLEMS } from "../data/problems";
import { useAllDrafts, useProgressSummary, useToggleBookmark } from "../hooks/usePractice";
import { DifficultyBadge, StatusBadge } from "../components/ui/Badge";
import { EmptyState, SkeletonBox } from "../components/ui/StateViews";
import { Button } from "../components/ui/Button";

const PRACTICE_MODES = [
  { id: "dsa", label: "DSA Practice", icon: Code2Icon },
  { id: "hr", label: "HR & Behavioral", icon: MessageSquareTextIcon },
  { id: "technical", label: "Technical Fundamentals", icon: BookOpenIcon },
];

const DIFFICULTIES = ["All", "Easy", "Medium", "Hard"];
const STATUS_FILTERS = [
  { key: "all", label: "All" },
  { key: "solved", label: "Solved" },
  { key: "unsolved", label: "Unsolved" },
  { key: "bookmarked", label: "Bookmarked" },
];

export default function ProblemPage() {
  const { isSignedIn } = useUser();
  const { openSignIn } = useClerk();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialMode = searchParams.get("tab");
  const [mode, setMode] = useState(
    ["dsa", "hr", "technical"].includes(initialMode) ? initialMode : "dsa"
  );

  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState("All");
  const [topic, setTopic] = useState("All Topics");
  const [company, setCompany] = useState("All Companies");
  const [statusFilter, setStatusFilter] = useState("all");

  const { data: progress, isLoading: loadingProgress } = useProgressSummary(isSignedIn);
  const { data: draftsData } = useAllDrafts(isSignedIn);
  const toggleBookmarkMutation = useToggleBookmark();

  const allProblems = useMemo(() => Object.values(PROBLEMS), []);
  const daily = useMemo(() => getDailyChallenge(), []);
  const solvedSet = useMemo(() => new Set(progress?.solvedProblemIds || []), [progress]);
  const attemptedSet = useMemo(() => new Set(progress?.attemptedProblemIds || []), [progress]);
  const bookmarkSet = useMemo(() => new Set(progress?.bookmarks || []), [progress]);

  const latestDraft = draftsData?.drafts?.[0] || progress?.latestDraft || null;
  const latestProblem = latestDraft ? PROBLEMS[latestDraft.problemId] : null;

  const filteredProblems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allProblems.filter((p) => {
      if (difficulty !== "All" && p.difficulty.toLowerCase() !== difficulty.toLowerCase()) {
        return false;
      }
      if (topic !== "All Topics") {
        const normalizedTopics = new Set([
          ...(p.topics || []),
          ...((p.topics || []).includes("Hash Tables") ? ["Hashing"] : []),
        ]);
        if (!normalizedTopics.has(topic)) return false;
      }
      if (company !== "All Companies" && !(p.companies || []).includes(company)) {
        return false;
      }
      if (statusFilter === "solved" && !solvedSet.has(p.id)) return false;
      if (statusFilter === "unsolved" && solvedSet.has(p.id)) return false;
      if (statusFilter === "bookmarked" && !bookmarkSet.has(p.id)) return false;
      if (q) {
        const hay = `${p.title} ${p.category} ${(p.topics || []).join(" ")} ${(p.companies || []).join(" ")} ${p.description?.text || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allProblems, difficulty, topic, company, statusFilter, search, solvedSet, bookmarkSet]);

  const handleBookmarkToggle = (problemId) => {
    if (!isSignedIn) {
      openSignIn();
      return;
    }
    toggleBookmarkMutation.mutate(problemId);
  };

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    setSearchParams({ tab: nextMode });
  };

  return (
    <div className="min-h-screen bg-[#11110F] text-[#EAE9E3] flex flex-col">
      <AppNavbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
        {/* Header & Category Switcher */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-mono uppercase tracking-wider text-[#C49A65]">
              Interview Preparation
            </p>
            <h1 className="text-2xl font-semibold tracking-tight text-[#EAE9E3] mt-1">
              Practice Workspace
            </h1>
            <p className="text-sm text-[#A09E95] mt-1">
              Prepare across DSA coding, HR & behavioral answers, and CS/technical fundamentals.
            </p>
          </div>

          {mode === "dsa" && isSignedIn && latestProblem && (
            <Link
              to={`/problems/${latestProblem.id}`}
              className="inline-flex items-center gap-3 px-3.5 py-2 rounded-xl bg-[#1B1B18] border border-[#302F29] hover:border-[#9A87E8]/50 transition-colors"
            >
              <ClockIcon className="w-4 h-4 text-[#C49A65] shrink-0" />
              <div className="text-left">
                <div className="text-[11px] text-[#77766F]">Continue where you left off</div>
                <div className="text-xs font-medium text-[#EAE9E3]">{latestProblem.title}</div>
              </div>
              <ArrowRightIcon className="w-3.5 h-3.5 text-[#A09E95]" />
            </Link>
          )}
        </div>

        {/* Three Practice Categories */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 bg-[#1B1B18] border border-[#302F29] rounded-xl p-1.5">
          {PRACTICE_MODES.map((m) => {
            const Icon = m.icon;
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => handleModeChange(m.id)}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? "bg-[#22221E] text-[#EAE9E3] border border-[#9A87E8]/50"
                    : "text-[#A09E95] hover:text-[#EAE9E3]"
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? "text-[#9A87E8]" : ""}`} />
                {m.label}
              </button>
            );
          })}
        </div>

        {/* Category Content */}
        {mode === "hr" ? (
          <HrPracticeView />
        ) : mode === "technical" ? (
          <TechFundamentalsView />
        ) : (
          <>
            {/* Daily Challenge Banner */}
            <div className="bg-[#1B1B18] border border-[#302F29] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#9A87E8]/15 border border-[#9A87E8]/30 flex items-center justify-center text-[#9A87E8] shrink-0">
                  <CalendarIcon className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-[#9A87E8]">
                      Daily Challenge · {daily.date}
                    </span>
                    <DifficultyBadge difficulty={daily.problem.difficulty} />
                    {solvedSet.has(daily.problem.id) && (
                      <StatusBadge variant="success">Completed</StatusBadge>
                    )}
                  </div>
                  <div className="text-sm font-semibold text-[#EAE9E3] mt-0.5">
                    {daily.problem.title}
                  </div>
                </div>
              </div>

              <Link to={`/problems/${daily.problem.id}`}>
                <Button variant="primary" size="sm">
                  Solve Daily Challenge
                  <ArrowRightIcon className="w-3.5 h-3.5" />
                </Button>
              </Link>
            </div>

            {isSignedIn && progress?.topicProgress?.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-[#77766F] mr-1">Topic progress:</span>
                {progress.topicProgress.map((tp) => (
                  <span
                    key={tp.topic}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#1B1B18] border border-[#302F29] text-xs"
                  >
                    <span className="text-[#EAE9E3]">{tp.topic}</span>
                    <span className="font-mono text-[#9A87E8]">
                      {tp.solved}/{tp.attempted}
                    </span>
                  </span>
                ))}
              </div>
            )}

            {/* DSA Filters */}
            <div className="bg-[#1B1B18] border border-[#302F29] rounded-xl p-4 space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <div className="md:col-span-4 relative">
                  <SearchIcon className="w-4 h-4 text-[#77766F] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search DSA problems, topics, companies..."
                    className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#151512] border border-[#302F29] text-sm text-[#EAE9E3] placeholder-[#77766F] focus:outline-none focus:border-[#9A87E8]"
                  />
                </div>

                <div className="md:col-span-3">
                  <select
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg bg-[#151512] border border-[#302F29] text-sm text-[#EAE9E3] focus:outline-none focus:border-[#9A87E8]"
                    aria-label="Filter by topic"
                  >
                    <option value="All Topics">All Topics</option>
                    {PROBLEM_TOPICS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <select
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg bg-[#151512] border border-[#302F29] text-sm text-[#EAE9E3] focus:outline-none focus:border-[#9A87E8]"
                    aria-label="Filter by company"
                  >
                    <option value="All Companies">All Companies</option>
                    {COMPANIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-3 flex items-center gap-1 bg-[#151512] border border-[#302F29] rounded-lg p-1">
                  {DIFFICULTIES.map((diff) => (
                    <button
                      key={diff}
                      type="button"
                      onClick={() => setDifficulty(diff)}
                      className={`flex-1 h-7 rounded text-xs font-medium transition-colors cursor-pointer ${
                        difficulty === diff
                          ? "bg-[#22221E] text-[#EAE9E3] border border-[#302F29]"
                          : "text-[#77766F] hover:text-[#EAE9E3]"
                      }`}
                    >
                      {diff}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#262520]">
                <div className="flex flex-wrap items-center gap-1.5">
                  {STATUS_FILTERS.map((sf) => (
                    <button
                      key={sf.key}
                      type="button"
                      onClick={() => setStatusFilter(sf.key)}
                      className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                        statusFilter === sf.key
                          ? "bg-[#9A87E8]/15 text-[#9A87E8] border border-[#9A87E8]/35"
                          : "text-[#A09E95] hover:text-[#EAE9E3] bg-[#151512] border border-[#302F29]"
                      }`}
                    >
                      {sf.label}
                    </button>
                  ))}
                </div>

                <span className="text-xs text-[#77766F]">
                  Showing {filteredProblems.length} of {allProblems.length} problems
                </span>
              </div>
            </div>

            {isSignedIn && loadingProgress ? (
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <SkeletonBox key={i} className="h-[72px] w-full" />
                ))}
              </div>
            ) : filteredProblems.length === 0 ? (
              <EmptyState
                title="No matching problems"
                description="Try clearing your search query, company, difficulty filter, or topic selection."
                action={
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setSearch("");
                      setDifficulty("All");
                      setTopic("All Topics");
                      setCompany("All Companies");
                      setStatusFilter("all");
                    }}
                  >
                    Reset filters
                  </Button>
                }
              />
            ) : (
              <div className="space-y-2.5">
                {filteredProblems.map((p) => (
                  <ProblemCard
                    key={p.id}
                    id={p.id}
                    title={p.title}
                    difficulty={p.difficulty}
                    topics={p.topics}
                    companies={p.companies}
                    solved={solvedSet.has(p.id)}
                    attempted={attemptedSet.has(p.id)}
                    bookmarked={bookmarkSet.has(p.id)}
                    onToggleBookmark={handleBookmarkToggle}
                    bookmarkDisabled={toggleBookmarkMutation.isPending}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
