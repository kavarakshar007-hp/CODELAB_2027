import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from 'recharts';
import { ArrowRight, Info } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { TARGET_ROLES } from '../data/seedData';
import {
  computeAllRolesSummary,
  computeRoleAlignment,
  getTopSkillsFromPostings,
} from '../services/analytics';
import { AcademicYear, TargetRole } from '../types/domain';

export function OverviewPage() {
  const { subjects, industryRecords, skillMappings, recommendations, filters, setFilters } =
    useWorkspace();

  const availableSectors = useMemo(() => {
    const set = new Set(industryRecords.map((r) => r.sector));
    return ['All Sectors', ...Array.from(set)];
  }, [industryRecords]);

  const availableRegions = useMemo(() => {
    const set = new Set(industryRecords.map((r) => r.region));
    return ['All Regions', ...Array.from(set)];
  }, [industryRecords]);

  const filteredIndustry = useMemo(() => {
    return industryRecords.filter((r) => {
      if (filters.sector !== 'All Sectors' && r.sector !== filters.sector) return false;
      if (filters.region !== 'All Regions' && r.region !== filters.region) return false;
      return true;
    });
  }, [industryRecords, filters.sector, filters.region]);

  const filteredSubjects = useMemo(() => {
    if (filters.academicYear === 'All Years') return subjects;
    return subjects.filter((s) => s.year === filters.academicYear);
  }, [subjects, filters.academicYear]);

  const roleSummary = useMemo(
    () => computeRoleAlignment(filters.targetRole, filteredIndustry, skillMappings),
    [filters.targetRole, filteredIndustry, skillMappings]
  );

  const allRolesSummary = useMemo(
    () => computeAllRolesSummary(filteredIndustry, skillMappings),
    [filteredIndustry, skillMappings]
  );

  const topSkills = useMemo(() => getTopSkillsFromPostings(filteredIndustry), [filteredIndustry]);

  const totalJobPostings = filteredIndustry.filter((r) => r.recordType === 'job_posting').length;
  const totalUniqueSkills = useMemo(() => {
    const s = new Set<string>();
    filteredIndustry.forEach((r) => r.skills.forEach((sk) => s.add(sk.name)));
    return s.size;
  }, [filteredIndustry]);

  // Demand vs Coverage chart data
  const demandVsCoverageData = useMemo(() => {
    return roleSummary.rows.map((row) => ({
      name: row.skill.length > 20 ? `${row.skill.slice(0, 18)}…` : row.skill,
      fullName: row.skill,
      demand: row.skillDemand ?? 0,
      coveragePct: row.coverageValue !== null ? row.coverageValue * 100 : 0,
      unverified: row.coverageValue === null,
    }));
  }, [roleSummary.rows]);

  // Year-wise curriculum distribution
  const yearBreakdown = useMemo(() => {
    const years: AcademicYear[] = ['Second Year', 'Third Year', 'Fourth Year'];
    return years.map((yr) => {
      const list = subjects.filter((s) => s.year === yr);
      return {
        year: yr,
        core: list.filter((s) => !s.isElective).length,
        elective: list.filter((s) => s.isElective).length,
        needsReview: list.filter((s) => s.verificationStatus === 'needs_review').length,
      };
    });
  }, [subjects]);

  // Role comparison bar chart
  const roleCompareData = useMemo(
    () =>
      allRolesSummary.map((r) => ({
        role:
          r.role === 'Software Development Engineer'
            ? 'SDE'
            : r.role === 'Cloud / DevOps Engineer'
              ? 'Cloud/DevOps'
              : r.role === 'Cybersecurity Analyst'
                ? 'Security'
                : r.role === 'Full-Stack Developer'
                  ? 'Full-Stack'
                  : r.role,
        fullRole: r.role,
        alignment: r.alignmentScore ?? 0,
        verified: r.hasSufficientData,
        postings: r.totalRelevantPostings,
      })),
    [allRolesSummary]
  );

  // Skill gap priority matrix (demand vs coverage)
  const scatterData = useMemo(() => {
    return roleSummary.rows
      .filter((r) => r.skillDemand !== null && r.coverageValue !== null)
      .map((r) => ({
        skill: r.skill,
        demand: r.skillDemand ?? 0,
        coverage: (r.coverageValue ?? 0) * 100,
        gapPriority: r.gapPriority ?? 0,
      }));
  }, [roleSummary.rows]);

  const recentRecs = recommendations.slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Methodology & Filter Bar */}
      <div className="bg-white border border-[#E1E9E7] rounded-lg p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label htmlFor="ov-year" className="text-xs font-medium text-[#6E6658]">
              Year
            </label>
            <select
              id="ov-year"
              value={filters.academicYear}
              onChange={(e) =>
                setFilters((f) => ({
                  ...f,
                  academicYear: e.target.value as AcademicYear | 'All Years',
                }))
              }
              className="text-xs font-medium bg-[#F5F7F5] border border-[#E1E9E7] rounded-md px-2.5 py-1.5 text-[#172C2E]"
            >
              <option value="All Years">All Years</option>
              <option value="Second Year">Second Year</option>
              <option value="Third Year">Third Year</option>
              <option value="Fourth Year">Fourth Year</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="ov-role" className="text-xs font-medium text-[#6E6658]">
              Target Role
            </label>
            <select
              id="ov-role"
              value={filters.targetRole}
              onChange={(e) =>
                setFilters((f) => ({ ...f, targetRole: e.target.value as TargetRole }))
              }
              className="text-xs font-medium bg-[#F5F7F5] border border-[#E1E9E7] rounded-md px-2.5 py-1.5 text-[#172C2E]"
            >
              {TARGET_ROLES.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="ov-sector" className="text-xs font-medium text-[#6E6658]">
              Sector
            </label>
            <select
              id="ov-sector"
              value={filters.sector}
              onChange={(e) => setFilters((f) => ({ ...f, sector: e.target.value }))}
              className="text-xs font-medium bg-[#F5F7F5] border border-[#E1E9E7] rounded-md px-2.5 py-1.5 text-[#172C2E]"
            >
              {availableSectors.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="ov-region" className="text-xs font-medium text-[#6E6658]">
              Region
            </label>
            <select
              id="ov-region"
              value={filters.region}
              onChange={(e) => setFilters((f) => ({ ...f, region: e.target.value }))}
              className="text-xs font-medium bg-[#F5F7F5] border border-[#E1E9E7] rounded-md px-2.5 py-1.5 text-[#172C2E]"
            >
              {availableRegions.map((reg) => (
                <option key={reg} value={reg}>
                  {reg}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#6E6658]">
          <Info className="w-3.5 h-3.5 shrink-0 text-[#254E58]" />
          <span>
            Preliminary demonstration dataset · Unverified skills excluded from alignment score.
          </span>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white border border-[#E1E9E7] rounded-lg p-5">
          <div className="text-xs font-medium text-[#6E6658]">Subjects analyzed</div>
          <div className="mt-2 font-mono text-2xl font-semibold text-[#172C2E] tabular-nums">
            {filteredSubjects.length}
          </div>
          <div className="mt-1 text-xs text-[#6E6658]">
            {filters.academicYear} · MSU CSE (prelim.)
          </div>
        </div>

        <div className="bg-white border border-[#E1E9E7] rounded-lg p-5">
          <div className="text-xs font-medium text-[#6E6658]">Job descriptions analyzed</div>
          <div className="mt-2 font-mono text-2xl font-semibold text-[#172C2E] tabular-nums">
            {totalJobPostings}
          </div>
          <div className="mt-1 text-xs text-[#6E6658]">
            Excludes portal-level refs
          </div>
        </div>

        <div className="bg-white border border-[#E1E9E7] rounded-lg p-5">
          <div className="text-xs font-medium text-[#6E6658]">Industry skills identified</div>
          <div className="mt-2 font-mono text-2xl font-semibold text-[#172C2E] tabular-nums">
            {totalUniqueSkills}
          </div>
          <div className="mt-1 text-xs text-[#6E6658]">
            Across filtered records
          </div>
        </div>

        <div className="bg-white border border-[#E1E9E7] rounded-lg p-5">
          <div className="text-xs font-medium text-[#6E6658]">Curriculum alignment score</div>
          <div className="mt-2 font-mono text-2xl font-semibold text-[#254E58] tabular-nums">
            {roleSummary.alignmentScore !== null
              ? `${roleSummary.alignmentScore}%`
              : 'Insufficient'}
          </div>
          <div className="mt-1 text-xs text-[#6E6658] tabular-nums">
            {roleSummary.unverifiedProportion}% awaiting verification
          </div>
        </div>

        <div className="bg-white border border-[#E1E9E7] rounded-lg p-5">
          <div className="text-xs font-medium text-[#6E6658]">Potential high-priority gaps</div>
          <div className="mt-2 font-mono text-2xl font-semibold text-[#9E2F2B] tabular-nums">
            {roleSummary.highPriorityGapCount}
          </div>
          <div className="mt-1 text-xs text-[#6E6658]">
            Gap priority ≥ 40 (verified only)
          </div>
        </div>
      </div>

      {/* Primary Charts Row */}
      <div className="grid lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white border border-[#E1E9E7] rounded-lg p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
            <div>
              <h2 className="font-display text-base font-semibold text-[#172C2E]">
                Industry demand vs. academic coverage
              </h2>
              <p className="text-xs text-[#6E6658] mt-0.5 tabular-nums">
                {filters.targetRole} · Sample: n = {roleSummary.totalRelevantPostings} reference
                posting{roleSummary.totalRelevantPostings === 1 ? '' : 's'}
              </p>
            </div>
            <Link
              to="/workspace/gaps"
              className="text-xs font-medium text-[#254E58] hover:underline"
            >
              Verify skills →
            </Link>
          </div>

          {roleSummary.totalRelevantPostings === 0 ? (
            <div className="h-[280px] flex flex-col items-center justify-center text-center px-6 border border-dashed border-[#E1E9E7] rounded-lg bg-[#F5F7F5]/60">
              <p className="text-sm font-medium text-[#172C2E]">Not enough verified data</p>
              <p className="text-xs text-[#6E6658] mt-1 max-w-sm">
                No individual job-posting records match the current role, sector, and region filters.
              </p>
            </div>
          ) : (
            <div className="h-[290px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={demandVsCoverageData}
                  margin={{ top: 8, right: 12, left: -12, bottom: 38 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E1E9E7" vertical={false} />
                  <XAxis
                    dataKey="name"
                    angle={-25}
                    textAnchor="end"
                    interval={0}
                    tick={{ fontSize: 11, fill: '#4F4A41' }}
                    height={56}
                  />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#6E6658' }} unit="%" />
                  <Tooltip
                    formatter={(value: unknown, name: unknown) => [
                      `${Number(value).toFixed(1)}%`,
                      name === 'demand' ? 'Posting share (sample)' : 'Verified coverage',
                    ]}
                    contentStyle={{
                      fontSize: '12px',
                      borderColor: '#E1E9E7',
                      borderRadius: '6px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '6px' }} />
                  <Bar
                    dataKey="demand"
                    name="Posting share"
                    fill="#254E58"
                    radius={[3, 3, 0, 0]}
                  />
                  <Bar
                    dataKey="coveragePct"
                    name="Verified coverage"
                    fill="#88BDBC"
                    radius={[3, 3, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        <section className="lg:col-span-5 bg-white border border-[#E1E9E7] rounded-lg p-5">
          <div className="mb-4">
            <h2 className="font-display text-base font-semibold text-[#172C2E]">
              Role-wise alignment comparison
            </h2>
            <p className="text-xs text-[#6E6658] mt-0.5">
              Only roles with verified coverage & postings display computed scores.
            </p>
          </div>
          <div className="h-[290px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={roleCompareData}
                layout="vertical"
                margin={{ top: 4, right: 24, left: 10, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E1E9E7" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: '#6E6658' }} unit="%" />
                <YAxis
                  dataKey="role"
                  type="category"
                  width={92}
                  tick={{ fontSize: 11, fill: '#172C2E' }}
                />
                <Tooltip
                  formatter={(value: unknown, _name: unknown, item: { payload?: { verified?: boolean; postings?: number } }) => {
                    if (!item?.payload?.verified) {
                      return ['Not enough verified data', 'Alignment'];
                    }
                    return [`${Number(value).toFixed(1)}% (n=${item.payload.postings})`, 'Alignment'];
                  }}
                  contentStyle={{
                    fontSize: '12px',
                    borderColor: '#E1E9E7',
                    borderRadius: '6px',
                  }}
                />
                <Bar dataKey="alignment" radius={[0, 3, 3, 0]}>
                  {roleCompareData.map((entry) => (
                    <Cell
                      key={entry.role}
                      fill={
                        !entry.verified
                          ? '#E1E9E7'
                          : entry.fullRole === filters.targetRole
                            ? '#112D32'
                            : '#88BDBC'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Secondary Analytics Row */}
      <div className="grid lg:grid-cols-12 gap-6">
        <section className="lg:col-span-4 bg-white border border-[#E1E9E7] rounded-lg p-5">
          <div className="mb-4">
            <h2 className="font-display text-base font-semibold text-[#172C2E]">
              Year-wise curriculum structure
            </h2>
            <p className="text-xs text-[#6E6658] mt-0.5">
              Core vs. optional electives (preliminary MSU CSE list).
            </p>
          </div>
          <div className="h-[230px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={yearBreakdown} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E1E9E7" vertical={false} />
                <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#4F4A41' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#6E6658' }} />
                <Tooltip contentStyle={{ fontSize: '12px', borderColor: '#E1E9E7', borderRadius: '6px' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="core" name="Core subjects" stackId="a" fill="#254E58" />
                <Bar dataKey="elective" name="Electives" stackId="a" fill="#88BDBC" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="lg:col-span-4 bg-white border border-[#E1E9E7] rounded-lg p-5">
          <div className="mb-4">
            <h2 className="font-display text-base font-semibold text-[#172C2E]">
              Skill-gap priority matrix
            </h2>
            <p className="text-xs text-[#6E6658] mt-0.5">
              Verified skills plotted by posting share vs. coverage (%).
            </p>
          </div>
          {scatterData.length === 0 ? (
            <div className="h-[230px] flex items-center justify-center text-xs text-[#6E6658] border border-dashed border-[#E1E9E7] rounded-md">
              Verify skills for this role to populate the matrix.
            </div>
          ) : (
            <div className="h-[230px]">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 10, right: 16, left: -16, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E1E9E7" />
                  <XAxis
                    type="number"
                    dataKey="demand"
                    name="Posting share"
                    domain={[0, 100]}
                    unit="%"
                    tick={{ fontSize: 11, fill: '#6E6658' }}
                  />
                  <YAxis
                    type="number"
                    dataKey="coverage"
                    name="Coverage"
                    domain={[0, 100]}
                    unit="%"
                    tick={{ fontSize: 11, fill: '#6E6658' }}
                  />
                  <ZAxis type="number" dataKey="gapPriority" range={[60, 260]} name="Gap priority" />
                  <Tooltip
                    cursor={{ strokeDasharray: '3 3' }}
                    formatter={(val: unknown, name: unknown) => [`${val}`, String(name)]}
                    labelFormatter={(_label, payload) => payload?.[0]?.payload?.skill ?? ''}
                    contentStyle={{ fontSize: '12px', borderColor: '#E1E9E7', borderRadius: '6px' }}
                  />
                  <Scatter data={scatterData} fill="#254E58" fillOpacity={0.8} />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        <section className="lg:col-span-4 bg-white border border-[#E1E9E7] rounded-lg p-5">
          <div className="flex items-baseline justify-between mb-3">
            <h2 className="font-display text-base font-semibold text-[#172C2E]">
              Most cited reference skills
            </h2>
            <Link to="/workspace/industry" className="text-xs font-medium text-[#254E58] hover:underline">
              Dataset →
            </Link>
          </div>
          <p className="text-xs text-[#6E6658] mb-3">
            Raw mention counts across {totalJobPostings} research posting{totalJobPostings === 1 ? '' : 's'} (not market-wide %).
          </p>
          <ul className="divide-y divide-[#E1E9E7]">
            {topSkills.slice(0, 6).map((s) => (
              <li key={s.skill} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                <span className="font-medium text-[#172C2E] truncate">{s.skill}</span>
                <span className="font-mono tabular-nums text-[#4F4A41] shrink-0">
                  {s.postingCount} ref{s.postingCount === 1 ? '' : 's'}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Recommendations & Verification Status */}
      <div className="grid lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white border border-[#E1E9E7] rounded-lg p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-base font-semibold text-[#172C2E]">
              Recent curriculum recommendations
            </h2>
            <Link
              to="/workspace/recommendations"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#254E58] hover:underline"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-[#E1E9E7]">
            {recentRecs.map((rec) => (
              <div key={rec.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#172C2E] truncate">{rec.subjectLabel}</div>
                  <div className="text-xs text-[#4F4A41] mt-0.5">{rec.proposedEnhancements}</div>
                </div>
                <div className="text-xs text-[#6E6658] whitespace-nowrap shrink-0">
                  {rec.priority} priority · {rec.approvalState}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-5 bg-white border border-[#E1E9E7] rounded-lg p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-[#172C2E]">
              Methodology & data status
            </h2>
            <Link to="/workspace/sources" className="text-xs font-medium text-[#254E58] hover:underline">
              Audit sources →
            </Link>
          </div>
          <div className="space-y-3 text-xs leading-relaxed text-[#4F4A41]">
            <p className="font-mono text-[11px] bg-[#F5F7F5] border border-[#E1E9E7] rounded-md p-3 text-[#172C2E]">
              Skill Demand = (Relevant postings / Total role postings) × 100
              <br />
              Gap Priority = Skill Demand × (1 − Curriculum Coverage)
              <br />
              Alignment = Σ(Demand × Coverage) / Σ(Applicable Demand) × 100
            </p>
            <p>
              Coverage weights: Confirmed covered = <span className="font-mono">1.0</span>, Partially
              covered = <span className="font-mono">0.5</span>, Confirmed missing ={' '}
              <span className="font-mono">0.0</span>. Entries marked “Not yet verified” are excluded
              from the alignment score.
            </p>
            <p className="text-[#6E6658]">
              Current dataset: MSU CSE preliminary subjects (pending official syllabus PDF upload)
              and December 2026 research references.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
