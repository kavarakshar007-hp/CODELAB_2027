export type AcademicYear = 'Second Year' | 'Third Year' | 'Fourth Year';

export type CoverageStatus =
  | 'confirmed_covered'
  | 'partially_covered'
  | 'confirmed_missing'
  | 'not_yet_verified';

export type VerificationStatus = 'preliminary' | 'verified' | 'needs_review';

export type ExperienceCategory =
  | 'internship'
  | 'fresher'
  | 'early_career'
  | 'experienced'
  | 'reference_only';

export type TargetRole =
  | 'Software Development Engineer'
  | 'Full-Stack Developer'
  | 'AI/ML Engineer'
  | 'Data Analyst'
  | 'Data Engineer'
  | 'Cybersecurity Analyst'
  | 'Cloud / DevOps Engineer';

export type SkillPriorityLevel = 'High' | 'Medium' | 'Foundational';

export type ApprovalState = 'Proposed' | 'Under Review' | 'Approved' | 'Deferred';

export type EffortLevel = 'Low' | 'Moderate' | 'Significant';

export interface SubjectRecord {
  id: string;
  name: string;
  code?: string;
  year: AcademicYear;
  isElective: boolean;
  electiveGroup?: string;
  hasDuplicateNameAcrossYears?: boolean;
  abbreviationNote?: string;
  description: string;
  topics: string[];
  labDetails: string;
  learningOutcomes: string[];
  verificationStatus: VerificationStatus;
  sourceLabel: string;
  curriculumVersion: string;
}

export interface CurriculumVersion {
  id: string;
  label: string;
  effectiveDate: string;
  status: 'Active Preliminary' | 'Archived Baseline' | 'Proposed Revision';
  notes: string;
  subjectCount: number;
}

export interface IndustrySkillTag {
  name: string;
  importance: 'required' | 'preferred' | 'unspecified';
}

export interface IndustryRecord {
  id: string;
  company: string;
  jobTitle: string;
  role: TargetRole;
  location: string;
  region: 'Gujarat' | 'Vadodara' | 'India' | 'Global / Multi-region' | 'Unspecified';
  sector: string;
  experienceCategory: ExperienceCategory;
  experienceNote: string;
  skills: IndustrySkillTag[];
  sourceUrl: string;
  researchDate: string;
  verificationStatus: VerificationStatus;
  recordType: 'job_posting' | 'research_reference';
  includeInDemandCalc: boolean;
  notes?: string;
}

export interface SkillMapping {
  id: string;
  skill: string;
  relatedSubjectIds: string[];
  relatedSubjectLabel: string;
  coverageStatus: CoverageStatus;
  syllabusEvidence: string;
  recommendedImprovement: string;
  confidence: 'High' | 'Medium' | 'Low';
  lastVerifiedBy?: string;
  lastVerifiedDate?: string;
}

export interface SkillGapRow {
  skill: string;
  relevantPostingCount: number;
  totalRelevantPostings: number;
  skillDemand: number | null;
  industryPriority: SkillPriorityLevel;
  relatedSubjectLabel: string;
  relatedSubjectIds: string[];
  syllabusEvidence: string;
  coverageStatus: CoverageStatus;
  coverageValue: number | null;
  gapPriority: number | null;
  recommendedImprovement: string;
  confidence: 'High' | 'Medium' | 'Low';
  mappingId: string;
}

export interface RoleAlignmentSummary {
  role: TargetRole;
  totalRelevantPostings: number;
  totalSkillsTracked: number;
  verifiedSkillCount: number;
  unverifiedSkillCount: number;
  unverifiedProportion: number;
  alignmentScore: number | null;
  highPriorityGapCount: number;
  rows: SkillGapRow[];
  hasSufficientData: boolean;
  insufficientReason?: string;
}

export interface CurriculumRecommendation {
  id: string;
  subjectLabel: string;
  targetSubjectIds: string[];
  relatedRoles: TargetRole[];
  skillsTargeted: string[];
  proposedEnhancements: string;
  proposedLearningOutcome: string;
  industryEvidence: string;
  suggestedPracticalAssignment: string;
  priority: 'High' | 'Medium' | 'Low';
  approvalState: ApprovalState;
  requiredApproval: string;
  effort: EffortLevel;
  verificationCaveat: string;
  aiRationale?: string;
}

export interface SimulatorProposal {
  id: string;
  title: string;
  subjectLabel: string;
  skillsAffected: string[];
  targetCoverage: 'confirmed_covered' | 'partially_covered';
  effort: EffortLevel;
  implementationTerm: string;
  industryEvidence: string;
  description: string;
  enabled: boolean;
}

export interface CareerMilestone {
  id: string;
  phase: 'Foundations' | 'Core Skills' | 'Practical Projects' | 'Career Preparation';
  role: TargetRole;
  title: string;
  description: string;
  skillFocus: string[];
  academicLink: string;
  completed: boolean;
}

export interface EmployerFeedback {
  id: string;
  organization: string;
  sector: string;
  role: TargetRole;
  expectedSkills: string[];
  requiredProficiency: 'Foundational' | 'Working Proficiency' | 'Production Ready';
  curriculumImprovement: string;
  outcomeFeedback: string;
  submittedAt: string;
  classification: 'employer_validated' | 'demonstration_sample';
}

export interface WorkforceRegionRecord {
  id: string;
  region: 'Gujarat' | 'Vadodara' | 'Ahmedabad' | 'Surat';
  role: string;
  sector: string;
  skillFocus: string[];
  trainingNeed: string;
  emergingCapability: string;
  sourceNote: string;
  isDemonstration: boolean;
}

export interface WorkspaceFilters {
  academicYear: AcademicYear | 'All Years';
  targetRole: TargetRole;
  sector: string;
  region: string;
}

export interface InstitutionSettings {
  institutionName: string;
  programName: string;
  datasetLabel: string;
  academicSession: string;
  apiBaseUrl: string;
  sidebarCollapsed: boolean;
}

export interface ToastMessage {
  id: string;
  message: string;
  tone: 'success' | 'info' | 'warning' | 'error';
}
