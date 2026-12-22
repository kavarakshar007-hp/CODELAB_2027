import {
  DEFAULT_SETTINGS,
  SEED_CAREER_MILESTONES,
  SEED_CURRICULUM_VERSIONS,
  SEED_EMPLOYER_FEEDBACK,
  SEED_INDUSTRY_RECORDS,
  SEED_RECOMMENDATIONS,
  SEED_SIMULATOR_PROPOSALS,
  SEED_SKILL_MAPPINGS,
  SEED_SUBJECTS,
} from '../data/seedData';
import {
  CareerMilestone,
  CurriculumRecommendation,
  CurriculumVersion,
  EmployerFeedback,
  IndustryRecord,
  InstitutionSettings,
  SimulatorProposal,
  SkillMapping,
  SubjectRecord,
} from '../types/domain';

const STORAGE_KEY = 'skillbridge_ai_workspace_v1';

export interface PersistedWorkspaceState {
  version: number;
  settings: InstitutionSettings;
  subjects: SubjectRecord[];
  curriculumVersions: CurriculumVersion[];
  industryRecords: IndustryRecord[];
  skillMappings: SkillMapping[];
  recommendations: CurriculumRecommendation[];
  simulatorProposals: SimulatorProposal[];
  careerMilestones: CareerMilestone[];
  employerFeedback: EmployerFeedback[];
}

export function getDefaultWorkspaceState(): PersistedWorkspaceState {
  return {
    version: 1,
    settings: DEFAULT_SETTINGS,
    subjects: SEED_SUBJECTS,
    curriculumVersions: SEED_CURRICULUM_VERSIONS,
    industryRecords: SEED_INDUSTRY_RECORDS,
    skillMappings: SEED_SKILL_MAPPINGS,
    recommendations: SEED_RECOMMENDATIONS,
    simulatorProposals: SEED_SIMULATOR_PROPOSALS,
    careerMilestones: SEED_CAREER_MILESTONES,
    employerFeedback: SEED_EMPLOYER_FEEDBACK,
  };
}

export function loadWorkspaceState(): PersistedWorkspaceState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultWorkspaceState();
    const parsed = JSON.parse(raw) as Partial<PersistedWorkspaceState>;
    const defaults = getDefaultWorkspaceState();
    return {
      version: 1,
      settings: { ...defaults.settings, ...(parsed.settings ?? {}) },
      subjects:
        Array.isArray(parsed.subjects) && parsed.subjects.length > 0
          ? parsed.subjects.map((s) =>
              s.sourceLabel.includes('Team CodeLab')
                ? { ...s, sourceLabel: s.sourceLabel.replace('Team CodeLab ', '') }
                : s
            )
          : defaults.subjects,
      curriculumVersions:
        Array.isArray(parsed.curriculumVersions) && parsed.curriculumVersions.length > 0
          ? parsed.curriculumVersions.map((v) =>
              v.notes.includes('Team CodeLab') || v.notes.includes('Hack-a-throne')
                ? {
                    ...v,
                    notes: v.notes
                      .replace('supplied by Team CodeLab for Hack-a-throne 2027 ', 'prepared for '),
                  }
                : v
            )
          : defaults.curriculumVersions,
      industryRecords:
        Array.isArray(parsed.industryRecords) ? parsed.industryRecords : defaults.industryRecords,
      skillMappings:
        Array.isArray(parsed.skillMappings) && parsed.skillMappings.length > 0
          ? parsed.skillMappings
          : defaults.skillMappings,
      recommendations:
        Array.isArray(parsed.recommendations) && parsed.recommendations.length > 0
          ? parsed.recommendations
          : defaults.recommendations,
      simulatorProposals:
        Array.isArray(parsed.simulatorProposals) && parsed.simulatorProposals.length > 0
          ? parsed.simulatorProposals
          : defaults.simulatorProposals,
      careerMilestones:
        Array.isArray(parsed.careerMilestones) && parsed.careerMilestones.length > 0
          ? parsed.careerMilestones
          : defaults.careerMilestones,
      employerFeedback:
        Array.isArray(parsed.employerFeedback) ? parsed.employerFeedback : defaults.employerFeedback,
    };
  } catch {
    return getDefaultWorkspaceState();
  }
}

export function saveWorkspaceState(state: PersistedWorkspaceState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota exceptions silently in restricted private browsing
  }
}

export function clearWorkspaceState(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}
