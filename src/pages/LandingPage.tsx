import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Building2, Check, Compass, Landmark, Menu, X } from 'lucide-react';
import { LandingHeroViz } from '../components/LandingHeroViz';
import { BrandMark } from '../components/BrandMark';
import { CoverageLabel } from '../components/StatusText';
import { useWorkspace } from '../context/WorkspaceContext';
import { computeRoleAlignment } from '../services/analytics';
import { TARGET_ROLES } from '../data/seedData';
import { TargetRole } from '../types/domain';

const CAMPUS_PHOTO = '/src/assets/images/institutional_campus_hall_1797927656113.jpg';
const FACULTY_PHOTO = '/src/assets/images/faculty_curriculum_review_1797927657271.jpg';

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Import industry job requirements',
    detail:
      'Ingest verified job descriptions or CSV/JSON reference datasets with explicit experience categories, source links, and research dates.',
  },
  {
    step: '02',
    title: 'Analyze the academic curriculum',
    detail:
      'Structure year-wise subjects, electives, abbreviations, practical labs, and extracted PDF syllabus topics without losing academic context.',
  },
  {
    step: '03',
    title: 'Map subjects to industry skills',
    detail:
      'Link courses to concrete tools and competencies with four explicit coverage states rather than assuming a subject name guarantees readiness.',
  },
  {
    step: '04',
    title: 'Detect and prioritize skill gaps',
    detail:
      'Calculate transparent demand-weighted gap priorities and exclude unverified entries so faculty clearly see what still needs confirmation.',
  },
  {
    step: '05',
    title: 'Generate curriculum recommendations',
    detail:
      'Review Board-of-Studies ready enhancements, practical lab assignments, and simulate hypothetical alignment outcomes before approval.',
  },
];

const PREVIEW_ROLES: TargetRole[] = [
  'Software Development Engineer',
  'Cloud / DevOps Engineer',
  'Data Engineer',
  'Cybersecurity Analyst',
];

