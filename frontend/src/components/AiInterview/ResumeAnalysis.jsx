import { BriefcaseIcon, Code2Icon, FolderGit2Icon, GraduationCapIcon, ShieldCheckIcon } from "lucide-react";

function TagGroup({ title, items = [], tone = "neutral" }) {
  if (!items.length) return null;
  const pillClass =
    tone === "accent"
      ? "bg-[#9A87E8]/12 border-[#9A87E8]/30 text-[#EAE9E3]"
      : tone === "gold"
        ? "bg-[#C49A65]/12 border-[#C49A65]/30 text-[#EAE9E3]"
        : "bg-[#151512] border-[#302F29] text-[#A09E95]";

  return (
    <div className="space-y-1.5">
      <h4 className="text-[11px] font-semibold uppercase tracking-wider text-[#77766F]">
        {title}
      </h4>
      <div className="flex flex-wrap gap-1.5">
        {items.map((item, idx) => (
          <span
            key={idx}
            className={`px-2.5 py-1 rounded-md border text-xs ${pillClass}`}
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function ResumeAnalysis({ resume }) {
  const analysis = resume?.analysis;
  if (!analysis) return null;

  return (
    <div className="bg-[#1B1B18] border border-[#302F29] rounded-xl p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#262520]">
        <div>
          <h3 className="text-sm font-semibold text-[#EAE9E3]">Resume Analysis Preview</h3>
          <p className="text-xs text-[#A09E95] mt-0.5">
            Verified evidence extracted from your resume to tailor interview questions.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-[#49B58A]">
          <ShieldCheckIcon className="w-3.5 h-3.5" />
          Grounded in PDF
        </span>
      </div>

      {analysis.candidateSummary && (
        <div className="p-3.5 rounded-lg bg-[#151512] border border-[#302F29] text-xs text-[#EAE9E3] leading-relaxed">
          {analysis.candidateSummary}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <TagGroup
          title="Programming Languages"
          items={analysis.programmingLanguages}
          tone="accent"
        />
        <TagGroup
          title="Frameworks & Technologies"
          items={analysis.frameworksAndTech}
          tone="gold"
        />
      </div>

      <TagGroup title="Skills" items={analysis.skills} />

      {analysis.projects?.length > 0 && (
        <div className="space-y-2.5">
          <h4 className="text-[11px] font-semibold uppercase tracking-wider text-[#77766F] flex items-center gap-1.5">
            <FolderGit2Icon className="w-3.5 h-3.5 text-[#9A87E8]" />
            Projects Detected ({analysis.projects.length})
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {analysis.projects.map((proj, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-lg bg-[#151512] border border-[#302F29] space-y-2"
              >
                <p className="text-xs font-semibold text-[#EAE9E3]">{proj.name}</p>
                {proj.summary && (
                  <p className="text-xs text-[#A09E95] leading-relaxed">{proj.summary}</p>
                )}
                {proj.technologies?.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {proj.technologies.map((t, i) => (
                      <span
                        key={i}
                        className="px-1.5 py-0.5 rounded bg-[#22221E] text-[10px] font-mono text-[#9A87E8]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {analysis.experience?.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-[11px] font-semibold uppercase tracking-wider text-[#77766F] flex items-center gap-1.5">
            <BriefcaseIcon className="w-3.5 h-3.5 text-[#C49A65]" />
            Experience & Internships
          </h4>
          <div className="space-y-2">
            {analysis.experience.map((ex, idx) => (
              <div
                key={idx}
                className="p-3 rounded-lg bg-[#151512] border border-[#302F29] text-xs space-y-1"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-[#EAE9E3]">
                    {ex.role} {ex.company ? `· ${ex.company}` : ""}
                  </span>
                  {ex.duration && (
                    <span className="text-[11px] font-mono text-[#77766F]">{ex.duration}</span>
                  )}
                </div>
                {ex.highlights?.length > 0 && (
                  <ul className="space-y-0.5 text-[#A09E95]">
                    {ex.highlights.slice(0, 3).map((h, i) => (
                      <li key={i}>• {h}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        {analysis.education?.length > 0 && (
          <div className="p-3.5 rounded-lg bg-[#151512] border border-[#302F29] space-y-1.5">
            <h4 className="text-[11px] font-semibold uppercase tracking-wider text-[#77766F] flex items-center gap-1.5">
              <GraduationCapIcon className="w-3.5 h-3.5" />
              Education
            </h4>
            {analysis.education.map((ed, idx) => (
              <div key={idx}>
                <p className="text-[#EAE9E3] font-medium">{ed.degree}</p>
                <p className="text-[#A09E95]">
                  {ed.institution} {ed.period ? `(${ed.period})` : ""}
                </p>
                {ed.details && <p className="text-[#77766F]">{ed.details}</p>}
              </div>
            ))}
          </div>
        )}

        <div className="p-3.5 rounded-lg bg-[#151512] border border-[#302F29] space-y-2">
          <h4 className="text-[11px] font-semibold uppercase tracking-wider text-[#77766F] flex items-center gap-1.5">
            <Code2Icon className="w-3.5 h-3.5 text-[#49B58A]" />
            Strengths & Focus Areas
          </h4>
          {analysis.technicalStrengths?.length > 0 && (
            <div>
              <span className="text-[#49B58A] font-medium">Strengths:</span>
              <ul className="text-[#A09E95] mt-0.5 space-y-0.5">
                {analysis.technicalStrengths.slice(0, 4).map((s, i) => (
                  <li key={i}>• {s}</li>
                ))}
              </ul>
            </div>
          )}
          {analysis.knowledgeGaps?.length > 0 && (
            <div>
              <span className="text-[#D5A64D] font-medium">Interview Verification Areas:</span>
              <ul className="text-[#A09E95] mt-0.5 space-y-0.5">
                {analysis.knowledgeGaps.slice(0, 4).map((g, i) => (
                  <li key={i}>• {g}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      <TagGroup title="Certifications" items={analysis.certifications} />
    </div>
  );
}
