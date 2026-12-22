import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { RotateCcw } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { TARGET_ROLES } from '../data/seedData';
import { coverageLabel, simulateProposals } from '../services/analytics';
import { CoverageLabel } from '../components/StatusText';
import { TargetRole } from '../types/domain';

export function SimulatorPage() {
  const {
    industryRecords,
    skillMappings,
    simulatorProposals,
    toggleSimulatorProposal,
    setProposalTargetCoverage,
    resetSimulator,
    filters,
    setFilters,
  } = useWorkspace();

  const [compareIndividual, setCompareIndividual] = useState(true);

  const enabledProposals = useMemo(
    () => simulatorProposals.filter((p) => p.enabled),
    [simulatorProposals]
  );

  const simulation = useMemo(
    () =>
      simulateProposals(
        filters.targetRole,
        industryRecords,
        skillMappings,
        enabledProposals
      ),
    [filters.targetRole, industryRecords, skillMappings, enabledProposals]
  );

  // Side-by-side comparison across individual proposals
  const individualComparison = useMemo(() => {
    return simulatorProposals.map((p) => {
      const res = simulateProposals(filters.targetRole, industryRecords, skillMappings, [p]);
      return {
        id: p.id,
        title: p.title,
        subject: p.subjectLabel,
        effort: p.effort,
        baseline: res.baseline.alignmentScore,
        after: res.simulated.alignmentScore,
        delta: res.delta,
        affectsRole: res.skillsChanged.length > 0,
      };
    });
  }, [simulatorProposals, filters.targetRole, industryRecords, skillMappings]);

  const chartData = useMemo(() => {
    return [
      {
        name: 'Current Verified Baseline',
        alignment: simulation.baseline.alignmentScore ?? 0,
        highGaps: simulation.baseline.highPriorityGapCount,
      },
      {
        name: 'Hypothetical Simulated',
        alignment: simulation.simulated.alignmentScore ?? 0,
        highGaps: simulation.simulated.highPriorityGapCount,
      },
    ];
  }, [simulation]);

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#E1E9E7] rounded-lg p-5 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-medium text-[#9A6314]">
            Hypothetical What-If Analysis · Not Official Curriculum State
          </div>
          <h1 className="font-display text-lg font-bold text-[#172C2E]">
            Curriculum Simulator
          </h1>
          <p className="text-xs text-[#6E6658]">
            Toggle proposed lab or syllabus enhancements below to model hypothetical alignment shifts
            for a target role without modifying your verified baseline records.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <select
            value={filters.targetRole}
            onChange={(e) =>
              setFilters((f) => ({ ...f, targetRole: e.target.value as TargetRole }))
            }
            className="text-xs font-medium bg-[#F5F7F5] border border-[#E1E9E7] rounded-md px-3 py-2 text-[#172C2E]"
            aria-label="Target role for simulation"
          >
            {TARGET_ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={resetSimulator}
            disabled={enabledProposals.length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#4F4A41] bg-[#F5F7F5] hover:bg-[#E1E9E7]/80 border border-[#E1E9E7] rounded-md disabled:opacity-50"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Scenario
          </button>
        </div>
      </div>

      {/* Simulated KPI Delta Strip */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E1E9E7] rounded-lg p-5">
          <div className="text-xs text-[#6E6658]">Baseline verified alignment</div>
          <div className="mt-1.5 font-mono text-2xl font-semibold text-[#172C2E] tabular-nums">
            {simulation.baseline.alignmentScore !== null
              ? `${simulation.baseline.alignmentScore}%`
              : 'Insufficient data'}
          </div>
          <div className="text-[11px] text-[#6E6658] mt-1 tabular-nums">
            n = {simulation.baseline.totalRelevantPostings} reference posting
            {simulation.baseline.totalRelevantPostings === 1 ? '' : 's'}
          </div>
        </div>

        <div className="bg-white border border-[#254E58]/35 rounded-lg p-5">
          <div className="text-xs text-[#254E58] font-medium">Simulated alignment (hypothetical)</div>
          <div className="mt-1.5 font-mono text-2xl font-semibold text-[#254E58] tabular-nums">
            {simulation.simulated.alignmentScore !== null
              ? `${simulation.simulated.alignmentScore}%`
              : 'Insufficient data'}
          </div>
          <div className="text-[11px] text-[#6E6658] mt-1">
            {enabledProposals.length} proposal{enabledProposals.length === 1 ? '' : 's'} selected
          </div>
        </div>

        <div className="bg-white border border-[#E1E9E7] rounded-lg p-5">
          <div className="text-xs text-[#6E6658]">Potential alignment change</div>
          <div
            className={`mt-1.5 font-mono text-2xl font-semibold tabular-nums ${
              simulation.delta !== null && simulation.delta > 0
                ? 'text-[#1F6E4A]'
                : 'text-[#4F4A41]'
            }`}
          >
            {simulation.delta !== null
              ? `${simulation.delta >= 0 ? '+' : ''}${simulation.delta.toFixed(1)} pts`
              : 'N/A'}
          </div>
          <div className="text-[11px] text-[#6E6658] mt-1">
            {simulation.skillsChanged.length} skill{simulation.skillsChanged.length === 1 ? '' : 's'}{' '}
            affected in this role
          </div>
        </div>

        <div className="bg-white border border-[#E1E9E7] rounded-lg p-5">
          <div className="text-xs text-[#6E6658]">High-priority gaps remaining</div>
          <div className="mt-1.5 font-mono text-2xl font-semibold text-[#172C2E] tabular-nums">
            {simulation.simulated.highPriorityGapCount}
          </div>
          <div className="text-[11px] text-[#6E6658] mt-1 tabular-nums">
            Down from {simulation.baseline.highPriorityGapCount} in baseline
          </div>
        </div>
      </div>

      {/* Main Simulator Split */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white border border-[#E1E9E7] rounded-lg overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#E1E9E7] flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-[#172C2E]">
              Select Proposed Curriculum Changes
            </h2>
            <span className="text-xs text-[#6E6658]">{simulatorProposals.length} options</span>
          </div>
          <div className="divide-y divide-[#E1E9E7]">
            {simulatorProposals.map((prop) => {
              const affectsCurrentRole = prop.skillsAffected.some((sk) =>
                simulation.baseline.rows.some((r) => r.skill === sk)
              );

              return (
                <div
                  key={prop.id}
                  className={`p-5 transition-colors ${prop.enabled ? 'bg-[#F5F7F5]' : 'bg-white'}`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <label className="flex items-start gap-3 cursor-pointer flex-1 min-w-0">
                      <input
                        type="checkbox"
                        checked={prop.enabled}
                        onChange={() => toggleSimulatorProposal(prop.id)}
                        className="mt-1 w-4 h-4 accent-[#254E58] shrink-0"
                      />
                      <div className="space-y-1 min-w-0">
                        <div className="text-sm font-semibold text-[#172C2E]">{prop.title}</div>
                        <div className="text-xs text-[#254E58]">
                          {prop.subjectLabel} · Effort: {prop.effort} · {prop.implementationTerm}
                        </div>
                        <p className="text-xs text-[#4F4A41] leading-relaxed">{prop.description}</p>
                        <div className="text-[11px] text-[#6E6658]">
                          Evidence: {prop.industryEvidence}
                          {!affectsCurrentRole && (
                            <span className="text-[#9A6314]">
                              {' '}
                              · No direct impact on {filters.targetRole}
                            </span>
                          )}
                        </div>
                      </div>
                    </label>

                    <div className="shrink-0">
                      <select
                        aria-label={`Target coverage for ${prop.title}`}
                        value={prop.targetCoverage}
                        onChange={(e) =>
                          setProposalTargetCoverage(
                            prop.id,
                            e.target.value as 'confirmed_covered' | 'partially_covered'
                          )
                        }
                        className="text-xs bg-white border border-[#E1E9E7] rounded px-2 py-1.5 text-[#172C2E]"
                      >
                        <option value="confirmed_covered">Target: Covered (1.0)</option>
                        <option value="partially_covered">Target: Partial (0.5)</option>
                      </select>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#E1E9E7] rounded-lg p-5">
            <h2 className="font-display text-sm font-semibold text-[#172C2E] mb-1">
              Hypothetical Alignment Comparison
            </h2>
            <p className="text-xs text-[#6E6658] mb-4">
              {filters.targetRole} — modeled assuming selected labs achieve target coverage.
            </p>
            <div className="h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E1E9E7" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#4F4A41' }} />
                  <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11, fill: '#6E6658' }} />
                  <Tooltip
                    formatter={(value: unknown) => [`${Number(value).toFixed(1)}%`, 'Alignment']}
                    contentStyle={{ fontSize: '12px', borderColor: '#E1E9E7', borderRadius: '6px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar
                    dataKey="alignment"
                    name="Alignment score (%)"
                    fill="#254E58"
                    radius={[4, 4, 0, 0]}
                    barSize={56}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white border border-[#E1E9E7] rounded-lg p-5 space-y-3">
            <h2 className="font-display text-sm font-semibold text-[#172C2E]">
              Skills Changed in This Scenario
            </h2>
            {simulation.skillsChanged.length === 0 ? (
              <p className="text-xs text-[#6E6658] py-4">
                Enable one or more proposals linked to <strong>{filters.targetRole}</strong> to see
                skill-level coverage shifts.
              </p>
            ) : (
              <ul className="divide-y divide-[#E1E9E7] text-xs">
                {simulation.skillsChanged.map((ch) => (
                  <li key={ch.skill} className="py-3 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#172C2E]">{ch.skill}</span>
                      <span className="font-mono text-[11px] text-[#6E6658] tabular-nums">
                        {ch.demand !== null ? `${ch.demand}% posting share` : ''}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <CoverageLabel status={ch.before} />
                      <span className="text-[#6E6658]">→</span>
                      <CoverageLabel status={ch.after} />
                      <span className="text-[#6E6658]">({coverageLabel(ch.after)} — hypothetical)</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Side-by-Side Comparison Matrix */}
      <section className="bg-white border border-[#E1E9E7] rounded-lg overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E1E9E7] flex items-center justify-between">
          <div>
            <h2 className="font-display text-sm font-semibold text-[#172C2E]">
              Side-by-Side Proposal Impact Matrix ({filters.targetRole})
            </h2>
            <p className="text-xs text-[#6E6658]">
              Hypothetical isolated effect of each proposed change if implemented individually.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCompareIndividual((v) => !v)}
            className="text-xs font-medium text-[#254E58] hover:underline"
          >
            {compareIndividual ? 'Hide' : 'Show'}
          </button>
        </div>

        {compareIndividual && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E1E9E7] bg-[#F5F7F5]/60 text-[#6E6658]">
                  <th className="py-3 px-5">Proposed Change</th>
                  <th className="py-3 px-4">Subject</th>
                  <th className="py-3 px-4">Effort</th>
                  <th className="py-3 px-4 text-right">Baseline</th>
                  <th className="py-3 px-4 text-right">After (Hypothetical)</th>
                  <th className="py-3 px-5 text-right">Delta</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E1E9E7]">
                {individualComparison.map((item) => (
                  <tr key={item.id} className="hover:bg-[#F5F7F5]/50">
                    <td className="py-3 px-5 font-medium text-[#172C2E]">{item.title}</td>
                    <td className="py-3 px-4 text-[#4F4A41]">{item.subject}</td>
                    <td className="py-3 px-4 text-[#6E6658]">{item.effort}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#4F4A41]">
                      {item.baseline !== null ? `${item.baseline}%` : '—'}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#172C2E]">
                      {item.after !== null ? `${item.after}%` : '—'}
                    </td>
                    <td
                      className={`py-3 px-5 text-right font-mono font-semibold tabular-nums ${
                        item.delta !== null && item.delta > 0 ? 'text-[#1F6E4A]' : 'text-[#6E6658]'
                      }`}
                    >
                      {!item.affectsRole
                        ? 'No direct link'
                        : item.delta !== null
                          ? `${item.delta >= 0 ? '+' : ''}${item.delta.toFixed(1)} pts`
                          : 'N/A'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
