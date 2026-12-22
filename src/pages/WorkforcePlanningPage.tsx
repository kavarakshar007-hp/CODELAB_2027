import { useMemo, useState } from 'react';
import { MapPin } from 'lucide-react';
import { SEED_WORKFORCE_DATA } from '../data/seedData';
import { useWorkspace } from '../context/WorkspaceContext';

const REGIONS = ['Gujarat', 'Vadodara', 'Ahmedabad', 'Surat'] as const;

export function WorkforcePlanningPage() {
  const { industryRecords } = useWorkspace();
  const [selectedRegion, setSelectedRegion] = useState<(typeof REGIONS)[number]>('Vadodara');
  const [showDemoTemplates, setShowDemoTemplates] = useState(true);

  const verifiedLocalPostings = useMemo(() => {
    return industryRecords.filter(
      (r) =>
        r.region.toLowerCase() === selectedRegion.toLowerCase() ||
        r.location.toLowerCase().includes(selectedRegion.toLowerCase())
    );
  }, [industryRecords, selectedRegion]);

  const demoRecords = useMemo(() => {
    if (!showDemoTemplates) return [];
    return SEED_WORKFORCE_DATA.filter((d) => d.region === selectedRegion);
  }, [selectedRegion, showDemoTemplates]);

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#E1E9E7] rounded-lg p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-lg font-bold text-[#172C2E]">
            Regional Workforce Planning
          </h1>
          <p className="text-xs text-[#6E6658]">
            District- and state-level planning lens. Verified geographical statistics are never
            invented—where local employer datasets are unavailable, an honest empty state is shown.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="inline-flex items-center p-1 bg-[#F5F7F5] border border-[#E1E9E7] rounded-md">
            {REGIONS.map((region) => (
              <button
                key={region}
                type="button"
                onClick={() => setSelectedRegion(region)}
                className={`px-3 py-1 text-xs font-medium rounded ${
                  selectedRegion === region ? 'bg-[#254E58] text-white' : 'text-[#4F4A41]'
                }`}
              >
                {region}
              </button>
            ))}
          </div>

          <label className="flex items-center gap-1.5 text-xs text-[#4F4A41] cursor-pointer whitespace-nowrap">
            <input
              type="checkbox"
              checked={showDemoTemplates}
              onChange={(e) => setShowDemoTemplates(e.target.checked)}
              className="accent-[#254E58]"
            />
            Show labelled demo templates
          </label>
        </div>
      </div>

      {/* Verified Local Evidence */}
      <section className="bg-white border border-[#E1E9E7] rounded-lg p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#254E58]" />
            <h2 className="font-display text-sm font-semibold text-[#172C2E]">
              Verified Industry Records — {selectedRegion}
            </h2>
          </div>
          <span className="font-mono text-xs text-[#6E6658] tabular-nums">
            {verifiedLocalPostings.length} local posting{verifiedLocalPostings.length === 1 ? '' : 's'}
          </span>
        </div>

        {verifiedLocalPostings.length === 0 ? (
          <div className="py-10 px-6 text-center border border-dashed border-[#E1E9E7] rounded-lg bg-[#F5F7F5]/50 space-y-1.5">
            <div className="text-sm font-medium text-[#172C2E]">
              No verified local job-posting records for {selectedRegion} yet
            </div>
            <p className="text-xs text-[#6E6658] max-w-md mx-auto">
              Import a district-tagged CSV/JSON dataset in Industry Intelligence to compute genuine
              regional skill counts for {selectedRegion}.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[#E1E9E7] text-xs">
            {verifiedLocalPostings.map((p) => (
              <li key={p.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="font-semibold text-[#172C2E]">{p.company}</span> — {p.jobTitle}
                  <div className="text-[#6E6658] mt-0.5">{p.location}</div>
                </div>
                <div className="text-[#4F4A41]">{p.role}</div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Explicitly Labelled Demonstration Planning Templates */}
      {showDemoTemplates && (
        <section className="space-y-4">
          <div className="text-xs font-medium text-[#9A6314]">
            Illustrative Demonstration Templates — Not Verified District Labour Statistics
          </div>

          {demoRecords.length === 0 ? (
            <div className="bg-white border border-[#E1E9E7] rounded-lg p-8 text-center text-xs text-[#6E6658]">
              No demonstration template entries are configured for {selectedRegion}.
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-5">
              {demoRecords.map((item) => (
                <article
                  key={item.id}
                  className="bg-white border border-[#E1E9E7] rounded-lg p-5 space-y-3"
                >
                  <div>
                    <div className="text-[11px] font-medium text-[#9A6314]">
                      Demonstration template · {item.region}
                    </div>
                    <h3 className="font-display text-base font-bold text-[#172C2E] mt-1">
                      {item.role}
                    </h3>
                    <div className="text-xs text-[#6E6658]">{item.sector}</div>
                  </div>
                  <div className="text-xs text-[#172C2E]">
                    <span className="font-medium text-[#6E6658]">Skill focus: </span>
                    {item.skillFocus.join(' · ')}
                  </div>
                  <div className="text-xs text-[#4F4A41] leading-relaxed">
                    <span className="font-medium text-[#172C2E]">Training requirement: </span>
                    {item.trainingNeed}
                  </div>
                  <div className="text-xs text-[#4F4A41] leading-relaxed">
                    <span className="font-medium text-[#172C2E]">Emerging capability: </span>
                    {item.emergingCapability}
                  </div>
                  <div className="pt-2 border-t border-[#E1E9E7] text-[11px] text-[#6E6658]">
                    {item.sourceNote}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
