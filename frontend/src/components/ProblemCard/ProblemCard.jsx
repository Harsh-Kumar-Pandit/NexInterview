import { Link } from "react-router";
import { BookmarkIcon, CheckCircle2Icon, ChevronRightIcon, CircleDotIcon } from "lucide-react";
import { DifficultyBadge, TopicTag } from "../ui/Badge";

export default function ProblemCard({
  problemNumber = null,
  id,
  title,
  difficulty = "Easy",
  topics = [],
  subtopics = [],
  companies = [],
  solved = false,
  attempted = false,
  bookmarked = false,
  onToggleBookmark,
  bookmarkDisabled = false,
}) {
  return (
    <div className="group bg-[#1B1B18] hover:bg-[#22221E] border border-[#302F29] rounded-xl px-4 py-3.5 transition-colors flex items-center justify-between gap-4">
      <Link
        to={`/problems/${id}`}
        className="flex-1 min-w-0 flex items-center gap-3.5"
      >
        <div className="shrink-0">
          {solved ? (
            <CheckCircle2Icon className="w-4 h-4 text-[#49B58A]" aria-label="Solved" />
          ) : attempted ? (
            <CircleDotIcon className="w-4 h-4 text-[#D5A64D]" aria-label="Attempted" />
          ) : (
            <span className="block w-4 h-4 rounded-full border border-[#302F29]" aria-label="Unsolved" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2.5">
            {problemNumber != null && (
              <span className="text-xs font-mono text-[#77766F] shrink-0">
                #{String(problemNumber).padStart(2, "0")}
              </span>
            )}
            <span className="text-sm font-medium text-[#EAE9E3] group-hover:text-white truncate">
              {title}
            </span>
            <DifficultyBadge difficulty={difficulty} />
          </div>

          {(topics.length > 0 || subtopics.length > 0 || companies.length > 0) && (
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              {topics.slice(0, 2).map((topic) => (
                <TopicTag key={topic}>{topic}</TopicTag>
              ))}
              {subtopics.slice(0, 2).map((sub) => (
                <span
                  key={sub}
                  className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-[#151512] text-[#A09E95] border border-[#302F29]"
                >
                  {sub}
                </span>
              ))}
              {companies.slice(0, 2).map((company) => (
                <span
                  key={company}
                  className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-[#22221E] text-[#C49A65] border border-[#302F29]"
                >
                  {company}
                </span>
              ))}
            </div>
          )}
        </div>
      </Link>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            onToggleBookmark?.(id);
          }}
          disabled={bookmarkDisabled}
          aria-label={bookmarked ? "Remove bookmark" : "Bookmark problem"}
          title={bookmarked ? "Remove bookmark" : "Bookmark problem"}
          className={`p-2 rounded-lg border transition-colors cursor-pointer ${
            bookmarked
              ? "bg-[#C49A65]/15 border-[#C49A65]/35 text-[#C49A65]"
              : "bg-transparent border-transparent text-[#77766F] hover:text-[#EAE9E3] hover:bg-[#151512]"
          }`}
        >
          <BookmarkIcon className={`w-4 h-4 ${bookmarked ? "fill-current" : ""}`} />
        </button>

        <Link
          to={`/problems/${id}`}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#151512] border border-[#302F29] text-[#A09E95] group-hover:text-[#EAE9E3] group-hover:border-[#424038] transition-colors"
        >
          {solved ? "Review" : "Solve"}
          <ChevronRightIcon className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
