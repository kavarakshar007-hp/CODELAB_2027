import { ROLE_TO_TRACKED_SKILLS, TARGET_ROLES } from '../data/seedData';
import {
  CoverageStatus,
  IndustryRecord,
  RoleAlignmentSummary,
  SimulatorProposal,
  SkillGapRow,
  SkillMapping,
  SkillPriorityLevel,
  TargetRole,
} from '../types/domain';

export function coverageToNumeric(status: CoverageStatus): number | null {
  switch (status) {
    case 'confirmed_covered':
      return 1.0;
    case 'partially_covered':
      return 0.5;
    case 'confirmed_missing':
      return 0.0;
    case 'not_yet_verified':
      return null;
  }
}

export function coverageLabel(status: CoverageStatus): string {
  switch (status) {
    case 'confirmed_covered':
      return 'Confirmed covered';
    case 'partially_covered':
      return 'Partially covered';
    case 'confirmed_missing':
      return 'Confirmed missing';
    case 'not_yet_verified':
      return 'Not yet verified';
  }
}

function getRelevantPostingsForRole(
  records: IndustryRecord[],
  role: TargetRole
): IndustryRecord[] {
  return records.filter((rec) => {
    if (!rec.includeInDemandCalc || rec.recordType !== 'job_posting') return false;
    if (rec.role === role) return true;
    // Allow cross-role skill postings only when role is Full-Stack Developer or Data Analyst
    // and no dedicated posting exists, clearly tracked via exact skill matching
    return false;
  });
}

function derivePriorityLevel(
  demandPct: number | null,
  hasRequiredMention: boolean
): SkillPriorityLevel {
  if (demandPct !== null && demandPct >= 80) return 'High';
  if (hasRequiredMention) return 'High';
  if (demandPct !== null && demandPct >= 40) return 'Medium';
  return 'Foundational';
}

export function computeRoleAlignment(
  role: TargetRole,
  industryRecords: IndustryRecord[],
  skillMappings: SkillMapping[],
  coverageOverrides?: Map<string, CoverageStatus>
): RoleAlignmentSummary {
  const relevantPostings = getRelevantPostingsForRole(industryRecords, role);
  const totalRelevantPostings = relevantPostings.length;
  const trackedSkills = ROLE_TO_TRACKED_SKILLS[role] ?? [];
  const mappingBySkill = new Map(skillMappings.map((m) => [m.skill, m]));

  // Also include any custom skills appearing in relevant postings for this role
  const skillSet = new Set<string>(trackedSkills);
  for (const posting of relevantPostings) {
    for (const s of posting.skills) {
      skillSet.add(s.name);
    }
  }

  const rows: SkillGapRow[] = [];

  for (const skillName of skillSet) {
    const matchingPostings = relevantPostings.filter((p) =>
      p.skills.some((s) => s.name.toLowerCase() === skillName.toLowerCase())
    );
    const hasRequiredMention = matchingPostings.some((p) =>
      p.skills.some(
        (s) => s.name.toLowerCase() === skillName.toLowerCase() && s.importance === 'required'
      )
    );
    const relevantPostingCount = matchingPostings.length;
    const skillDemand =
      totalRelevantPostings > 0
        ? Math.round((relevantPostingCount / totalRelevantPostings) * 1000) / 10
        : null;

    const existingMapping = mappingBySkill.get(skillName);
    const effectiveStatus: CoverageStatus =
      coverageOverrides?.get(skillName) ??
      existingMapping?.coverageStatus ??
      'not_yet_verified';

    const coverageValue = coverageToNumeric(effectiveStatus);
    const gapPriority =
      skillDemand !== null && coverageValue !== null
        ? Math.round(skillDemand * (1 - coverageValue) * 10) / 10
        : null;

    rows.push({
      skill: skillName,
      relevantPostingCount,
      totalRelevantPostings,
      skillDemand,
      industryPriority: derivePriorityLevel(skillDemand, hasRequiredMention),
      relatedSubjectLabel: existingMapping?.relatedSubjectLabel ?? 'Pending subject mapping',
      relatedSubjectIds: existingMapping?.relatedSubjectIds ?? [],
      syllabusEvidence:
        existingMapping?.syllabusEvidence ??
        'No syllabus evidence recorded yet. Verify against official syllabus PDF.',
      coverageStatus: effectiveStatus,
      coverageValue,
      gapPriority,
      recommendedImprovement:
        existingMapping?.recommendedImprovement ??
        'Review official syllabus units and faculty lab manuals to determine coverage.',
      confidence: existingMapping?.confidence ?? 'Low',
      mappingId: existingMapping?.id ?? `unmapped-${skillName}`,
    });
  }

  // Sort: verified gaps with highest gapPriority first, then by demand, then unverified
  rows.sort((a, b) => {
    const aGap = a.gapPriority ?? -1;
    const bGap = b.gapPriority ?? -1;
    if (bGap !== aGap) return bGap - aGap;
    const aDem = a.skillDemand ?? -1;
    const bDem = b.skillDemand ?? -1;
    if (bDem !== aDem) return bDem - aDem;
    return a.skill.localeCompare(b.skill);
  });

  // Deterministic formula excluding unverified skills
  let weightedCoverageSum = 0;
  let applicableDemandSum = 0;
  let verifiedSkillCount = 0;
  let unverifiedSkillCount = 0;
  let highPriorityGapCount = 0;

  for (const row of rows) {
    if (row.coverageValue === null) {
      unverifiedSkillCount += 1;
    } else {
      verifiedSkillCount += 1;
      if (row.skillDemand !== null && row.skillDemand > 0) {
        weightedCoverageSum += row.skillDemand * row.coverageValue;
        applicableDemandSum += row.skillDemand;
      }
      if (row.gapPriority !== null && row.gapPriority >= 40) {
        highPriorityGapCount += 1;
      }
    }
  }

  const totalSkillsTracked = rows.length;
  const unverifiedProportion =
    totalSkillsTracked > 0
      ? Math.round((unverifiedSkillCount / totalSkillsTracked) * 1000) / 10
      : 100;

  const hasSufficientData = totalRelevantPostings > 0 && applicableDemandSum > 0;
  const alignmentScore = hasSufficientData
    ? Math.round((weightedCoverageSum / applicableDemandSum) * 1000) / 10
    : null;

  let insufficientReason: string | undefined;
  if (totalRelevantPostings === 0) {
    insufficientReason =
      'No individual verified job-posting records exist for this role yet. Import CSV/JSON postings or review portal-level references.';
  } else if (applicableDemandSum === 0) {
    insufficientReason =
      'Matched skills for this role are still marked "Not yet verified". Confirm at least one mapped skill to calculate alignment.';
  }

  return {
    role,
    totalRelevantPostings,
    totalSkillsTracked,
    verifiedSkillCount,
    unverifiedSkillCount,
    unverifiedProportion,
    alignmentScore,
    highPriorityGapCount,
    rows,
    hasSufficientData,
    insufficientReason,
  };
}

