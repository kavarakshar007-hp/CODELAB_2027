import {
  CurriculumRecommendation,
  IndustryRecord,
  RoleAlignmentSummary,
  SubjectRecord,
  TargetRole,
} from '../types/domain';

/**
 * Backend-ready service contract designed for future Python / FastAPI integration.
 * All local prototype mutations execute synchronously via browser storage.
 */
export interface SkillBridgeBackendContract {
  baseUrl: string;
  curriculum: {
    listSubjects: (versionId: string) => Promise<SubjectRecord[]>;
    extractSyllabusPdf: (file: File) => Promise<Array<{ title: string; snippet: string }>>;
  };
  industry: {
    listRecords: () => Promise<IndustryRecord[]>;
    importCsvOrJson: (records: IndustryRecord[]) => Promise<{ inserted: number; deduplicated: number }>;
  };
  analytics: {
    getRoleAlignment: (role: TargetRole) => Promise<RoleAlignmentSummary>;
  };
  recommendations: {
    explainWithAI: (
      rec: CurriculumRecommendation,
      role: TargetRole,
      coverageSummary: string
    ) => Promise<{ rationale: string; model: string }>;
  };
}

export async function requestAiRationale(params: {
  subjectName: string;
  proposedTopics: string;
  targetRole: string;
  coverageStatus: string;
  evidenceSummary: string;
  learningOutcome: string;
}): Promise<{ rationale: string; model: string }> {
  const response = await fetch('/api/explain-recommendation', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  const payload = (await response.json().catch(() => ({}))) as {
    rationale?: string;
    model?: string;
    error?: string;
  };

  if (!response.ok || !payload.rationale) {
    throw new Error(
      payload.error || 'Unable to generate AI rationale right now. Check server configuration.'
    );
  }

  return {
    rationale: payload.rationale,
    model: payload.model ?? 'gemini-helium',
  };
}

export async function checkApiHealth(): Promise<{
  status: string;
  aiConfigured: boolean;
}> {
  const response = await fetch('/api/health');
  if (!response.ok) {
    throw new Error('API health check failed.');
  }
  return response.json();
}
