import React, { useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { checkApiHealth } from '../services/api';

export function SettingsPage() {
  const { settings, updateSettings, resetWorkspace, addToast } = useWorkspace();
  const [institutionName, setInstitutionName] = useState(settings.institutionName);
  const [programName, setProgramName] = useState(settings.programName);
  const [academicSession, setAcademicSession] = useState(settings.academicSession);
  const [apiBaseUrl, setApiBaseUrl] = useState(settings.apiBaseUrl);
  const [healthState, setHealthState] = useState<{
    checked: boolean;
    ok: boolean;
    aiConfigured: boolean;
  }>({ checked: false, ok: false, aiConfigured: false });

  useEffect(() => {
    checkApiHealth()
      .then((res) =>
        setHealthState({ checked: true, ok: res.status === 'ok', aiConfigured: res.aiConfigured })
      )
      .catch(() => setHealthState({ checked: true, ok: false, aiConfigured: false }));
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      institutionName: institutionName.trim() || settings.institutionName,
      programName: programName.trim() || settings.programName,
      academicSession: academicSession.trim() || settings.academicSession,
      apiBaseUrl: apiBaseUrl.trim() || settings.apiBaseUrl,
    });
    addToast('Institution workspace settings saved.', 'success');
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="bg-white border border-[#E1E9E7] rounded-lg p-5 space-y-1">
        <h1 className="font-display text-lg font-bold text-[#172C2E]">Workspace Settings</h1>
        <p className="text-xs text-[#6E6658]">
          Configure demonstration institution metadata and review backend-ready integration status.
          No real authentication or external API keys are exposed in browser storage.
        </p>
      </div>

      <form onSubmit={handleSave} className="bg-white border border-[#E1E9E7] rounded-lg p-6 space-y-4">
        <h2 className="font-display text-sm font-semibold text-[#172C2E]">
          Institution Profile
        </h2>

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-[#6E6658] mb-1">
              Institution name
            </label>
            <input
              type="text"
              value={institutionName}
              onChange={(e) => setInstitutionName(e.target.value)}
              className="w-full border border-[#E1E9E7] rounded-md px-3 py-2 text-sm bg-[#F5F7F5]"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#6E6658] mb-1">
                Academic program
              </label>
              <input
                type="text"
                value={programName}
                onChange={(e) => setProgramName(e.target.value)}
                className="w-full border border-[#E1E9E7] rounded-md px-3 py-2 text-sm bg-[#F5F7F5]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6E6658] mb-1">
                Academic session
              </label>
              <input
                type="text"
                value={academicSession}
                onChange={(e) => setAcademicSession(e.target.value)}
                className="w-full border border-[#E1E9E7] rounded-md px-3 py-2 text-sm bg-[#F5F7F5]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#6E6658] mb-1">
              Future FastAPI backend endpoint (placeholder contract)
            </label>
            <input
              type="url"
              value={apiBaseUrl}
              onChange={(e) => setApiBaseUrl(e.target.value)}
              className="w-full border border-[#E1E9E7] rounded-md px-3 py-2 text-sm font-mono bg-[#F5F7F5]"
            />
            <p className="text-[11px] text-[#6E6658] mt-1">
              Defined via <span className="font-mono">SkillBridgeBackendContract</span> in{' '}
              <span className="font-mono">src/services/api.ts</span> for future Python/FastAPI
              integration.
            </p>
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            className="px-4 py-2 text-xs font-semibold text-white bg-[#254E58] hover:bg-[#112D32] rounded-md"
          >
            Save Settings
          </button>
        </div>
      </form>

      <section className="bg-white border border-[#E1E9E7] rounded-lg p-6 space-y-3">
        <h2 className="font-display text-sm font-semibold text-[#172C2E]">
          Server Bridge Readiness
        </h2>
        <div className="text-xs text-[#4F4A41] space-y-1.5">
          <div>
            Express API bridge:{' '}
            <span className="font-medium text-[#172C2E]">
              {!healthState.checked
                ? 'Checking…'
                : healthState.ok
                  ? 'Connected'
                  : 'Offline / static preview'}
            </span>
          </div>
          <div>
            AI rationale endpoint (<span className="font-mono">/api/explain-recommendation</span>):{' '}
            <span className="font-medium text-[#172C2E]">
              {!healthState.checked
                ? 'Checking…'
                : healthState.aiConfigured
                  ? 'Server key detected (ready)'
                  : 'Requires GEMINI_API_KEY in Settings > Secrets'}
            </span>
          </div>
        </div>
      </section>

      <section className="bg-white border border-[#E1E9E7] rounded-lg p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-sm font-semibold text-[#172C2E]">
            Reset Demonstration Workspace
          </h2>
          <p className="text-xs text-[#6E6658] mt-0.5">
            Clears browser-local edits and restores the preliminary MSU CSE subjects and seven
            December 2026 research references.
          </p>
        </div>
        <button
          type="button"
          onClick={resetWorkspace}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#9E2F2B] bg-[#F8E8E7] hover:bg-[#F3D8D6] rounded-md shrink-0 whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Demo Data
        </button>
      </section>
    </div>
  );
}