export function computeAllRolesSummary(
  industryRecords: IndustryRecord[],
  skillMappings: SkillMapping[]
): RoleAlignmentSummary[] {
  return TARGET_ROLES.map((role) =>
    computeRoleAlignment(role, industryRecords, skillMappings)
  );
}

export function simulateProposals(
  role: TargetRole,
  industryRecords: IndustryRecord[],
  skillMappings: SkillMapping[],
  enabledProposals: SimulatorProposal[]
): {
  baseline: RoleAlignmentSummary;
  simulated: RoleAlignmentSummary;
  delta: number | null;
  skillsChanged: Array<{
    skill: string;
    before: CoverageStatus;
    after: CoverageStatus;
    demand: number | null;
  }>;
} {
  const baseline = computeRoleAlignment(role, industryRecords, skillMappings);
  const overrides = new Map<string, CoverageStatus>();
  const mappingBySkill = new Map(skillMappings.map((m) => [m.skill, m]));

  const rank: Record<CoverageStatus, number> = {
    not_yet_verified: 0,
    confirmed_missing: 1,
    partially_covered: 2,
    confirmed_covered: 3,
  };

  for (const proposal of enabledProposals) {
    for (const skill of proposal.skillsAffected) {
      const current =
        overrides.get(skill) ?? mappingBySkill.get(skill)?.coverageStatus ?? 'not_yet_verified';
      if (rank[proposal.targetCoverage] > rank[current]) {
        overrides.set(skill, proposal.targetCoverage);
      }
    }
  }

  const simulated = computeRoleAlignment(role, industryRecords, skillMappings, overrides);
  const delta =
    baseline.alignmentScore !== null && simulated.alignmentScore !== null
      ? Math.round((simulated.alignmentScore - baseline.alignmentScore) * 10) / 10
      : null;

  const skillsChanged: Array<{
    skill: string;
    before: CoverageStatus;
    after: CoverageStatus;
    demand: number | null;
  }> = [];

  for (const simRow of simulated.rows) {
    const baseRow = baseline.rows.find((r) => r.skill === simRow.skill);
    if (baseRow && baseRow.coverageStatus !== simRow.coverageStatus) {
      skillsChanged.push({
        skill: simRow.skill,
        before: baseRow.coverageStatus,
        after: simRow.coverageStatus,
        demand: simRow.skillDemand,
      });
    }
  }

  return { baseline, simulated, delta, skillsChanged };
}

export function deduplicateIndustryRecords(records: IndustryRecord[]): {
  unique: IndustryRecord[];
  removedCount: number;
} {
  const seen = new Set<string>();
  const unique: IndustryRecord[] = [];
  let removedCount = 0;

  for (const rec of records) {
    const key = [
      rec.company.trim().toLowerCase(),
      rec.jobTitle.trim().toLowerCase(),
      rec.sourceUrl.trim().toLowerCase(),
    ].join('|');

    if (seen.has(key)) {
      removedCount += 1;
    } else {
      seen.add(key);
      unique.push(rec);
    }
  }

  return { unique, removedCount };
}

export function getTopSkillsFromPostings(records: IndustryRecord[]): Array<{
  skill: string;
  postingCount: number;
  requiredCount: number;
  preferredCount: number;
}> {
  const postings = records.filter(
    (r) => r.includeInDemandCalc && r.recordType === 'job_posting'
  );
  const map = new Map<
    string,
    { skill: string; postingCount: number; requiredCount: number; preferredCount: number }
  >();

  for (const p of postings) {
    const uniqueSkills = new Map<string, 'required' | 'preferred' | 'unspecified'>();
    for (const s of p.skills) {
      uniqueSkills.set(s.name, s.importance);
    }
    for (const [skill, importance] of uniqueSkills.entries()) {
      const entry = map.get(skill) ?? {
        skill,
        postingCount: 0,
        requiredCount: 0,
        preferredCount: 0,
      };
      entry.postingCount += 1;
      if (importance === 'required') entry.requiredCount += 1;
      if (importance === 'preferred') entry.preferredCount += 1;
      map.set(skill, entry);
    }
  }

  return Array.from(map.values()).sort((a, b) => {
    if (b.postingCount !== a.postingCount) return b.postingCount - a.postingCount;
    return b.requiredCount - a.requiredCount;
  });
}
