import { useMemo } from 'react';
import Papa from 'papaparse';
import { Download, Printer } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { TARGET_ROLES } from '../data/seedData';
import { computeRoleAlignment, coverageLabel } from '../services/analytics';
import { CoverageLabel } from '../components/StatusText';
import { TargetRole } from '../types/domain';

export function ReportsPage() {
  const {
    settings,
    subjects,
    industryRecords,
    skillMappings,
    recommendations,
    filters,
    setFilters,
    addToast,
  } = useWorkspace();

  const summary = useMemo(
    () => computeRoleAlignment(filters.targetRole, industryRecords, skillMappings),
    [filters.targetRole, industryRecords, skillMappings]
  );

  const relevantRecs = useMemo(
    () => recommendations.filter((r) => r.relatedRoles.includes(filters.targetRole)),
    [recommendations, filters.targetRole]
  );

  const relevantSources = useMemo(
    () => industryRecords.filter((r) => r.role === filters.targetRole),
    [industryRecords, filters.targetRole]
  );

  const handleExportCsv = () => {
    const csvRows = summary.rows.map((r) => ({
      Institution: settings.institutionName,
      Program: settings.programName,
      AcademicYearFilter: filters.academicYear,
      TargetRole: filters.targetRole,
      Skill: r.skill,
      RelatedSubject: r.relatedSubjectLabel,
      CoverageStatus: coverageLabel(r.coverageStatus),
      CoverageNumeric: r.coverageValue ?? 'Excluded',
      RelevantPostings: r.relevantPostingCount,
      TotalRolePostings: r.totalRelevantPostings,
      SkillDemandPct: r.skillDemand ?? 'N/A',
      GapPriority: r.gapPriority ?? 'Pending',
      IndustryPriority: r.industryPriority,
      SyllabusEvidence: r.syllabusEvidence,
      RecommendedImprovement: r.recommendedImprovement,
      Confidence: r.confidence,
    }));

    const csv = Papa.unparse(csvRows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `skillbridge-report-${filters.targetRole.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    addToast(`Exported CSV report for ${filters.targetRole}.`, 'success');
  };

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Toolbar (hidden in print) */}
      <div className="no-print bg-white border border-[#E1E9E7] rounded-lg p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-lg font-bold text-[#172C2E]">
            Institutional Alignment Reports
          </h1>
          <p className="text-xs text-[#6E6658]">
            Traceable curriculum-alignment briefings ready for CSV export or print-to-PDF Board of
            Studies review.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <select
            value={filters.targetRole}
            onChange={(e) =>
              setFilters((f) => ({ ...f, targetRole: e.target.value as TargetRole }))
            }
            className="text-xs font-medium bg-[#F5F7F5] border border-[#E1E9E7] rounded-md px-3 py-2 text-[#172C2E]"
            aria-label="Target role for report"
          >
            {TARGET_ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#254E58] bg-[#F5F7F5] hover:bg-[#E1E9E7]/80 border border-[#E1E9E7] rounded-md whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={handlePrintPdf}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#254E58] hover:bg-[#112D32] rounded-md whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" />
            Print / Save PDF
          </button>
        </div>
      </div>

      {/* Printable Report Surface */}
      <article className="bg-white border border-[#E1E9E7] rounded-lg p-6 lg:p-8 space-y-8 print-surface">
        <header className="pb-6 border-b border-[#E1E9E7] flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-[#254E58]">
              SkillBridge AI · Curriculum Alignment Briefing
            </div>
            <h2 className="font-display text-2xl font-bold text-[#172C2E]">
              {filters.targetRole}
            </h2>
            <div className="text-sm text-[#4F4A41]">
              {settings.institutionName} — {settings.programName}
            </div>
            <div className="text-xs text-[#6E6658]">
              Academic filter: {filters.academicYear} · Session: {settings.academicSession} ·
              Dataset status: Preliminary (pending official syllabus verification)
            </div>
          </div>

          <div className="text-left md:text-right shrink-0">
            <div className="text-xs text-[#6E6658]">Verified alignment score</div>
            <div className="font-mono text-3xl font-semibold text-[#254E58] tabular-nums">
              {summary.alignmentScore !== null
                ? `${summary.alignmentScore}%`
                : 'Not enough data'}
            </div>
            <div className="text-xs text-[#6E6658] tabular-nums mt-0.5">
              n = {summary.totalRelevantPostings} role reference posting
              {summary.totalRelevantPostings === 1 ? '' : 's'}
            </div>
          </div>
        </header>

        {/* Executive Counts */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-4 print-avoid-break">
          <div className="border border-[#E1E9E7] rounded-md p-3.5">
            <div className="text-[11px] text-[#6E6658]">Subjects in dataset</div>
            <div className="font-mono text-xl font-semibold text-[#172C2E] tabular-nums mt-1">
              {subjects.length}
            </div>
          </div>
          <div className="border border-[#E1E9E7] rounded-md p-3.5">
            <div className="text-[11px] text-[#6E6658]">Skills assessed</div>
            <div className="font-mono text-xl font-semibold text-[#172C2E] tabular-nums mt-1">
              {summary.verifiedSkillCount}/{summary.totalSkillsTracked}
            </div>
          </div>
          <div className="border border-[#E1E9E7] rounded-md p-3.5">
            <div className="text-[11px] text-[#6E6658]">Awaiting verification</div>
            <div className="font-mono text-xl font-semibold text-[#9A6314] tabular-nums mt-1">
              {summary.unverifiedProportion}%
            </div>
          </div>
          <div className="border border-[#E1E9E7] rounded-md p-3.5">
            <div className="text-[11px] text-[#6E6658]">High-priority gaps</div>
            <div className="font-mono text-xl font-semibold text-[#9E2F2B] tabular-nums mt-1">
              {summary.highPriorityGapCount}
            </div>
          </div>
        </section>

        {/* Skill Coverage Table */}
        <section className="space-y-3">
          <h3 className="font-display text-base font-bold text-[#172C2E]">
            01. Verified Coverage & Calculated Priority Gaps
          </h3>
          <div className="overflow-x-auto border border-[#E1E9E7] rounded-md">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E1E9E7] bg-[#F5F7F5] text-[#6E6658]">
                  <th className="py-2.5 px-4">Skill</th>
                  <th className="py-2.5 px-3">Related Subject</th>
                  <th className="py-2.5 px-3">Coverage</th>
                  <th className="py-2.5 px-3 text-right">Postings</th>
                  <th className="py-2.5 px-4 text-right">Gap Priority</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E1E9E7]">
                {summary.rows.map((row) => (
                  <tr key={row.skill} className="print-avoid-break">
                    <td className="py-2.5 px-4 font-semibold text-[#172C2E]">{row.skill}</td>
                    <td className="py-2.5 px-3 text-[#4F4A41]">{row.relatedSubjectLabel}</td>
                    <td className="py-2.5 px-3">
                      <CoverageLabel status={row.coverageStatus} />
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                      {row.relevantPostingCount}/{row.totalRelevantPostings}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono font-medium tabular-nums text-[#254E58]">
                      {row.gapPriority !== null ? row.gapPriority.toFixed(1) : 'Excluded'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Actionable Recommendations */}
        <section className="space-y-3 print-avoid-break">
          <h3 className="font-display text-base font-bold text-[#172C2E]">
            02. Proposed Curriculum Recommendations
          </h3>
          {relevantRecs.length === 0 ? (
            <p className="text-xs text-[#6E6658]">
              No recommendations currently linked to {filters.targetRole}.
            </p>
          ) : (
            <div className="divide-y divide-[#E1E9E7] border border-[#E1E9E7] rounded-md">
              {relevantRecs.map((rec) => (
                <div key={rec.id} className="p-4 space-y-1 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-[#172C2E]">{rec.subjectLabel}</span>
                    <span className="text-[#6E6658]">
                      {rec.priority} priority · Effort: {rec.effort} · {rec.approvalState}
                    </span>
                  </div>
                  <p className="text-[#254E58] font-medium">{rec.proposedEnhancements}</p>
                  <p className="text-[#4F4A41]">Outcome: {rec.proposedLearningOutcome}</p>
                  <p className="text-[#6E6658]">Evidence: {rec.industryEvidence}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Reference Sources */}
        <section className="space-y-3 print-avoid-break">
          <h3 className="font-display text-base font-bold text-[#172C2E]">
            03. Industry Reference Sources
          </h3>
          {relevantSources.length === 0 ? (
            <p className="text-xs text-[#6E6658]">
              No individual reference sources currently assigned to {filters.targetRole}.
            </p>
          ) : (
            <ul className="divide-y divide-[#E1E9E7] border border-[#E1E9E7] rounded-md text-xs">
              {relevantSources.map((src) => (
                <li key={src.id} className="p-3.5 space-y-0.5">
                  <div className="font-semibold text-[#172C2E]">
                    {src.company} — {src.jobTitle}
                  </div>
                  <div className="text-[#6E6658]">
                    {src.location} · Researched {src.researchDate} ·{' '}
                    {src.includeInDemandCalc ? 'Included in calculation' : 'Reference only (excluded)'}
                  </div>
                  {src.sourceUrl && (
                    <div className="text-[#254E58] break-all font-mono text-[11px]">
                      {src.sourceUrl}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Methodology & Limitations */}
        <section className="pt-4 border-t border-[#E1E9E7] text-xs leading-relaxed text-[#4F4A41] space-y-2 print-avoid-break">
          <h3 className="font-display text-sm font-bold text-[#172C2E]">
            04. Methodology & Limitations
          </h3>
          <p>
            Formulas: Skill Demand = (Relevant postings / Total relevant role postings) × 100.
            Coverage values: Confirmed covered = 1.0, Partially covered = 0.5, Confirmed missing =
            0.0. Gap Priority = Skill Demand × (1 − Curriculum Coverage). Overall Curriculum
            Alignment = Σ(Demand × Verified Coverage) / Σ(Applicable Demand) × 100.
          </p>
          <p className="text-[#6E6658]">
            Limitations: Preliminary MSU CSE curriculum entries and December 2026 company career
            examples are illustrative prototype inputs and do not represent market-wide demand
            percentages or verified placement outcomes. Unverified skills are strictly excluded from
            overall alignment calculations.
          </p>
        </section>
      </article>
    </div>
  );
}
