import { useMemo, useState } from 'react';
import {
  Background,
  Controls,
  Edge,
  MarkerType,
  Node,
  ReactFlow,
} from '@xyflow/react';
import { useWorkspace } from '../context/WorkspaceContext';
import { TARGET_ROLES } from '../data/seedData';
import { computeRoleAlignment, coverageLabel } from '../services/analytics';
import { CoverageLabel } from '../components/StatusText';
import { CoverageStatus, TargetRole } from '../types/domain';

export function SkillGapPage() {
  const { industryRecords, skillMappings, updateSkillMapping, filters, setFilters, addToast } =
    useWorkspace();
  const [viewMode, setViewMode] = useState<'table' | 'graph'>('table');
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null);

  const summary = useMemo(
    () => computeRoleAlignment(filters.targetRole, industryRecords, skillMappings),
    [filters.targetRole, industryRecords, skillMappings]
  );

  // Build React Flow graph connecting Academic Subjects -> Industry Skills -> Target Role
  const { nodes, edges } = useMemo(() => {
    const graphNodes: Node[] = [];
    const graphEdges: Edge[] = [];
    const subjectsAdded = new Set<string>();

    const roleNodeId = `role-${summary.role}`;
    graphNodes.push({
      id: roleNodeId,
      position: { x: 640, y: Math.max(80, (summary.rows.length * 76) / 2 - 30) },
      data: { label: `${summary.role}\n(${summary.alignmentScore !== null ? `${summary.alignmentScore}% aligned` : 'Insufficient data'})` },
      style: {
        background: '#112D32',
        color: '#FFFFFF',
        border: '1px solid #88BDBC',
        borderRadius: '8px',
        fontSize: '12px',
        fontWeight: 600,
        padding: '10px 14px',
        width: 210,
        whiteSpace: 'pre-line',
        textAlign: 'center',
      },
    });

    summary.rows.forEach((row, idx) => {
      const skillNodeId = `skill-${row.skill}`;
      const y = idx * 80 + 24;

      const borderColor =
        row.coverageStatus === 'confirmed_covered'
          ? '#1F6E4A'
          : row.coverageStatus === 'partially_covered'
            ? '#9A6314'
            : row.coverageStatus === 'confirmed_missing'
              ? '#9E2F2B'
              : '#6E6658';

      graphNodes.push({
        id: skillNodeId,
        position: { x: 310, y },
        data: { label: `${row.skill}\n${coverageLabel(row.coverageStatus)}` },
        style: {
          background: selectedSkill === row.skill ? '#E8F0EE' : '#FFFFFF',
          color: '#172C2E',
          border: `1.5px solid ${borderColor}`,
          borderRadius: '8px',
          fontSize: '11px',
          fontWeight: 600,
          padding: '8px 12px',
          width: 220,
          whiteSpace: 'pre-line',
        },
      });

      graphEdges.push({
        id: `e-${skillNodeId}-${roleNodeId}`,
        source: skillNodeId,
        target: roleNodeId,
        markerEnd: { type: MarkerType.ArrowClosed, color: '#254E58' },
        style: {
          stroke: row.coverageStatus === 'confirmed_missing' ? '#9E2F2B' : '#254E58',
          strokeWidth: row.gapPriority !== null && row.gapPriority >= 40 ? 2 : 1.25,
          opacity: 0.7,
        },
      });

      const primarySubject = row.relatedSubjectLabel.split('·')[0].trim();
      const subjId = `subj-${primarySubject}`;
      if (!subjectsAdded.has(subjId)) {
        subjectsAdded.add(subjId);
        graphNodes.push({
          id: subjId,
          position: { x: 20, y },
          data: { label: primarySubject },
          style: {
            background: '#F5F7F5',
            color: '#172C2E',
            border: '1px solid #E1E9E7',
            borderRadius: '8px',
            fontSize: '11px',
            fontWeight: 500,
            padding: '8px 12px',
            width: 195,
          },
        });
      }

      graphEdges.push({
        id: `e-${subjId}-${skillNodeId}`,
        source: subjId,
        target: skillNodeId,
        markerEnd: { type: MarkerType.ArrowClosed, color: '#88BDBC' },
        style: { stroke: '#88BDBC', strokeWidth: 1.5 },
      });
    });

    return { nodes: graphNodes, edges: graphEdges };
  }, [summary, selectedSkill]);

  const activeRow = summary.rows.find((r) => r.skill === selectedSkill) ?? summary.rows[0];

  const handleStatusChange = (skill: string, status: CoverageStatus) => {
    updateSkillMapping(skill, {
      coverageStatus: status,
      lastVerifiedDate: new Date().toLocaleDateString('en-IN'),
      lastVerifiedBy: 'Demonstration Faculty Reviewer',
    });
    addToast(`Updated "${skill}" to ${coverageLabel(status)}. Scores recalculated.`, 'success');
  };

  return (
    <div className="space-y-6">
      {/* Header & Role Selector */}
      <div className="bg-white border border-[#E1E9E7] rounded-lg p-5 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-lg font-bold text-[#172C2E]">
            Skill Gap Analysis & Verification Engine
          </h1>
          <p className="text-xs text-[#6E6658]">
            Change any skill&apos;s coverage status below to immediately recompute alignment scores,
            gap priorities, charts, and simulator baselines. Subject names alone never confirm
            complete practical coverage.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <select
            value={filters.targetRole}
            onChange={(e) => {
              setFilters((f) => ({ ...f, targetRole: e.target.value as TargetRole }));
              setSelectedSkill(null);
            }}
            className="text-xs font-medium bg-[#F5F7F5] border border-[#E1E9E7] rounded-md px-3 py-2 text-[#172C2E]"
            aria-label="Target role"
          >
            {TARGET_ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

          <div className="inline-flex items-center p-1 bg-[#F5F7F5] border border-[#E1E9E7] rounded-md">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`px-3 py-1 text-xs font-medium rounded ${
                viewMode === 'table' ? 'bg-white text-[#172C2E] shadow-xs' : 'text-[#6E6658]'
              }`}
            >
              Comparison Table
            </button>
            <button
              type="button"
              onClick={() => setViewMode('graph')}
              className={`px-3 py-1 text-xs font-medium rounded ${
                viewMode === 'graph' ? 'bg-white text-[#172C2E] shadow-xs' : 'text-[#6E6658]'
              }`}
            >
              Relationship Graph
            </button>
          </div>
        </div>
      </div>

      {/* Role Summary Strip */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E1E9E7] rounded-lg p-4">
          <div className="text-xs text-[#6E6658]">Overall alignment score</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-[#254E58] tabular-nums">
            {summary.alignmentScore !== null
              ? `${summary.alignmentScore}%`
              : 'Not enough verified data'}
          </div>
        </div>
        <div className="bg-white border border-[#E1E9E7] rounded-lg p-4">
          <div className="text-xs text-[#6E6658]">Relevant postings (sample)</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-[#172C2E] tabular-nums">
            {summary.totalRelevantPostings}
          </div>
        </div>
        <div className="bg-white border border-[#E1E9E7] rounded-lg p-4">
          <div className="text-xs text-[#6E6658]">Awaiting verification</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-[#9A6314] tabular-nums">
            {summary.unverifiedProportion}%
          </div>
          <div className="text-[11px] text-[#6E6658] tabular-nums">
            {summary.unverifiedSkillCount} of {summary.totalSkillsTracked} excluded from score
          </div>
        </div>
        <div className="bg-white border border-[#E1E9E7] rounded-lg p-4">
          <div className="text-xs text-[#6E6658]">High-priority gaps (≥ 40)</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-[#9E2F2B] tabular-nums">
            {summary.highPriorityGapCount}
          </div>
        </div>
      </div>

      {!summary.hasSufficientData && summary.insufficientReason && (
        <div className="bg-[#F9F0E1]/70 border border-[#9A6314]/25 rounded-lg px-4 py-3 text-xs text-[#6E4A10]">
          <strong>Not enough verified data:</strong> {summary.insufficientReason}
        </div>
      )}

      {viewMode === 'table' ? (
        <div className="bg-white border border-[#E1E9E7] rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E1E9E7] bg-[#F5F7F5]/60 text-xs font-medium text-[#6E6658]">
                  <th className="py-3 px-5">Skill & Priority</th>
                  <th className="py-3 px-4 text-right">Postings</th>
                  <th className="py-3 px-4">Related Subject</th>
                  <th className="py-3 px-4">Syllabus Evidence</th>
                  <th className="py-3 px-4">Coverage Status</th>
                  <th className="py-3 px-5 text-right">Gap Priority</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E1E9E7] text-sm">
                {summary.rows.map((row) => (
                  <tr
                    key={row.skill}
                    onClick={() => setSelectedSkill(row.skill)}
                    className={`align-top cursor-pointer transition-colors ${
                      selectedSkill === row.skill ? 'bg-[#F5F7F5]' : 'hover:bg-[#F5F7F5]/50'
                    }`}
                  >
                    <td className="py-3.5 px-5 min-w-[200px]">
                      <div className="font-semibold text-[#172C2E]">{row.skill}</div>
                      <div className="text-[11px] text-[#6E6658] mt-0.5">
                        {row.industryPriority} priority · Confidence: {row.confidence}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-xs tabular-nums text-[#4F4A41] whitespace-nowrap">
                      {row.relevantPostingCount}/{row.totalRelevantPostings}
                      {row.skillDemand !== null && (
                        <div className="text-[11px] text-[#6E6658]">{row.skillDemand}%</div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#172C2E] min-w-[160px]">
                      {row.relatedSubjectLabel}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#4F4A41] max-w-xs leading-relaxed">
                      {row.syllabusEvidence}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <div className="space-y-1.5">
                        <CoverageLabel status={row.coverageStatus} />
                        <select
                          aria-label={`Set coverage status for ${row.skill}`}
                          value={row.coverageStatus}
                          onChange={(e) =>
                            handleStatusChange(row.skill, e.target.value as CoverageStatus)
                          }
                          className="block w-full text-xs bg-[#F5F7F5] border border-[#E1E9E7] rounded px-2 py-1 text-[#172C2E]"
                        >
                          <option value="confirmed_covered">Confirmed covered (1.0)</option>
                          <option value="partially_covered">Partially covered (0.5)</option>
                          <option value="confirmed_missing">Confirmed missing (0.0)</option>
                          <option value="not_yet_verified">Not yet verified (excl.)</option>
                        </select>
                      </div>
                    </td>
                    <td className="py-3.5 px-5 text-right font-mono text-xs font-semibold tabular-nums text-[#254E58] whitespace-nowrap">
                      {row.gapPriority !== null ? row.gapPriority.toFixed(1) : 'Pending'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-white border border-[#E1E9E7] rounded-lg overflow-hidden h-[560px]">
            <ReactFlow
              nodes={nodes}
              edges={edges}
              fitView
              onNodeClick={(_e, node) => {
                if (node.id.startsWith('skill-')) {
                  setSelectedSkill(node.id.replace('skill-', ''));
                }
              }}
              nodesDraggable={false}
              nodesConnectable={false}
            >
              <Background color="#E1E9E7" gap={20} />
              <Controls showInteractive={false} />
            </ReactFlow>
          </div>

          <div className="lg:col-span-4 bg-white border border-[#E1E9E7] rounded-lg p-5 space-y-4">
            <div className="text-xs font-medium text-[#6E6658]">
              Evidence Panel · Subjects → Skills → Role
            </div>
            {activeRow ? (
              <div className="space-y-4">
                <div>
                  <h2 className="font-display text-base font-bold text-[#172C2E]">
                    {activeRow.skill}
                  </h2>
                  <div className="mt-1">
                    <CoverageLabel status={activeRow.coverageStatus} />
                  </div>
                </div>
                <div className="space-y-1 text-xs">
                  <div className="font-medium text-[#6E6658]">Related Academic Subject</div>
                  <div className="text-[#172C2E]">{activeRow.relatedSubjectLabel}</div>
                </div>
                <div className="space-y-1 text-xs">
                  <div className="font-medium text-[#6E6658]">Syllabus Evidence</div>
                  <textarea
                    rows={3}
                    value={activeRow.syllabusEvidence}
                    onChange={(e) =>
                      updateSkillMapping(activeRow.skill, { syllabusEvidence: e.target.value })
                    }
                    className="w-full bg-[#F5F7F5] border border-[#E1E9E7] rounded-md p-2 text-xs text-[#172C2E]"
                  />
                </div>
                <div className="space-y-1 text-xs">
                  <div className="font-medium text-[#6E6658]">Recommended Improvement</div>
                  <div className="text-[#4F4A41] leading-relaxed">
                    {activeRow.recommendedImprovement}
                  </div>
                </div>
                <div className="space-y-1.5 text-xs">
                  <label className="font-medium text-[#6E6658] block">Update coverage state</label>
                  <select
                    value={activeRow.coverageStatus}
                    onChange={(e) =>
                      handleStatusChange(activeRow.skill, e.target.value as CoverageStatus)
                    }
                    className="w-full bg-[#F5F7F5] border border-[#E1E9E7] rounded-md px-2.5 py-2 text-xs text-[#172C2E]"
                  >
                    <option value="confirmed_covered">Confirmed covered (1.0)</option>
                    <option value="partially_covered">Partially covered (0.5)</option>
                    <option value="confirmed_missing">Confirmed missing (0.0)</option>
                    <option value="not_yet_verified">Not yet verified (excl.)</option>
                  </select>
                </div>
              </div>
            ) : (
              <p className="text-xs text-[#6E6658]">Click any skill node to inspect evidence.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
