import { useMemo, useState } from 'react';
import { Loader2, Sparkles } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { TARGET_ROLES } from '../data/seedData';
import { requestAiRationale } from '../services/api';
import { ApprovalState, CurriculumRecommendation, TargetRole } from '../types/domain';

export function RecommendationsPage() {
  const {
    recommendations,
    skillMappings,
    setRecommendationApproval,
    updateRecommendation,
    addToast,
  } = useWorkspace();

  const [roleFilter, setRoleFilter] = useState<TargetRole | 'All Roles'>('All Roles');
  const [priorityFilter, setPriorityFilter] = useState<'All' | 'High' | 'Medium' | 'Low'>('All');
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [errorById, setErrorById] = useState<Record<string, string>>({});

  const filtered = useMemo(() => {
    return recommendations.filter((r) => {
      if (roleFilter !== 'All Roles' && !r.relatedRoles.includes(roleFilter)) return false;
      if (priorityFilter !== 'All' && r.priority !== priorityFilter) return false;
      return true;
    });
  }, [recommendations, roleFilter, priorityFilter]);

  const handleGenerateRationale = async (rec: CurriculumRecommendation) => {
    setLoadingId(rec.id);
    setErrorById((prev) => {
      const next = { ...prev };
      delete next[rec.id];
      return next;
    });

    const targetedMappings = skillMappings.filter((m) => rec.skillsTargeted.includes(m.skill));
    const coverageSummary =
      targetedMappings.length > 0
        ? targetedMappings.map((m) => `${m.skill}: ${m.coverageStatus}`).join(', ')
        : 'Pending official syllabus verification';

    try {
      const result = await requestAiRationale({
        subjectName: rec.subjectLabel,
        proposedTopics: rec.proposedEnhancements,
        targetRole: rec.relatedRoles[0] ?? 'Software Development Engineer',
        coverageStatus: coverageSummary,
        evidenceSummary: rec.industryEvidence,
        learningOutcome: rec.proposedLearningOutcome,
      });

      updateRecommendation(rec.id, { aiRationale: result.rationale });
      addToast(`Generated explanatory rationale for ${rec.subjectLabel}.`, 'success');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to generate AI rationale.';
      setErrorById((prev) => ({ ...prev, [rec.id]: msg }));
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#E1E9E7] rounded-lg p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-lg font-bold text-[#172C2E]">
            Actionable Curriculum Recommendations
          </h1>
          <p className="text-xs text-[#6E6658]">
            Editable initial enhancement proposals linked to existing subjects. None of these topics
            are assumed definitely absent until official MSU CSE syllabus verification is complete.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as TargetRole | 'All Roles')}
            className="text-xs bg-[#F5F7F5] border border-[#E1E9E7] rounded-md px-2.5 py-2 text-[#172C2E]"
            aria-label="Filter by target role"
          >
            <option value="All Roles">All target roles</option>
            {TARGET_ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

          <select
            value={priorityFilter}
            onChange={(e) =>
              setPriorityFilter(e.target.value as 'All' | 'High' | 'Medium' | 'Low')
            }
            className="text-xs bg-[#F5F7F5] border border-[#E1E9E7] rounded-md px-2.5 py-2 text-[#172C2E]"
            aria-label="Filter by priority"
          >
            <option value="All">All priorities</option>
            <option value="High">High priority</option>
            <option value="Medium">Medium priority</option>
            <option value="Low">Low priority</option>
          </select>
        </div>
      </div>

      <div className="grid xl:grid-cols-2 gap-5">
        {filtered.map((rec) => {
          const isLoading = loadingId === rec.id;
          const errorMsg = errorById[rec.id];

          return (
            <article
              key={rec.id}
              className="bg-white border border-[#E1E9E7] rounded-lg p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-xs text-[#6E6658]">
                      {rec.priority} priority · Effort: {rec.effort} · Approval:{' '}
                      {rec.requiredApproval}
                    </div>
                    <h2 className="font-display text-base font-bold text-[#172C2E] mt-1">
                      {rec.subjectLabel}
                    </h2>
                  </div>

                  <select
                    value={rec.approvalState}
                    onChange={(e) => {
                      setRecommendationApproval(rec.id, e.target.value as ApprovalState);
                      addToast(
                        `Marked "${rec.subjectLabel}" as ${e.target.value}.`,
                        'success'
                      );
                    }}
                    aria-label={`Approval state for ${rec.subjectLabel}`}
                    className="text-xs font-medium bg-[#F5F7F5] border border-[#E1E9E7] rounded-md px-2.5 py-1.5 text-[#172C2E]"
                  >
                    <option value="Proposed">Proposed</option>
                    <option value="Under Review">Under Review</option>
                    <option value="Approved">Approved</option>
                    <option value="Deferred">Deferred</option>
                  </select>
                </div>

                <div className="text-sm font-medium text-[#254E58]">{rec.proposedEnhancements}</div>

                <div className="space-y-2 text-xs leading-relaxed text-[#4F4A41]">
                  <div>
                    <span className="font-semibold text-[#172C2E]">Proposed learning outcome: </span>
                    {rec.proposedLearningOutcome}
                  </div>
                  <div>
                    <span className="font-semibold text-[#172C2E]">Suggested practical assignment: </span>
                    {rec.suggestedPracticalAssignment}
                  </div>
                  <div>
                    <span className="font-semibold text-[#172C2E]">Industry evidence: </span>
                    {rec.industryEvidence}
                  </div>
                  <div className="text-[#6E6658]">
                    Note: {rec.verificationCaveat}
                  </div>
                </div>

                {rec.aiRationale && (
                  <div className="bg-[#F5F7F5] border border-[#E1E9E7] rounded-md p-3.5 text-xs leading-relaxed text-[#172C2E] space-y-1">
                    <div className="font-semibold text-[#254E58]">
                      AI-generated Board of Studies rationale (explanatory only)
                    </div>
                    <p>{rec.aiRationale}</p>
                  </div>
                )}

                {errorMsg && (
                  <div className="bg-[#F8E8E7] border border-[#9E2F2B]/25 rounded-md px-3 py-2 text-xs text-[#9E2F2B]">
                    {errorMsg}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-[#E1E9E7] flex flex-wrap items-center justify-between gap-3">
                <div className="text-[11px] text-[#6E6658]">
                  Roles: {rec.relatedRoles.join(' · ')}
                </div>
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => handleGenerateRationale(rec)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#254E58] bg-[#F5F7F5] hover:bg-[#E1E9E7]/80 border border-[#E1E9E7] rounded-md transition-colors disabled:opacity-60 whitespace-nowrap"
                >
                  {isLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                  {rec.aiRationale ? 'Refresh AI Rationale' : 'Generate AI Rationale'}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
