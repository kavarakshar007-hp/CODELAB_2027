import { useMemo, useState } from 'react';
import { CheckCircle2, Circle } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { TARGET_ROLES } from '../data/seedData';
import { computeRoleAlignment } from '../services/analytics';
import { CoverageLabel } from '../components/StatusText';
import { AcademicYear, TargetRole } from '../types/domain';

const PHASES = ['Foundations', 'Core Skills', 'Practical Projects', 'Career Preparation'] as const;

export function CareerPathwaysPage() {
  const { subjects, industryRecords, skillMappings, careerMilestones, toggleMilestone } =
    useWorkspace();
  const [selectedYear, setSelectedYear] = useState<AcademicYear>('Third Year');
  const [selectedRole, setSelectedRole] = useState<TargetRole>('Software Development Engineer');

  const roleSummary = useMemo(
    () => computeRoleAlignment(selectedRole, industryRecords, skillMappings),
    [selectedRole, industryRecords, skillMappings]
  );

  const relevantSubjects = useMemo(() => {
    const ids = new Set(roleSummary.rows.flatMap((r) => r.relatedSubjectIds));
    return subjects.filter((s) => ids.has(s.id) || s.year === selectedYear).slice(0, 8);
  }, [subjects, roleSummary, selectedYear]);

  const roleMilestones = useMemo(
    () => careerMilestones.filter((m) => m.role === selectedRole),
    [careerMilestones, selectedRole]
  );

  const completedCount = roleMilestones.filter((m) => m.completed).length;

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#E1E9E7] rounded-lg p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-lg font-bold text-[#172C2E]">
            Student Career Pathways
          </h1>
          <p className="text-xs text-[#6E6658]">
            Build a structured self-study roadmap linked to your academic year. Completing
            milestones supports readiness and does not imply guaranteed employment or placement.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value as AcademicYear)}
            className="text-xs bg-[#F5F7F5] border border-[#E1E9E7] rounded-md px-3 py-2 text-[#172C2E]"
            aria-label="Current academic year"
          >
            <option value="Second Year">Second Year</option>
            <option value="Third Year">Third Year</option>
            <option value="Fourth Year">Fourth Year</option>
          </select>

          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value as TargetRole)}
            className="text-xs font-medium bg-[#F5F7F5] border border-[#E1E9E7] rounded-md px-3 py-2 text-[#172C2E]"
            aria-label="Desired career role"
          >
            {TARGET_ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Summary Grid */}
      <div className="grid lg:grid-cols-12 gap-6">
        <section className="lg:col-span-5 bg-white border border-[#E1E9E7] rounded-lg p-5 space-y-4">
          <div>
            <h2 className="font-display text-sm font-semibold text-[#172C2E]">
              Relevant Current Subjects ({selectedYear} focus)
            </h2>
            <p className="text-xs text-[#6E6658] mt-0.5">
              Preliminary MSU CSE subjects mapped to {selectedRole}.
            </p>
          </div>
          <ul className="divide-y divide-[#E1E9E7] text-xs">
            {relevantSubjects.map((s) => (
              <li key={s.id} className="py-2.5 flex items-center justify-between gap-2">
                <span className="font-medium text-[#172C2E]">{s.name}</span>
                <span className="text-[#6E6658] shrink-0">
                  {s.year} {s.isElective ? '· Elective' : ''}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="lg:col-span-7 bg-white border border-[#E1E9E7] rounded-lg p-5 space-y-4">
          <div>
            <h2 className="font-display text-sm font-semibold text-[#172C2E]">
              Skills Requiring Verification or Further Development
            </h2>
            <p className="text-xs text-[#6E6658] mt-0.5">
              Prioritized directly from the Skill Gap Engine.
            </p>
          </div>
          <div className="divide-y divide-[#E1E9E7]">
            {roleSummary.rows
              .filter((r) => r.coverageStatus !== 'confirmed_covered')
              .slice(0, 6)
              .map((row) => (
                <div key={row.skill} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-[#172C2E]">{row.skill}</div>
                    <div className="text-xs text-[#6E6658]">{row.relatedSubjectLabel}</div>
                  </div>
                  <CoverageLabel status={row.coverageStatus} />
                </div>
              ))}
          </div>
        </section>
      </div>

      {/* 4-Stage Learning Roadmap */}
      <section className="bg-white border border-[#E1E9E7] rounded-lg p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E1E9E7]">
          <div>
            <h2 className="font-display text-base font-bold text-[#172C2E]">
              Four-Stage Learning Roadmap — {selectedRole}
            </h2>
            <p className="text-xs text-[#6E6658] mt-0.5">
              Progress is stored locally in your browser.
            </p>
          </div>
          <div className="font-mono text-xs font-medium text-[#254E58] tabular-nums">
            {completedCount} of {roleMilestones.length} milestones completed
          </div>
        </div>

        {roleMilestones.length === 0 ? (
          <div className="py-8 text-center text-xs text-[#6E6658] border border-dashed border-[#E1E9E7] rounded-lg">
            Dedicated milestone sequence for {selectedRole} is not yet seeded. Review the skill list
            above to build your study plan or switch to Software Development Engineer, Cloud / DevOps
            Engineer, Data Engineer, AI/ML Engineer, or Cybersecurity Analyst.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-5">
            {PHASES.map((phase) => {
              const items = roleMilestones.filter((m) => m.phase === phase);
              if (items.length === 0) return null;
              return (
                <div key={phase} className="space-y-3">
                  <div className="text-xs font-semibold text-[#254E58] border-b border-[#E1E9E7] pb-2">
                    {phase}
                  </div>
                  <ul className="space-y-2.5">
                    {items.map((m) => (
                      <li key={m.id}>
                        <button
                          type="button"
                          onClick={() => toggleMilestone(m.id)}
                          className={`w-full text-left p-3.5 rounded-lg border transition-colors flex items-start gap-3 ${
                            m.completed
                              ? 'bg-[#E8F3EE]/50 border-[#1F6E4A]/25'
                              : 'bg-[#F5F7F5]/60 border-[#E1E9E7] hover:bg-[#F5F7F5]'
                          }`}
                        >
                          {m.completed ? (
                            <CheckCircle2 className="w-4 h-4 text-[#1F6E4A] shrink-0 mt-0.5" />
                          ) : (
                            <Circle className="w-4 h-4 text-[#6E6658] shrink-0 mt-0.5" />
                          )}
                          <div className="space-y-1 min-w-0">
                            <div
                              className={`text-sm font-semibold ${
                                m.completed ? 'line-through text-[#4F4A41]' : 'text-[#172C2E]'
                              }`}
                            >
                              {m.title}
                            </div>
                            <p className="text-xs text-[#4F4A41] leading-relaxed">{m.description}</p>
                            <div className="text-[11px] text-[#6E6658]">
                              Linked course: {m.academicLink}
                            </div>
                          </div>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