export function LandingPage() {
  const { subjects, industryRecords, skillMappings, recommendations } = useWorkspace();
  const [previewRole, setPreviewRole] = useState<TargetRole>('Software Development Engineer');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const previewSummary = useMemo(
    () => computeRoleAlignment(previewRole, industryRecords, skillMappings),
    [previewRole, industryRecords, skillMappings]
  );

  const previewRecs = useMemo(
    () => recommendations.filter((r) => r.relatedRoles.includes(previewRole)).slice(0, 2),
    [recommendations, previewRole]
  );

  const postingCount = industryRecords.filter((r) => r.recordType === 'job_posting').length;

  return (
    <div className="min-h-screen bg-[#F5F7F5] text-[#172C2E]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[#112D32]/95 backdrop-blur-sm border-b border-white/10">
        <div className="max-w-[1320px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line brand wordmark */}
          <Link
            to="/"
            className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            SkillBridge AI
          </Link>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#CFE0DD]"
            aria-label="Primary"
          >
            <a href="#platform" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Platform
            </a>
            <a href="#how-it-works" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              How It Works
            </a>
            <a href="#industry-intelligence" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Industry Intelligence
            </a>
            <a href="#institutions" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              For Institutions
            </a>
            <a href="#about" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              About
            </a>
          </nav>

          {/* Zone 3: 1 primary CTA */}
          <div className="hidden md:flex items-center shrink-0">
            <Link
              to="/workspace"
              className="px-4 py-2 text-xs font-semibold text-[#112D32] bg-[#88BDBC] hover:bg-[#9CCACB] rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              Launch Workspace
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileNavOpen((prev) => !prev)}
            className="md:hidden p-2 text-white"
            aria-label="Toggle navigation menu"
          >
            {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileNavOpen && (
          <div className="md:hidden bg-[#112D32] border-t border-white/10 px-6 py-4 space-y-3">
            <a href="#platform" onClick={() => setMobileNavOpen(false)} className="block text-sm text-[#E1ECEA]">
              Platform
            </a>
            <a href="#how-it-works" onClick={() => setMobileNavOpen(false)} className="block text-sm text-[#E1ECEA]">
              How It Works
            </a>
            <a href="#industry-intelligence" onClick={() => setMobileNavOpen(false)} className="block text-sm text-[#E1ECEA]">
              Industry Intelligence
            </a>
            <a href="#institutions" onClick={() => setMobileNavOpen(false)} className="block text-sm text-[#E1ECEA]">
              For Institutions
            </a>
            <a href="#about" onClick={() => setMobileNavOpen(false)} className="block text-sm text-[#E1ECEA]">
              About
            </a>
            <Link
              to="/workspace"
              className="inline-flex w-full justify-center px-4 py-2.5 text-sm font-semibold text-[#112D32] bg-[#88BDBC] rounded-md"
            >
              Launch Workspace
            </Link>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="relative bg-[#112D32] text-white overflow-hidden">
        <div className="absolute inset-0 sb-hero-glow pointer-events-none" aria-hidden="true" />
        <div className="absolute inset-0 sb-grid-texture pointer-events-none opacity-60" aria-hidden="true" />

        <div className="relative max-w-[1320px] mx-auto px-6 py-16 lg:py-22 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 space-y-6">
            <h1 className="font-display text-[clamp(2.25rem,3.6vw,3.45rem)] font-bold leading-[1.1] tracking-[-0.025em] text-white">
              Connecting Education to the Future of Work.
            </h1>

            <p className="text-base lg:text-[17px] leading-relaxed text-[#CFE0DD] max-w-[46ch]">
              Analyze industry demand, identify curriculum gaps, and prepare the next generation of
              industry-ready talent.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/workspace"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#112D32] bg-[#88BDBC] hover:bg-[#9CCACB] rounded-md transition-colors whitespace-nowrap"
              >
                Launch Workspace
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#platform"
                className="inline-flex items-center px-5 py-3 text-sm font-medium text-white border border-white/25 hover:border-[#88BDBC]/70 hover:bg-white/5 rounded-md transition-colors whitespace-nowrap"
              >
                Explore Platform
              </a>
            </div>

            <div className="pt-6 border-t border-white/10 grid grid-cols-3 gap-4 text-xs">
              <div>
                <div className="font-mono text-lg font-medium text-white tabular-nums">
                  {subjects.length}
                </div>
                <div className="text-[#9BB7B5] mt-0.5">Preliminary subjects loaded</div>
              </div>
              <div>
                <div className="font-mono text-lg font-medium text-white tabular-nums">
                  {postingCount}
                </div>
                <div className="text-[#9BB7B5] mt-0.5">Reference job postings</div>
              </div>
              <div>
                <div className="font-mono text-lg font-medium text-white tabular-nums">
                  {TARGET_ROLES.length}
                </div>
                <div className="text-[#9BB7B5] mt-0.5">Target role models</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <LandingHeroViz />
          </div>
        </div>
      </section>

      {/* Problem-to-Solution Section */}
      <section id="platform" className="max-w-[1320px] mx-auto px-6 py-20 lg:py-24">
        <div className="grid lg:grid-cols-12 gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between gap-8">
            <div className="space-y-4">
              <div className="text-xs font-medium text-[#254E58]">Why Curriculum Alignment Matters</div>
              <h2 className="font-display text-3xl lg:text-[34px] font-bold tracking-tight text-[#172C2E] leading-[1.18]">
                Moving curriculum review from assumptions to verifiable evidence.
              </h2>
              <p className="text-[15.5px] leading-relaxed text-[#4F4A41] max-w-[60ch]">
                Boards of Studies review syllabi periodically while engineering tools, cloud workflows,
                and analytical practices shift every hiring cycle. SkillBridge AI gives institutions a
                transparent audit surface—separating confirmed syllabus facts from pending assumptions.
              </p>
            </div>

            <div className="divide-y divide-[#E1E9E7] border-t border-b border-[#E1E9E7]">
              {[
                {
                  label: 'Curriculum Lag',
                  problem: 'Academic curricula may not evolve as quickly as industry tools and requirements.',
                  solution: 'Side-by-side tracking of course topics against sourced role requirements.',
                },
                {
                  label: 'Evidence Deficit',
                  problem: 'Institutions need verifiable evidence to justify relevant curriculum improvements.',
                  solution: 'Deterministic formulas that exclude unverified topics instead of inventing scores.',
                },
                {
                  label: 'Visibility Gap',
                  problem: 'Students need clearer visibility into the skills associated with desired careers.',
                  solution: 'Actionable four-stage roadmaps directly linked to existing academic subjects.',
                },
              ].map((item) => (
                <div key={item.label} className="py-5 grid sm:grid-cols-12 gap-4">
                  <div className="sm:col-span-3 text-sm font-semibold text-[#254E58]">
                    {item.label}
                  </div>
                  <div className="sm:col-span-9 space-y-1.5 text-sm leading-relaxed">
                    <p className="text-[#4F4A41]">{item.problem}</p>
                    <p className="text-[#172C2E] flex items-start gap-2">
                      <Check className="w-4 h-4 text-[#1F6E4A] shrink-0 mt-0.5" />
                      <span>{item.solution}</span>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[340px] rounded-xl overflow-hidden border border-[#E1E9E7] bg-[#112D32]">
              <img
                src={CAMPUS_PHOTO}
                alt="Contemporary university engineering research atrium with warm stone and deep teal window mullions"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#112D32]/85 via-[#112D32]/20 to-transparent" />
              <div className="absolute bottom-0 inset-x-0 p-6 text-white">
                <div className="text-xs font-medium text-[#88BDBC]">
                  Institutional Intelligence · Not a Job Portal
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-[#E6EFED] max-w-[46ch]">
                  Purpose-built for universities, faculty committees, students, employers, and public
                  workforce planners. No course ads, no inflated placement claims.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Five-Step Connected Process */}
      <section id="how-it-works" className="bg-white border-y border-[#E1E9E7] py-20 lg:py-24">
        <div className="max-w-[1320px] mx-auto px-6">
          <div className="max-w-2xl mb-12 space-y-3">
            <div className="text-xs font-medium text-[#254E58]">Methodology & Workflow</div>
            <h2 className="font-display text-3xl lg:text-[34px] font-bold tracking-tight text-[#172C2E]">
              Five connected steps from market reference to syllabus decision.
            </h2>
          </div>

          <div className="grid md:grid-cols-5 gap-0 border border-[#E1E9E7] rounded-xl overflow-hidden bg-[#F5F7F5]">
            {WORKFLOW_STEPS.map((item, idx) => (
              <div
                key={item.step}
                className={`p-6 bg-white flex flex-col justify-between gap-5 ${
                  idx < WORKFLOW_STEPS.length - 1 ? 'md:border-r border-b md:border-b-0 border-[#E1E9E7]' : ''
                }`}
              >
                <div className="space-y-3">
                  <div className="font-mono text-xs font-medium text-[#254E58] tabular-nums">
                    {item.step}.
                  </div>
                  <h3 className="font-display text-[16px] font-semibold text-[#172C2E] leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-[13.5px] leading-relaxed text-[#4F4A41]">{item.detail}</p>
                </div>
                <div className="h-[2px] w-10 bg-[#88BDBC]" aria-hidden="true" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Platform Preview */}
      <section id="industry-intelligence" className="max-w-[1320px] mx-auto px-6 py-20 lg:py-24">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl space-y-3">
            <div className="text-xs font-medium text-[#254E58]">
              Interactive Platform Preview · Illustrative Preliminary Data
            </div>
            <h2 className="font-display text-3xl lg:text-[34px] font-bold tracking-tight text-[#172C2E]">
              Inspect live alignment calculations before launching the workspace.
            </h2>
            <p className="text-sm text-[#6E6658]">
              All metrics below compute live from preliminary MSU CSE subject entries and December
              2026 company career-page references. Unverified skills are excluded from the score.
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-1 p-1 bg-white border border-[#E1E9E7] rounded-lg"
            role="tablist"
            aria-label="Preview target role"
          >
            {PREVIEW_ROLES.map((role) => (
              <button
                key={role}
                type="button"
                role="tab"
                aria-selected={previewRole === role}
                onClick={() => setPreviewRole(role)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  previewRole === role
                    ? 'bg-[#254E58] text-white'
                    : 'text-[#4F4A41] hover:bg-[#F5F7F5] hover:text-[#172C2E]'
                }`}
              >
                {role === 'Software Development Engineer'
                  ? 'SDE'
                  : role === 'Cloud / DevOps Engineer'
                    ? 'Cloud / DevOps'
                    : role}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white border border-[#E1E9E7] rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E1E9E7] bg-[#F5F7F5]/60 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-0.5">
              <div className="text-sm font-semibold text-[#172C2E]">{previewRole}</div>
              <div className="text-xs text-[#6E6658] tabular-nums">
                {previewSummary.totalRelevantPostings} reference posting
                {previewSummary.totalRelevantPostings === 1 ? '' : 's'} ·{' '}
                {previewSummary.verifiedSkillCount} of {previewSummary.totalSkillsTracked} skills
                provisionally assessed · {previewSummary.unverifiedProportion}% awaiting verification
              </div>
            </div>
            <div className="flex items-center gap-6">
              <div className="text-right">
                <div className="text-[11px] text-[#6E6658]">Verified Alignment</div>
                <div className="font-mono text-xl font-semibold text-[#254E58] tabular-nums">
                  {previewSummary.alignmentScore !== null
                    ? `${previewSummary.alignmentScore}%`
                    : 'Not enough data'}
                </div>
              </div>
              <Link
                to="/workspace/gaps"
                className="px-3.5 py-2 text-xs font-semibold text-white bg-[#254E58] hover:bg-[#112D32] rounded-md transition-colors whitespace-nowrap"
              >
                Open Full Matrix
              </Link>
            </div>
          </div>

          <div className="grid lg:grid-cols-12">
            <div className="lg:col-span-8 overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E1E9E7] text-xs font-medium text-[#6E6658]">
                    <th className="py-3 px-6">Skill</th>
                    <th className="py-3 px-4">Related Subject</th>
                    <th className="py-3 px-4">Coverage Status</th>
                    <th className="py-3 px-4 text-right">Postings</th>
                    <th className="py-3 px-6 text-right">Gap Priority</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E1E9E7] text-sm">
                  {previewSummary.rows.slice(0, 5).map((row) => (
                    <tr key={row.skill} className="hover:bg-[#F5F7F5]/60">
                      <td className="py-3 px-6 font-medium text-[#172C2E]">{row.skill}</td>
                      <td className="py-3 px-4 text-[#4F4A41] text-xs">{row.relatedSubjectLabel}</td>
                      <td className="py-3 px-4">
                        <CoverageLabel status={row.coverageStatus} />
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-xs tabular-nums text-[#4F4A41]">
                        {row.relevantPostingCount}/{row.totalRelevantPostings}
                      </td>
                      <td className="py-3 px-6 text-right font-mono text-xs font-medium tabular-nums text-[#254E58]">
                        {row.gapPriority !== null ? row.gapPriority.toFixed(1) : 'Pending'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-[#E1E9E7] p-6 bg-[#F5F7F5]/40 space-y-4">
              <div className="text-xs font-semibold text-[#254E58]">
                Related Curriculum Proposals
              </div>
              {previewRecs.length > 0 ? (
                <div className="space-y-4">
                  {previewRecs.map((rec) => (
                    <div key={rec.id} className="space-y-1.5 pb-4 border-b border-[#E1E9E7] last:border-b-0 last:pb-0">
                      <div className="text-sm font-semibold text-[#172C2E]">{rec.subjectLabel}</div>
                      <p className="text-xs leading-relaxed text-[#4F4A41]">
                        {rec.proposedEnhancements}
                      </p>
                      <div className="text-[11px] text-[#6E6658]">
                        Priority: {rec.priority} · Effort: {rec.effort}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#6E6658]">
                  Open the recommendations workspace to assign proposals to this role.
                </p>
              )}
              <Link
                to="/workspace/simulator"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#254E58] hover:underline"
              >
                Simulate impact in What-If Analyzer
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stakeholder Sections */}
      <section id="institutions" className="bg-white border-t border-[#E1E9E7] py-20 lg:py-24">
        <div className="max-w-[1320px] mx-auto px-6">
          <div className="grid lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5 space-y-6">
              <div className="space-y-3">
                <div className="text-xs font-medium text-[#254E58]">Built for Every Stakeholder</div>
                <h2 className="font-display text-3xl lg:text-[34px] font-bold tracking-tight text-[#172C2E] leading-[1.18]">
                  Shared clarity across academic, student, and regional decisions.
                </h2>
              </div>

              <div className="rounded-xl overflow-hidden border border-[#E1E9E7] aspect-[4/3] bg-[#E1E9E7]">
                <img
                  src={FACULTY_PHOTO}
                  alt="Faculty conference table with syllabus binders and review materials"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              <p className="text-xs leading-relaxed text-[#6E6658]">
                Note: The current prototype loads preliminary MSU CSE curriculum titles and seven
                December 2026 industry research references. All entries remain editable, replaceable,
                and pending official syllabus verification.
              </p>
            </div>

            <div className="lg:col-span-7 divide-y divide-[#E1E9E7] border-t border-b border-[#E1E9E7]">
              {[
                {
                  icon: BookOpen,
                  audience: 'Universities & Colleges',
                  summary:
                    'Explore year-wise syllabi, extract topics from official PDFs, preserve elective distinctions, run Board-of-Studies what-if simulations, and export traceable review reports.',
                  link: '/workspace/curriculum',
                  action: 'Explore Curriculum',
                },
                {
                  icon: Compass,
                  audience: 'Students & Graduates',
                  summary:
                    'Compare current academic subjects against target roles and track a four-stage roadmap across foundations, core skills, practical projects, and preparation.',
                  link: '/workspace/pathways',
                  action: 'View Career Pathways',
                },
                {
                  icon: Building2,
                  audience: 'Industry Professionals & Employers',
                  summary:
                    'Contribute structured feedback on expected proficiency and proposed learning outcomes, clearly distinguishing employer-validated input from sample entries.',
                  link: '/workspace/employer-validation',
                  action: 'Submit Employer Input',
                },
                {
                  icon: Landmark,
                  audience: 'Workforce Planners & Skill Institutions',
                  summary:
                    'Monitor district-level training needs across Gujarat, Vadodara, and other regions with honest empty states where verified local datasets are still pending.',
                  link: '/workspace/workforce',
                  action: 'Open Regional Planning',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.audience} className="py-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="space-y-2 max-w-[52ch]">
                      <div className="flex items-center gap-2.5 text-[#172C2E]">
                        <Icon className="w-4 h-4 text-[#254E58] shrink-0" />
                        <h3 className="font-display text-lg font-semibold">{item.audience}</h3>
                      </div>
                      <p className="text-sm leading-relaxed text-[#4F4A41]">{item.summary}</p>
                    </div>
                    <Link
                      to={item.link}
                      className="text-xs font-semibold text-[#254E58] hover:text-[#112D32] hover:underline whitespace-nowrap shrink-0 pt-1"
                    >
                      {item.action} →
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Editorial Footer */}
      <footer id="about" className="bg-[#112D32] text-[#CFE0DD] py-14 border-t border-white/10">
        <div className="max-w-[1320px] mx-auto px-6 flex flex-col md:flex-row md:items-start justify-between gap-10">
          <div className="space-y-3 max-w-md">
            <div className="flex items-center gap-2.5 text-white">
              <BrandMark className="w-6 h-6" variant="light" />
              <span className="font-display text-base font-bold tracking-tight">SkillBridge AI</span>
            </div>
            <p className="text-sm text-white/90 font-medium">Education aligned. Talent empowered.</p>
            <p className="text-xs leading-relaxed text-[#9BB7B5]">
              Demonstration
              prototype built with browser-local storage and backend-ready service interfaces. No
              fabricated placement rates, endorsements, or market-wide percentages.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-x-12 gap-y-2 text-xs">
            <Link to="/workspace" className="hover:text-white transition-colors">
              Analytics Overview
            </Link>
            <Link to="/workspace/simulator" className="hover:text-white transition-colors">
              Curriculum Simulator
            </Link>
            <Link to="/workspace/curriculum" className="hover:text-white transition-colors">
              Curriculum Explorer
            </Link>
            <Link to="/workspace/pathways" className="hover:text-white transition-colors">
              Student Pathways
            </Link>
            <Link to="/workspace/industry" className="hover:text-white transition-colors">
              Industry References
            </Link>
            <Link to="/workspace/reports" className="hover:text-white transition-colors">
              Reports & Transparency
            </Link>
            <Link to="/workspace/gaps" className="hover:text-white transition-colors">
              Skill Gap Matrix
            </Link>
            <Link to="/workspace/sources" className="hover:text-white transition-colors">
              Data Sources
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
