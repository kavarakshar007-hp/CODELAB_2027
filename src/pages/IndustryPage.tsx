import React, { useMemo, useState } from 'react';
import Papa from 'papaparse';
import { ExternalLink, FilterX, Plus, Search, Trash2, Upload, X } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { TARGET_ROLES } from '../data/seedData';
import { VerificationText } from '../components/StatusText';
import { ExperienceCategory, IndustryRecord, TargetRole } from '../types/domain';

const EXPERIENCE_LABELS: Record<ExperienceCategory, string> = {
  fresher: 'Fresher / Graduate',
  internship: 'Internship',
  early_career: 'Early career (with exp.)',
  experienced: 'Experienced / Senior',
  reference_only: 'Portal reference only',
};

export function IndustryPage() {
  const {
    industryRecords,
    addIndustryRecord,
    updateIndustryRecord,
    deleteIndustryRecord,
    importIndustryRecords,
    deduplicateIndustry,
    addToast,
  } = useWorkspace();

  const [expFilter, setExpFilter] = useState<ExperienceCategory | 'all'>('all');
  const [roleFilter, setRoleFilter] = useState<TargetRole | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  // Add record state
  const [company, setCompany] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [role, setRole] = useState<TargetRole>('Software Development Engineer');
  const [location, setLocation] = useState('');
  const [sector, setSector] = useState('Enterprise Software & Technology');
  const [expCat, setExpCat] = useState<ExperienceCategory>('fresher');
  const [skillsText, setSkillsText] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');

  const filtered = useMemo(() => {
    return industryRecords.filter((rec) => {
      if (expFilter !== 'all' && rec.experienceCategory !== expFilter) return false;
      if (roleFilter !== 'all' && rec.role !== roleFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${rec.company} ${rec.jobTitle} ${rec.role} ${rec.location} ${rec.skills
          .map((s) => s.name)
          .join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [industryRecords, expFilter, roleFilter, searchQuery]);

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      let parsed: Array<Record<string, unknown>> = [];

      if (file.name.toLowerCase().endsWith('.json')) {
        const raw = JSON.parse(text);
        parsed = Array.isArray(raw) ? raw : [raw];
      } else {
        const result = Papa.parse<Record<string, unknown>>(text, {
          header: true,
          skipEmptyLines: true,
        });
        parsed = result.data;
      }

      const mapped: IndustryRecord[] = parsed
        .filter((row) => row.company || row.jobTitle || row.title)
        .map((row, i) => {
          const rawSkills = row.skills;
          const skillsArray = Array.isArray(rawSkills)
            ? rawSkills.map((s) =>
                typeof s === 'string'
                  ? { name: s.trim(), importance: 'unspecified' as const }
                  : {
                      name: String((s as { name?: string }).name ?? '').trim(),
                      importance:
                        ((s as { importance?: string }).importance as
                          | 'required'
                          | 'preferred'
                          | 'unspecified') ?? 'unspecified',
                    }
              )
            : String(rawSkills ?? '')
                .split(/[,;|]/)
                .map((s) => s.trim())
                .filter(Boolean)
                .map((name) => ({ name, importance: 'unspecified' as const }));

          const candidateRole = String(row.role ?? 'Software Development Engineer') as TargetRole;
          const validRole = TARGET_ROLES.includes(candidateRole)
            ? candidateRole
            : 'Software Development Engineer';

          return {
            id: `imp-${Date.now()}-${i}`,
            company: String(row.company ?? 'Imported Organization'),
            jobTitle: String(row.jobTitle ?? row.title ?? 'Imported Role'),
            role: validRole,
            location: String(row.location ?? 'Unspecified'),
            region: 'Unspecified',
            sector: String(row.sector ?? 'Imported Sector'),
            experienceCategory: (String(row.experienceCategory ?? 'fresher') as ExperienceCategory),
            experienceNote: String(row.experienceNote ?? 'Imported via CSV/JSON'),
            skills: skillsArray,
            sourceUrl: String(row.sourceUrl ?? row.url ?? ''),
            researchDate: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
            verificationStatus: 'preliminary',
            recordType: 'job_posting',
            includeInDemandCalc: true,
          };
        });

      if (mapped.length === 0) {
        addToast('No valid rows found. Include company, jobTitle, role, and skills columns.', 'warning');
      } else {
        const { added, removed } = importIndustryRecords(mapped);
        addToast(
          `Imported ${added} new record${added === 1 ? '' : 's'} (${removed} duplicate${
            removed === 1 ? '' : 's'
          } skipped).`,
          'success'
        );
      }
    } catch {
      addToast('Failed to parse file. Check CSV/JSON formatting and try again.', 'error');
    } finally {
      e.target.value = '';
    }
  };

  const handleAddRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim() || !jobTitle.trim()) return;
    const rec: IndustryRecord = {
      id: `ind-${Date.now()}`,
      company: company.trim(),
      jobTitle: jobTitle.trim(),
      role,
      location: location.trim() || 'Unspecified',
      region: location.toLowerCase().includes('vadodara')
        ? 'Vadodara'
        : location.toLowerCase().includes('gujarat')
          ? 'Gujarat'
          : location.toLowerCase().includes('india')
            ? 'India'
            : 'Unspecified',
      sector: sector.trim() || 'Technology',
      experienceCategory: expCat,
      experienceNote: EXPERIENCE_LABELS[expCat],
      skills: skillsText
        .split(/[,;\n]/)
        .map((s) => s.trim())
        .filter(Boolean)
        .map((name) => ({ name, importance: 'required' as const })),
      sourceUrl: sourceUrl.trim(),
      researchDate: 'December 2026',
      verificationStatus: 'preliminary',
      recordType: expCat === 'reference_only' ? 'research_reference' : 'job_posting',
      includeInDemandCalc: expCat !== 'reference_only',
    };
    addIndustryRecord(rec);
    setCompany('');
    setJobTitle('');
    setLocation('');
    setSkillsText('');
    setSourceUrl('');
    setShowAddModal(false);
    addToast(`Added ${rec.company} — ${rec.jobTitle}.`, 'success');
  };

  const handleDeduplicate = () => {
    const removed = deduplicateIndustry();
    addToast(
      removed > 0
        ? `Removed ${removed} duplicate job posting${removed === 1 ? '' : 's'}.`
        : 'No duplicate job postings detected.',
      'info'
    );
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#E1E9E7] rounded-lg px-5 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-lg font-bold text-[#172C2E]">
            Industry Intelligence & Reference Evidence
          </h1>
          <p className="text-xs text-[#6E6658]">
            Preliminary research collected December 2026 for prototype demonstration. These
            references are not representative of the entire job market, and vacancy status is not
            guaranteed. Portal-level references (Microsoft India Careers) are excluded from
            posting-count calculations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleDeduplicate}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#254E58] bg-[#F5F7F5] hover:bg-[#E1E9E7]/80 border border-[#E1E9E7] rounded-md transition-colors whitespace-nowrap"
          >
            <FilterX className="w-3.5 h-3.5" />
            Deduplicate
          </button>
          <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#254E58] bg-[#F5F7F5] hover:bg-[#E1E9E7]/80 border border-[#E1E9E7] rounded-md cursor-pointer transition-colors whitespace-nowrap">
            <Upload className="w-3.5 h-3.5" />
            Import CSV/JSON
            <input
              type="file"
              accept=".csv,.json,text/csv,application/json"
              onChange={handleImportFile}
              className="sr-only"
            />
          </label>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#254E58] hover:bg-[#112D32] rounded-md transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Reference
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-white border border-[#E1E9E7] rounded-lg">
          {(
            [
              ['all', 'All records'],
              ['fresher', 'Fresher'],
              ['internship', 'Internship'],
              ['early_career', 'Early career'],
              ['experienced', 'Experienced'],
              ['reference_only', 'Portal ref.'],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => setExpFilter(val)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                expFilter === val
                  ? 'bg-[#254E58] text-white'
                  : 'text-[#4F4A41] hover:bg-[#F5F7F5]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as TargetRole | 'all')}
            className="text-xs bg-white border border-[#E1E9E7] rounded-md px-2.5 py-1.5 text-[#172C2E]"
            aria-label="Filter by role"
          >
            <option value="all">All target roles</option>
            {TARGET_ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#6E6658] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search company or skill…"
              className="pl-8 pr-3 py-1.5 text-xs bg-white border border-[#E1E9E7] rounded-md w-52"
            />
          </div>
        </div>
      </div>

      {/* Records List */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-[#E1E9E7] rounded-lg p-12 text-center space-y-2">
          <p className="text-sm font-medium text-[#172C2E]">No industry records match your filters</p>
          <button
            type="button"
            onClick={() => {
              setExpFilter('all');
              setRoleFilter('all');
              setSearchQuery('');
            }}
            className="text-xs font-medium text-[#254E58] hover:underline"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="bg-white border border-[#E1E9E7] rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E1E9E7] bg-[#F5F7F5]/60 text-xs font-medium text-[#6E6658]">
                  <th className="py-3 px-5">Organization & Posting</th>
                  <th className="py-3 px-4">Role / Experience</th>
                  <th className="py-3 px-4">Skills (Required / Preferred)</th>
                  <th className="py-3 px-4">Status & Calc</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E1E9E7] text-sm">
                {filtered.map((rec) => (
                  <tr key={rec.id} className="align-top hover:bg-[#F5F7F5]/50">
                    <td className="py-4 px-5 max-w-xs space-y-1">
                      <div className="font-semibold text-[#172C2E]">{rec.company}</div>
                      <div className="text-xs text-[#4F4A41] leading-snug">{rec.jobTitle}</div>
                      <div className="text-[11px] text-[#6E6658]">
                        {rec.location} · Researched {rec.researchDate}
                      </div>
                      {rec.sourceUrl && (
                        <a
                          href={rec.sourceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-[#254E58] hover:underline pt-0.5"
                        >
                          Source URL
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </td>
                    <td className="py-4 px-4 space-y-1 whitespace-nowrap">
                      <div className="text-xs font-medium text-[#172C2E]">{rec.role}</div>
                      <div className="text-xs text-[#6E6658]">
                        {EXPERIENCE_LABELS[rec.experienceCategory]}
                      </div>
                    </td>
                    <td className="py-4 px-4 max-w-sm">
                      <div className="text-xs text-[#4F4A41] leading-relaxed">
                        {rec.skills.map((s, idx) => (
                          <span key={`${s.name}-${idx}`}>
                            <span className={s.importance === 'required' ? 'font-medium text-[#172C2E]' : ''}>
                              {s.name}
                            </span>
                            <span className="text-[11px] text-[#6E6658]">
                              {s.importance === 'required'
                                ? ' (req)'
                                : s.importance === 'preferred'
                                  ? ' (pref)'
                                  : ''}
                            </span>
                            {idx < rec.skills.length - 1 ? ' · ' : ''}
                          </span>
                        ))}
                      </div>
                      {rec.experienceNote && (
                        <div className="mt-1.5 text-[11px] text-[#6E6658]">{rec.experienceNote}</div>
                      )}
                    </td>
                    <td className="py-4 px-4 space-y-2 whitespace-nowrap">
                      <div>
                        <VerificationText status={rec.verificationStatus} />
                      </div>
                      <label className="flex items-center gap-1.5 text-[11px] text-[#4F4A41] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={rec.includeInDemandCalc}
                          disabled={rec.recordType === 'research_reference'}
                          onChange={() => {
                            updateIndustryRecord(rec.id, {
                              includeInDemandCalc: !rec.includeInDemandCalc,
                            });
                            addToast('Updated dataset calculation inclusion.', 'info');
                          }}
                          className="accent-[#254E58]"
                        />
                        {rec.recordType === 'research_reference'
                          ? 'Portal ref (excluded)'
                          : 'Include in demand calc'}
                      </label>
                    </td>
                    <td className="py-4 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          deleteIndustryRecord(rec.id);
                          addToast(`Removed ${rec.company} reference.`, 'info');
                        }}
                        className="p-1.5 text-[#6E6658] hover:text-[#9E2F2B] rounded transition-colors"
                        aria-label={`Remove ${rec.company} posting`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-[#112D32]/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E1E9E7] rounded-xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#172C2E]">
                Add Industry Reference Record
              </h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1 text-[#6E6658] hover:text-[#172C2E]"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddRecord} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#6E6658] mb-1">Company</label>
                  <input
                    required
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="w-full border border-[#E1E9E7] rounded-md px-3 py-2 text-sm bg-[#F5F7F5]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#6E6658] mb-1">Target role</label>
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
              <div>
                <label className="block text-xs font-medium text-[#6E6658] mb-1">Job title</label>
                <input
                  required
                  type="text"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  className="w-full border border-[#E1E9E7] rounded-md px-3 py-2 text-sm bg-[#F5F7F5]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#6E6658] mb-1">Location</label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g., Vadodara, Gujarat"
                    className="w-full border border-[#E1E9E7] rounded-md px-3 py-2 text-sm bg-[#F5F7F5]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#6E6658] mb-1">Experience</label>
                  <select
                    value={expCat}
                    onChange={(e) => setExpCat(e.target.value as ExperienceCategory)}
                    className="w-full border border-[#E1E9E7] rounded-md px-2.5 py-2 text-sm bg-[#F5F7F5]"
                  >
                    {Object.entries(EXPERIENCE_LABELS).map(([k, lbl]) => (
                      <option key={k} value={k}>
                        {lbl}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6E6658] mb-1">Sector</label>
                <input
                  type="text"
                  value={sector}
                  onChange={(e) => setSector(e.target.value)}
                  className="w-full border border-[#E1E9E7] rounded-md px-3 py-2 text-sm bg-[#F5F7F5]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6E6658] mb-1">
                  Skills (comma-separated)
                </label>
                <input
                  type="text"
                  value={skillsText}
                  onChange={(e) => setSkillsText(e.target.value)}
                  placeholder="Databases & SQL, Docker & Containerization"
                  className="w-full border border-[#E1E9E7] rounded-md px-3 py-2 text-sm bg-[#F5F7F5]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6E6658] mb-1">Source URL</label>
                <input
                  type="url"
                  value={sourceUrl}
                  onChange={(e) => setSourceUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full border border-[#E1E9E7] rounded-md px-3 py-2 text-sm bg-[#F5F7F5]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs font-medium text-[#4F4A41] hover:bg-[#F5F7F5] rounded-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-[#254E58] hover:bg-[#112D32] rounded-md"
                >
                  Save Reference
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
