import React, { useMemo, useState } from 'react';
import { FileUp, GitCompare, Plus, Search, Trash2, X } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { VerificationText } from '../components/StatusText';
import { AcademicYear, SubjectRecord, VerificationStatus } from '../types/domain';

interface ExtractedTopicCandidate {
  id: string;
  line: string;
  selected: boolean;
}

export function CurriculumPage() {
  const {
    subjects,
    curriculumVersions,
    addSubject,
    updateSubject,
    deleteSubject,
    addCurriculumVersion,
    addToast,
  } = useWorkspace();

  const [selectedYear, setSelectedYear] = useState<AcademicYear | 'All Years'>('All Years');
  const [searchQuery, setSearchQuery] = useState('');
  const [electiveFilter, setElectiveFilter] = useState<'all' | 'core' | 'elective'>('all');
  const [activeSubjectId, setActiveSubjectId] = useState<string | null>(subjects[0]?.id ?? null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showCompareView, setShowCompareView] = useState(false);

  // Syllabus PDF extraction state
  const [pdfExtracting, setPdfExtracting] = useState(false);
  const [pdfFileName, setPdfFileName] = useState<string | null>(null);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [candidates, setCandidates] = useState<ExtractedTopicCandidate[]>([]);

  // New subject draft
  const [newName, setNewName] = useState('');
  const [newYear, setNewYear] = useState<AcademicYear>('Third Year');
  const [newIsElective, setNewIsElective] = useState(false);
  const [newDesc, setNewDesc] = useState('');
  const [newLab, setNewLab] = useState('');

  const filteredSubjects = useMemo(() => {
    return subjects.filter((s) => {
      if (selectedYear !== 'All Years' && s.year !== selectedYear) return false;
      if (electiveFilter === 'core' && s.isElective) return false;
      if (electiveFilter === 'elective' && !s.isElective) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${s.name} ${s.description} ${s.topics.join(' ')} ${s.year}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [subjects, selectedYear, electiveFilter, searchQuery]);

  const activeSubject: SubjectRecord | undefined = subjects.find((s) => s.id === activeSubjectId);

  const handleAddSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const entry: SubjectRecord = {
      id: `sub-${Date.now()}`,
      name: newName.trim(),
      year: newYear,
      isElective: newIsElective,
      description: newDesc.trim() || 'Added manually to curriculum explorer.',
      topics: ['Pending official unit-wise breakdown'],
      labDetails: newLab.trim() || 'Pending official lab verification.',
      learningOutcomes: ['Add verified course outcomes after faculty review.'],
      verificationStatus: 'preliminary',
      sourceLabel: 'Manual Workspace Entry',
      curriculumVersion: curriculumVersions[0]?.id ?? 'v-prelim-2026',
    };
    addSubject(entry);
    setActiveSubjectId(entry.id);
    setNewName('');
    setNewDesc('');
    setNewLab('');
    setNewIsElective(false);
    setShowAddModal(false);
    addToast(`Added "${entry.name}" (${entry.year}).`, 'success');
  };

  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPdfError(null);
    setPdfFileName(file.name);
    setPdfExtracting(true);
    setCandidates([]);

    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdfjsLib = await import('pdfjs-dist');
      pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
        'pdfjs-dist/build/pdf.worker.min.mjs',
        import.meta.url
      ).toString();

      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const maxPages = Math.min(pdf.numPages, 6);
      const rawLines: string[] = [];

      for (let i = 1; i <= maxPages; i += 1) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        const pageText = content.items
          .map((item) => ('str' in item ? item.str : ''))
          .join(' ');
        const split = pageText
          .split(/(?:\s{2,}|\.\s+|\n+|;)/)
          .map((line) => line.replace(/\s+/g, ' ').trim())
          .filter((line) => line.length >= 8 && line.length <= 140);
        rawLines.push(...split);
      }

      const uniqueLines = Array.from(new Set(rawLines)).slice(0, 14);
      if (uniqueLines.length === 0) {
        setPdfError(
          'No selectable text was detected in this PDF (it may be scanned imagery). Enter topics manually below.'
        );
      } else {
        setCandidates(
          uniqueLines.map((line, index) => ({
            id: `cand-${index}`,
            line,
            selected: index < 6,
          }))
        );
        addToast(`Extracted ${uniqueLines.length} candidate topic lines from ${file.name}.`, 'info');
      }
    } catch {
      setPdfError(
        'Could not parse this PDF in the browser. Confirm it is a text-based PDF or enter syllabus topics manually.'
      );
    } finally {
      setPdfExtracting(false);
      e.target.value = '';
    }
  };

  const handleConfirmCandidates = () => {
    if (!activeSubject) return;
    const selected = candidates.filter((c) => c.selected).map((c) => c.line);
    if (selected.length === 0) return;

    updateSubject(activeSubject.id, {
      topics: selected,
      sourceLabel: `Extracted from ${pdfFileName ?? 'uploaded syllabus PDF'} (user-confirmed)`,
      verificationStatus: 'verified',
    });
    setCandidates([]);
    setPdfFileName(null);
    addToast(`Confirmed ${selected.length} syllabus topics into ${activeSubject.name}.`, 'success');
  };

  const handleCreateRevisionVersion = () => {
    const label = `Faculty Review Draft (${new Date().toLocaleDateString('en-IN')})`;
    addCurriculumVersion({
      id: `v-${Date.now()}`,
      label,
      effectiveDate: new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }),
      status: 'Proposed Revision',
      notes: 'Snapshot created from active Curriculum Explorer subjects for side-by-side comparison.',
      subjectCount: subjects.length,
    });
    addToast('Created curriculum version snapshot for comparison.', 'success');
  };

  return (
    <div className="space-y-6">
      {/* Preliminary Banner */}
      <div className="bg-white border border-[#E1E9E7] rounded-lg px-5 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-lg font-bold text-[#172C2E]">
            MSU CSE — Preliminary curriculum information, pending official verification.
          </h1>
          <p className="text-xs text-[#6E6658]">
            Original abbreviations (<span className="font-mono">BWP</span>,{' '}
            <span className="font-mono">CO</span>, <span className="font-mono">AJT</span>) are
            preserved. Repeated subjects across years (AI, ML) are tracked separately, and electives
            are not assumed compulsory.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowCompareView((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#254E58] bg-[#F5F7F5] hover:bg-[#E1E9E7]/80 border border-[#E1E9E7] rounded-md transition-colors whitespace-nowrap"
          >
            <GitCompare className="w-3.5 h-3.5" />
            {showCompareView ? 'Hide Version Compare' : 'Compare Versions'}
          </button>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#254E58] hover:bg-[#112D32] rounded-md transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Subject
          </button>
        </div>
      </div>

      {/* Version Comparison Panel */}
      {showCompareView && (
        <section className="bg-white border border-[#E1E9E7] rounded-lg p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-semibold text-[#172C2E]">
                Curriculum Version Comparison
              </h2>
              <p className="text-xs text-[#6E6658]">
                Compare active preliminary subjects against saved snapshots or baseline outlines.
              </p>
            </div>
            <button
              type="button"
              onClick={handleCreateRevisionVersion}
              className="px-3 py-1.5 text-xs font-medium text-[#254E58] border border-[#254E58]/30 hover:bg-[#F5F7F5] rounded-md transition-colors"
            >
              Snapshot Current Version
            </button>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {curriculumVersions.map((ver) => (
              <div key={ver.id} className="border border-[#E1E9E7] rounded-lg p-4 bg-[#F5F7F5]/40 space-y-1.5">
                <div className="text-sm font-semibold text-[#172C2E]">{ver.label}</div>
                <div className="text-xs text-[#254E58] font-medium">
                  {ver.status} · {ver.effectiveDate}
                </div>
                <div className="font-mono text-xs text-[#4F4A41] tabular-nums">
                  {ver.id === 'v-prelim-2026' ? subjects.length : ver.subjectCount} subjects tracked
                </div>
                <p className="text-xs text-[#6E6658] leading-relaxed pt-1">{ver.notes}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Year Explorer Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-white border border-[#E1E9E7] rounded-lg"
          role="tablist"
          aria-label="Academic year filter"
        >
          {(['All Years', 'Second Year', 'Third Year', 'Fourth Year'] as const).map((yr) => (
            <button
              key={yr}
              type="button"
              role="tab"
              aria-selected={selectedYear === yr}
              onClick={() => setSelectedYear(yr)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                selectedYear === yr
                  ? 'bg-[#254E58] text-white'
                  : 'text-[#4F4A41] hover:bg-[#F5F7F5]'
              }`}
            >
              {yr}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#6E6658] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search subjects or topics..."
              className="pl-8 pr-3 py-1.5 text-xs bg-white border border-[#E1E9E7] rounded-md w-56 text-[#172C2E] placeholder:text-[#6E6658]"
            />
          </div>
          <select
            value={electiveFilter}
            onChange={(e) => setElectiveFilter(e.target.value as 'all' | 'core' | 'elective')}
            className="text-xs bg-white border border-[#E1E9E7] rounded-md px-2.5 py-1.5 text-[#172C2E]"
            aria-label="Filter core or elective subjects"
          >
            <option value="all">Core & Electives</option>
            <option value="core">Core only</option>
            <option value="elective">Electives only</option>
          </select>
        </div>
      </div>

      {/* Main Split Explorer */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white border border-[#E1E9E7] rounded-lg overflow-hidden">
          <div className="px-5 py-3 border-b border-[#E1E9E7] flex items-center justify-between text-xs text-[#6E6658]">
            <span>Showing {filteredSubjects.length} subjects</span>
            <span>Select any row to inspect or edit</span>
          </div>

          {filteredSubjects.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <p className="text-sm font-medium text-[#172C2E]">No matching subjects found</p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedYear('All Years');
                  setElectiveFilter('all');
                }}
                className="text-xs font-medium text-[#254E58] hover:underline"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#E1E9E7] max-h-[680px] overflow-y-auto">
              {filteredSubjects.map((sub) => {
                const isSelected = sub.id === activeSubjectId;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => setActiveSubjectId(sub.id)}
                    className={`w-full text-left px-5 py-3.5 transition-colors flex items-start justify-between gap-4 ${
                      isSelected ? 'bg-[#F5F7F5]' : 'hover:bg-[#F5F7F5]/60'
                    }`}
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className="text-sm font-semibold text-[#172C2E]">{sub.name}</span>
                        {sub.isElective && (
                          <span className="text-[11px] font-medium text-[#254E58]">
                            · Optional elective
                          </span>
                        )}
                        {sub.hasDuplicateNameAcrossYears && (
                          <span className="text-[11px] text-[#6E6658]">
                            · Separate year depth
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-[#6E6658]">
                        {sub.year} · {sub.topics.length} topic note{sub.topics.length === 1 ? '' : 's'}
                      </div>
                    </div>
                    <div className="shrink-0 pt-0.5">
                      <VerificationText status={sub.verificationStatus} />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Detail Inspector & PDF Extractor */}
        <div className="lg:col-span-5 space-y-5">
          {activeSubject ? (
            <div className="bg-white border border-[#E1E9E7] rounded-lg p-5 space-y-5">
              <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#E1E9E7]">
                <div className="space-y-1">
                  <div className="text-xs text-[#6E6658]">
                    {activeSubject.year} {activeSubject.isElective ? '· Elective Slot' : '· Core Track'}
                  </div>
                  <h2 className="font-display text-lg font-bold text-[#172C2E]">
                    {activeSubject.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    deleteSubject(activeSubject.id);
                    setActiveSubjectId(subjects.find((s) => s.id !== activeSubject.id)?.id ?? null);
                    addToast(`Removed "${activeSubject.name}" from preliminary list.`, 'info');
                  }}
                  className="p-1.5 text-[#6E6658] hover:text-[#9E2F2B] rounded transition-colors"
                  aria-label="Remove subject"
                  title="Remove subject"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {activeSubject.abbreviationNote && (
                <p className="text-xs bg-[#F9F0E1]/70 border border-[#9A6314]/20 text-[#6E4A10] rounded-md px-3 py-2">
                  {activeSubject.abbreviationNote}
                </p>
              )}

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label htmlFor="sub-status" className="block font-medium text-[#6E6658] mb-1">
                    Verification status
                  </label>
                  <select
                    id="sub-status"
                    value={activeSubject.verificationStatus}
                    onChange={(e) => {
                      updateSubject(activeSubject.id, {
                        verificationStatus: e.target.value as VerificationStatus,
                      });
                      addToast(`Updated verification status for ${activeSubject.name}.`, 'success');
                    }}
                    className="w-full bg-[#F5F7F5] border border-[#E1E9E7] rounded-md px-2.5 py-1.5 text-[#172C2E]"
                  >
                    <option value="preliminary">Preliminary</option>
                    <option value="needs_review">Needs review</option>
                    <option value="verified">Verified</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="sub-code" className="block font-medium text-[#6E6658] mb-1">
                    Official course code
                  </label>
                  <input
                    id="sub-code"
                    type="text"
                    value={activeSubject.code ?? ''}
                    onChange={(e) => updateSubject(activeSubject.id, { code: e.target.value })}
                    placeholder="Pending code"
                    className="w-full bg-[#F5F7F5] border border-[#E1E9E7] rounded-md px-2.5 py-1.5 text-[#172C2E] font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="sub-topics" className="block text-xs font-medium text-[#6E6658]">
                  Syllabus topics (one per line)
                </label>
                <textarea
                  id="sub-topics"
                  rows={4}
                  value={activeSubject.topics.join('\n')}
                  onChange={(e) =>
                    updateSubject(activeSubject.id, {
                      topics: e.target.value.split('\n').filter((line) => line.trim() !== ''),
                    })
                  }
                  className="w-full text-xs leading-relaxed bg-[#F5F7F5] border border-[#E1E9E7] rounded-md p-2.5 text-[#172C2E]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="sub-lab" className="block text-xs font-medium text-[#6E6658]">
                  Practical lab details
                </label>
                <textarea
                  id="sub-lab"
                  rows={2}
                  value={activeSubject.labDetails}
                  onChange={(e) => updateSubject(activeSubject.id, { labDetails: e.target.value })}
                  className="w-full text-xs leading-relaxed bg-[#F5F7F5] border border-[#E1E9E7] rounded-md p-2.5 text-[#172C2E]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="sub-outcomes" className="block text-xs font-medium text-[#6E6658]">
                  Learning outcomes (one per line)
                </label>
                <textarea
                  id="sub-outcomes"
                  rows={2}
                  value={activeSubject.learningOutcomes.join('\n')}
                  onChange={(e) =>
                    updateSubject(activeSubject.id, {
                      learningOutcomes: e.target.value
                        .split('\n')
                        .filter((line) => line.trim() !== ''),
                    })
                  }
                  className="w-full text-xs leading-relaxed bg-[#F5F7F5] border border-[#E1E9E7] rounded-md p-2.5 text-[#172C2E]"
                />
              </div>

              <div className="text-[11px] text-[#6E6658] pt-2 border-t border-[#E1E9E7]">
                Source: {activeSubject.sourceLabel}
              </div>
            </div>
          ) : (
            <div className="bg-white border border-[#E1E9E7] rounded-lg p-8 text-center text-xs text-[#6E6658]">
              Select a subject from the explorer to inspect or update its details.
            </div>
          )}

          {/* PDF Syllabus Extractor */}
          <div className="bg-white border border-[#E1E9E7] rounded-lg p-5 space-y-3">
            <div className="space-y-1">
              <h3 className="font-display text-sm font-semibold text-[#172C2E]">
                Upload Official Syllabus PDF
              </h3>
              <p className="text-xs text-[#6E6658]">
                Reads text locally in your browser using PDF.js. Extracted topics are held for review
                before replacing preliminary entries.
              </p>
            </div>

            <label className="flex items-center justify-center gap-2 px-4 py-3 border border-dashed border-[#254E58]/35 rounded-md bg-[#F5F7F5]/60 hover:bg-[#F5F7F5] cursor-pointer text-xs font-medium text-[#254E58] transition-colors">
              <FileUp className="w-4 h-4" />
              <span>{pdfExtracting ? 'Extracting syllabus text…' : 'Choose syllabus PDF'}</span>
              <input
                type="file"
                accept=".pdf,application/pdf"
                onChange={handlePdfUpload}
                className="sr-only"
                disabled={pdfExtracting}
              />
            </label>

            {pdfError && (
              <p className="text-xs text-[#9E2F2B] bg-[#F8E8E7] rounded-md px-3 py-2">{pdfError}</p>
            )}

            {candidates.length > 0 && (
              <div className="space-y-3 pt-2 border-t border-[#E1E9E7]">
                <div className="text-xs font-medium text-[#172C2E]">
                  Review extracted lines ({pdfFileName})
                </div>
                <div className="max-h-44 overflow-y-auto space-y-1.5 pr-1">
                  {candidates.map((cand) => (
                    <label
                      key={cand.id}
                      className="flex items-start gap-2 text-xs text-[#4F4A41] cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={cand.selected}
                        onChange={() =>
                          setCandidates((prev) =>
                            prev.map((c) =>
                              c.id === cand.id ? { ...c, selected: !c.selected } : c
                            )
                          )
                        }
                        className="mt-0.5 accent-[#254E58]"
                      />
                      <span>{cand.line}</span>
                    </label>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={!activeSubject}
                    onClick={handleConfirmCandidates}
                    className="px-3 py-1.5 text-xs font-medium text-white bg-[#254E58] hover:bg-[#112D32] rounded-md disabled:opacity-50"
                  >
                    Confirm into Selected Subject
                  </button>
                  <button
                    type="button"
                    onClick={() => setCandidates([])}
                    className="px-3 py-1.5 text-xs font-medium text-[#4F4A41] hover:text-[#172C2E]"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Subject Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-[#112D32]/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E1E9E7] rounded-xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#172C2E]">Add Preliminary Subject</h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1 text-[#6E6658] hover:text-[#172C2E]"
                aria-label="Close dialog"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddSubject} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-[#6E6658] mb-1">Subject name</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full border border-[#E1E9E7] rounded-md px-3 py-2 text-sm bg-[#F5F7F5]"
                  placeholder="e.g., Compiler Design"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#6E6658] mb-1">Academic year</label>
                  <select
                    value={newYear}
                    onChange={(e) => setNewYear(e.target.value as AcademicYear)}
                    className="w-full border border-[#E1E9E7] rounded-md px-2.5 py-2 text-sm bg-[#F5F7F5]"
                  >
                    <option value="Second Year">Second Year</option>
                    <option value="Third Year">Third Year</option>
                    <option value="Fourth Year">Fourth Year</option>
                  </select>
                </div>
                <label className="flex items-center gap-2 text-xs text-[#172C2E] pt-5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newIsElective}
                    onChange={(e) => setNewIsElective(e.target.checked)}
                    className="accent-[#254E58]"
                  />
                  Optional elective
                </label>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6E6658] mb-1">Description</label>
                <textarea
                  rows={2}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full border border-[#E1E9E7] rounded-md px-3 py-2 text-sm bg-[#F5F7F5]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6E6658] mb-1">Lab details</label>
                <input
                  type="text"
                  value={newLab}
                  onChange={(e) => setNewLab(e.target.value)}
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
                  Save Subject
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
