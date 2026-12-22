import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { TARGET_ROLES } from '../data/seedData';
import { EmployerFeedback, TargetRole } from '../types/domain';

export function EmployerValidationPage() {
  const { employerFeedback, submitEmployerFeedback, deleteEmployerFeedback, addToast } =
    useWorkspace();

  const [organization, setOrganization] = useState('');
  const [sector, setSector] = useState('');
  const [role, setRole] = useState<TargetRole>('Software Development Engineer');
  const [expectedSkills, setExpectedSkills] = useState('');
  const [proficiency, setProficiency] = useState<EmployerFeedback['requiredProficiency']>(
    'Working Proficiency'
  );
  const [improvement, setImprovement] = useState('');
  const [outcomeFeedback, setOutcomeFeedback] = useState('');
  const [classification, setClassification] =
    useState<EmployerFeedback['classification']>('employer_validated');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!organization.trim() || !expectedSkills.trim()) return;

    const entry: EmployerFeedback = {
      id: `emp-${Date.now()}`,
      organization: organization.trim(),
      sector: sector.trim() || 'Technology & Engineering',
      role,
      expectedSkills: expectedSkills
        .split(/[,;\n]/)
        .map((s) => s.trim())
        .filter(Boolean),
      requiredProficiency: proficiency,
      curriculumImprovement: improvement.trim() || 'None specified.',
      outcomeFeedback: outcomeFeedback.trim() || 'None specified.',
      submittedAt: new Date().toLocaleDateString('en-IN', {
        month: 'long',
        year: 'numeric',
      }),
      classification,
    };

    submitEmployerFeedback(entry);
    setOrganization('');
    setSector('');
    setExpectedSkills('');
    setImprovement('');
    setOutcomeFeedback('');
    addToast('Saved employer feedback record to demonstration storage.', 'success');
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#E1E9E7] rounded-lg p-5 space-y-1">
        <h1 className="font-display text-lg font-bold text-[#172C2E]">
          Employer Validation & Feedback
        </h1>
        <p className="text-xs text-[#6E6658]">
          Structured intake for industry practitioners reviewing proposed learning outcomes. Entries
          submitted here are stored locally in the browser and explicitly separated between sample
          demonstration records and employer-validated submissions.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white border border-[#E1E9E7] rounded-lg p-5 space-y-4"
        >
          <h2 className="font-display text-sm font-semibold text-[#172C2E]">
            Record Industry Feedback
          </h2>

          <div>
            <label className="block text-xs font-medium text-[#6E6658] mb-1">
              Company or industry sector *
            </label>
            <input
              required
              type="text"
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              placeholder="e.g., Engineering Team, Manufacturing Sector"
              className="w-full border border-[#E1E9E7] rounded-md px-3 py-2 text-sm bg-[#F5F7F5]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#6E6658] mb-1">Sector</label>
              <input
                type="text"
                value={sector}
                onChange={(e) => setSector(e.target.value)}
                placeholder="IT Services"
                className="w-full border border-[#E1E9E7] rounded-md px-3 py-2 text-sm bg-[#F5F7F5]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6E6658] mb-1">Job role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as TargetRole)}
                className="w-full border border-[#E1E9E7] rounded-md px-2.5 py-2 text-sm bg-[#F5F7F5]"
              >
                {TARGET_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#6E6658] mb-1">
                Required proficiency
              </label>
              <select
                value={proficiency}
                onChange={(e) =>
                  setProficiency(e.target.value as EmployerFeedback['requiredProficiency'])
                }
                className="w-full border border-[#E1E9E7] rounded-md px-2.5 py-2 text-sm bg-[#F5F7F5]"
              >
                <option value="Foundational">Foundational</option>
                <option value="Working Proficiency">Working Proficiency</option>
                <option value="Production Ready">Production Ready</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6E6658] mb-1">Record type</label>
              <select
                value={classification}
                onChange={(e) =>
                  setClassification(e.target.value as EmployerFeedback['classification'])
                }
                className="w-full border border-[#E1E9E7] rounded-md px-2.5 py-2 text-sm bg-[#F5F7F5]"
              >
                <option value="employer_validated">Employer-validated input</option>
                <option value="demonstration_sample">Demonstration sample</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#6E6658] mb-1">
              Expected skills (comma-separated) *
            </label>
            <input
              required
              type="text"
              value={expectedSkills}
              onChange={(e) => setExpectedSkills(e.target.value)}
              placeholder="SQL, Git, Docker, Automated Testing"
              className="w-full border border-[#E1E9E7] rounded-md px-3 py-2 text-sm bg-[#F5F7F5]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#6E6658] mb-1">
              Recommended curriculum improvements
            </label>
            <textarea
              rows={2}
              value={improvement}
              onChange={(e) => setImprovement(e.target.value)}
              className="w-full border border-[#E1E9E7] rounded-md px-3 py-2 text-sm bg-[#F5F7F5]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#6E6658] mb-1">
              Feedback on proposed learning outcomes
            </label>
            <textarea
              rows={2}
              value={outcomeFeedback}
              onChange={(e) => setOutcomeFeedback(e.target.value)}
              className="w-full border border-[#E1E9E7] rounded-md px-3 py-2 text-sm bg-[#F5F7F5]"
            />
          </div>

          <button
            type="submit"
            className="w-full px-4 py-2.5 text-xs font-semibold text-white bg-[#254E58] hover:bg-[#112D32] rounded-md transition-colors"
          >
            Save Validation Entry
          </button>
        </form>

        <div className="lg:col-span-7 bg-white border border-[#E1E9E7] rounded-lg overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#E1E9E7] flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-[#172C2E]">
              Submitted Feedback Log ({employerFeedback.length})
            </h2>
            <span className="text-xs text-[#6E6658]">No fabricated testimonials</span>
          </div>

          {employerFeedback.length === 0 ? (
            <div className="p-10 text-center text-xs text-[#6E6658]">
              No validation feedback entries saved yet.
            </div>
          ) : (
            <div className="divide-y divide-[#E1E9E7]">
              {employerFeedback.map((entry) => (
                <article key={entry.id} className="p-5 space-y-2.5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="text-xs font-medium">
                        {entry.classification === 'employer_validated' ? (
                          <span className="text-[#1F6E4A]">Employer-validated record</span>
                        ) : (
                          <span className="text-[#9A6314]">Demonstration sample</span>
                        )}
                        <span className="text-[#6E6658]"> · {entry.submittedAt}</span>
                      </div>
                      <h3 className="font-display text-sm font-bold text-[#172C2E] mt-0.5">
                        {entry.organization}
                      </h3>
                      <div className="text-xs text-[#6E6658]">
                        {entry.role} · {entry.sector} · {entry.requiredProficiency}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        deleteEmployerFeedback(entry.id);
                        addToast('Deleted feedback entry.', 'info');
                      }}
                      className="p-1.5 text-[#6E6658] hover:text-[#9E2F2B]"
                      aria-label="Delete feedback entry"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="text-xs text-[#172C2E]">
                    <span className="font-medium text-[#6E6658]">Expected skills: </span>
                    {entry.expectedSkills.join(' · ')}
                  </div>
                  <div className="text-xs text-[#4F4A41] leading-relaxed">
                    <span className="font-medium text-[#172C2E]">Curriculum suggestion: </span>
                    {entry.curriculumImprovement}
                  </div>
                  <div className="text-xs text-[#4F4A41] leading-relaxed">
                    <span className="font-medium text-[#172C2E]">Outcome feedback: </span>
                    {entry.outcomeFeedback}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
