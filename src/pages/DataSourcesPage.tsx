import React from 'react';
import { Link } from 'react-router-dom';
import { Download, ExternalLink, Upload } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { VerificationText } from '../components/StatusText';

export function DataSourcesPage() {
  const {
    settings,
    subjects,
    industryRecords,
    exportWorkspaceJson,
    importWorkspaceJson,
    addToast,
  } = useWorkspace();

  const handleDownloadBackup = () => {
    const json = exportWorkspaceJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'skillbridge-ai-workspace-backup.json';
    link.click();
    URL.revokeObjectURL(url);
    addToast('Downloaded complete JSON workspace snapshot.', 'success');
  };

  const handleRestoreBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const ok = importWorkspaceJson(text);
      if (ok) {
        addToast('Restored workspace data from JSON snapshot.', 'success');
      } else {
        addToast('Invalid backup file format.', 'error');
      }
    } catch {
      addToast('Unable to read backup file.', 'error');
    } finally {
      e.target.value = '';
    }
  };

  const verifiedSubjects = subjects.filter((s) => s.verificationStatus === 'verified').length;
  const needsReviewSubjects = subjects.filter((s) => s.verificationStatus === 'needs_review').length;

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#E1E9E7] rounded-lg p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-lg font-bold text-[#172C2E]">
            Data Sources & Provenance Registry
          </h1>
          <p className="text-xs text-[#6E6658]">
            Review, audit, backup, or replace every dataset powering calculations across SkillBridge
            AI.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleDownloadBackup}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#254E58] bg-[#F5F7F5] hover:bg-[#E1E9E7]/80 border border-[#E1E9E7] rounded-md"
          >
            <Download className="w-3.5 h-3.5" />
            Export JSON Backup
          </button>
          <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-[#254E58] hover:bg-[#112D32] rounded-md cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            Restore JSON
            <input
              type="file"
              accept=".json,application/json"
              onChange={handleRestoreBackup}
              className="sr-only"
            />
          </label>
        </div>
      </div>

      {/* Academic Source Summary */}
      <section className="bg-white border border-[#E1E9E7] rounded-lg p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-[#172C2E]">
              Academic Curriculum Source
            </h2>
            <p className="text-xs text-[#6E6658] mt-0.5">{settings.datasetLabel}</p>
          </div>
          <Link
            to="/workspace/curriculum"
            className="text-xs font-semibold text-[#254E58] hover:underline"
          >
            Review & Edit Subjects →
          </Link>
        </div>
        <div className="grid sm:grid-cols-3 gap-4 pt-2 text-xs">
          <div className="border border-[#E1E9E7] rounded-md p-3.5">
            <div className="text-[#6E6658]">Total subjects loaded</div>
            <div className="font-mono text-lg font-semibold text-[#172C2E] tabular-nums mt-0.5">
              {subjects.length}
            </div>
          </div>
          <div className="border border-[#E1E9E7] rounded-md p-3.5">
            <div className="text-[#6E6658]">Verified against syllabus PDF</div>
            <div className="font-mono text-lg font-semibold text-[#1F6E4A] tabular-nums mt-0.5">
              {verifiedSubjects}
            </div>
          </div>
          <div className="border border-[#E1E9E7] rounded-md p-3.5">
            <div className="text-[#6E6658]">Flagged for abbreviation/title review</div>
            <div className="font-mono text-lg font-semibold text-[#9A6314] tabular-nums mt-0.5">
              {needsReviewSubjects}
            </div>
          </div>
        </div>
      </section>

      {/* Industry Reference Audit Table */}
      <section className="bg-white border border-[#E1E9E7] rounded-lg overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E1E9E7] flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-[#172C2E]">
            Industry Reference Audit ({industryRecords.length})
          </h2>
          <Link
            to="/workspace/industry"
            className="text-xs font-semibold text-[#254E58] hover:underline"
          >
            Manage Industry Data →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E1E9E7] bg-[#F5F7F5]/60 text-[#6E6658]">
                <th className="py-3 px-5">Organization</th>
                <th className="py-3 px-4">Posting / Reference</th>
                <th className="py-3 px-4">Record Type</th>
                <th className="py-3 px-4">Research Date</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-5">Link</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E1E9E7]">
              {industryRecords.map((rec) => (
                <tr key={rec.id} className="hover:bg-[#F5F7F5]/50">
                  <td className="py-3 px-5 font-semibold text-[#172C2E]">{rec.company}</td>
                  <td className="py-3 px-4 text-[#4F4A41]">{rec.jobTitle}</td>
                  <td className="py-3 px-4 text-[#6E6658]">
                    {rec.recordType === 'research_reference'
                      ? 'Portal reference (excluded)'
                      : 'Job posting reference'}
                  </td>
                  <td className="py-3 px-4 text-[#6E6658] whitespace-nowrap">{rec.researchDate}</td>
                  <td className="py-3 px-4">
                    <VerificationText status={rec.verificationStatus} />
                  </td>
                  <td className="py-3 px-5 whitespace-nowrap">
                    {rec.sourceUrl ? (
                      <a
                        href={rec.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[#254E58] hover:underline font-medium"
                      >
                        Open <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <span className="text-[#6E6658]">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
