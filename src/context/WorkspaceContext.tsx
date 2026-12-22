import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  clearWorkspaceState,
  getDefaultWorkspaceState,
  loadWorkspaceState,
  PersistedWorkspaceState,
  saveWorkspaceState,
} from '../services/storage';
import {
  ApprovalState,
  CareerMilestone,
  CoverageStatus,
  CurriculumRecommendation,
  CurriculumVersion,
  EmployerFeedback,
  IndustryRecord,
  InstitutionSettings,
  SimulatorProposal,
  SkillMapping,
  SubjectRecord,
  ToastMessage,
  WorkspaceFilters,
} from '../types/domain';
import { deduplicateIndustryRecords } from '../services/analytics';

interface WorkspaceContextValue {
  settings: InstitutionSettings;
  subjects: SubjectRecord[];
  curriculumVersions: CurriculumVersion[];
  industryRecords: IndustryRecord[];
  skillMappings: SkillMapping[];
  recommendations: CurriculumRecommendation[];
  simulatorProposals: SimulatorProposal[];
  careerMilestones: CareerMilestone[];
  employerFeedback: EmployerFeedback[];
  filters: WorkspaceFilters;
  toasts: ToastMessage[];
  setFilters: React.Dispatch<React.SetStateAction<WorkspaceFilters>>;
  updateSettings: (partial: Partial<InstitutionSettings>) => void;
  addToast: (message: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;
  // Subjects
  addSubject: (subject: SubjectRecord) => void;
  updateSubject: (id: string, partial: Partial<SubjectRecord>) => void;
  deleteSubject: (id: string) => void;
  addCurriculumVersion: (version: CurriculumVersion) => void;
  // Industry
  addIndustryRecord: (record: IndustryRecord) => void;
  updateIndustryRecord: (id: string, partial: Partial<IndustryRecord>) => void;
  deleteIndustryRecord: (id: string) => void;
  importIndustryRecords: (records: IndustryRecord[]) => { added: number; removed: number };
  deduplicateIndustry: () => number;
  // Skill mappings
  updateSkillMapping: (skill: string, partial: Partial<SkillMapping>) => void;
  addOrUpdateSkillMapping: (mapping: SkillMapping) => void;
  // Recommendations
  updateRecommendation: (id: string, partial: Partial<CurriculumRecommendation>) => void;
  setRecommendationApproval: (id: string, approvalState: ApprovalState) => void;
  // Simulator
  toggleSimulatorProposal: (id: string) => void;
  setProposalTargetCoverage: (
    id: string,
    targetCoverage: 'confirmed_covered' | 'partially_covered'
  ) => void;
  resetSimulator: () => void;
  addSimulatorProposal: (proposal: SimulatorProposal) => void;
  // Career roadmap
  toggleMilestone: (id: string) => void;
  // Employer feedback
  submitEmployerFeedback: (entry: EmployerFeedback) => void;
  deleteEmployerFeedback: (id: string) => void;
  // Reset / backup
  resetWorkspace: () => void;
  exportWorkspaceJson: () => string;
  importWorkspaceJson: (jsonText: string) => boolean;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedWorkspaceState>(() => loadWorkspaceState());
  const [filters, setFilters] = useState<WorkspaceFilters>({
    academicYear: 'All Years',
    targetRole: 'Software Development Engineer',
    sector: 'All Sectors',
    region: 'All Regions',
  });
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    saveWorkspaceState(state);
  }, [state]);

  const addToast = useCallback((message: string, tone: ToastMessage['tone'] = 'info') => {
    const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const updateSettings = useCallback((partial: Partial<InstitutionSettings>) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...partial } }));
  }, []);

  const addSubject = useCallback((subject: SubjectRecord) => {
    setState((prev) => ({ ...prev, subjects: [subject, ...prev.subjects] }));
  }, []);

  const updateSubject = useCallback((id: string, partial: Partial<SubjectRecord>) => {
    setState((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s) => (s.id === id ? { ...s, ...partial } : s)),
    }));
  }, []);

  const deleteSubject = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      subjects: prev.subjects.filter((s) => s.id !== id),
    }));
  }, []);

  const addCurriculumVersion = useCallback((version: CurriculumVersion) => {
    setState((prev) => ({
      ...prev,
      curriculumVersions: [version, ...prev.curriculumVersions],
    }));
  }, []);

  const addIndustryRecord = useCallback((record: IndustryRecord) => {
    setState((prev) => ({
      ...prev,
      industryRecords: [record, ...prev.industryRecords],
    }));
  }, []);

  const updateIndustryRecord = useCallback((id: string, partial: Partial<IndustryRecord>) => {
    setState((prev) => ({
      ...prev,
      industryRecords: prev.industryRecords.map((r) => (r.id === id ? { ...r, ...partial } : r)),
    }));
  }, []);

  const deleteIndustryRecord = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      industryRecords: prev.industryRecords.filter((r) => r.id !== id),
    }));
  }, []);

  const importIndustryRecords = useCallback((incoming: IndustryRecord[]) => {
    let added = 0;
    let removed = 0;
    setState((prev) => {
      const combined = [...incoming, ...prev.industryRecords];
      const { unique, removedCount } = deduplicateIndustryRecords(combined);
      added = Math.max(0, unique.length - prev.industryRecords.length);
      removed = removedCount;
      return { ...prev, industryRecords: unique };
    });
    return { added, removed };
  }, []);

  const deduplicateIndustry = useCallback(() => {
    let removed = 0;
    setState((prev) => {
      const { unique, removedCount } = deduplicateIndustryRecords(prev.industryRecords);
      removed = removedCount;
      return { ...prev, industryRecords: unique };
    });
    return removed;
  }, []);

  const updateSkillMapping = useCallback((skill: string, partial: Partial<SkillMapping>) => {
    setState((prev) => {
      const exists = prev.skillMappings.some((m) => m.skill === skill);
      if (exists) {
        return {
          ...prev,
          skillMappings: prev.skillMappings.map((m) =>
            m.skill === skill ? { ...m, ...partial } : m
          ),
        };
      }
      const next: SkillMapping = {
        id: `map-${Date.now()}`,
        skill,
        relatedSubjectIds: partial.relatedSubjectIds ?? [],
        relatedSubjectLabel: partial.relatedSubjectLabel ?? 'Pending subject mapping',
        coverageStatus: (partial.coverageStatus as CoverageStatus) ?? 'not_yet_verified',
        syllabusEvidence:
          partial.syllabusEvidence ?? 'Entered manually during curriculum review.',
        recommendedImprovement:
          partial.recommendedImprovement ?? 'Confirm official syllabus details.',
        confidence: partial.confidence ?? 'Medium',
        lastVerifiedBy: partial.lastVerifiedBy,
        lastVerifiedDate: partial.lastVerifiedDate,
      };
      return { ...prev, skillMappings: [...prev.skillMappings, next] };
    });
  }, []);

  const addOrUpdateSkillMapping = useCallback((mapping: SkillMapping) => {
    setState((prev) => {
      const exists = prev.skillMappings.some((m) => m.skill === mapping.skill);
      return {
        ...prev,
        skillMappings: exists
          ? prev.skillMappings.map((m) => (m.skill === mapping.skill ? mapping : m))
          : [...prev.skillMappings, mapping],
      };
    });
  }, []);

  const updateRecommendation = useCallback(
    (id: string, partial: Partial<CurriculumRecommendation>) => {
      setState((prev) => ({
        ...prev,
        recommendations: prev.recommendations.map((r) =>
          r.id === id ? { ...r, ...partial } : r
        ),
      }));
    },
    []
  );

  const setRecommendationApproval = useCallback((id: string, approvalState: ApprovalState) => {
    setState((prev) => ({
      ...prev,
      recommendations: prev.recommendations.map((r) =>
        r.id === id ? { ...r, approvalState } : r
      ),
    }));
  }, []);

  const toggleSimulatorProposal = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      simulatorProposals: prev.simulatorProposals.map((p) =>
        p.id === id ? { ...p, enabled: !p.enabled } : p
      ),
    }));
  }, []);

  const setProposalTargetCoverage = useCallback(
    (id: string, targetCoverage: 'confirmed_covered' | 'partially_covered') => {
      setState((prev) => ({
        ...prev,
        simulatorProposals: prev.simulatorProposals.map((p) =>
          p.id === id ? { ...p, targetCoverage } : p
        ),
      }));
    },
    []
  );

  const resetSimulator = useCallback(() => {
    setState((prev) => ({
      ...prev,
      simulatorProposals: prev.simulatorProposals.map((p) => ({ ...p, enabled: false })),
    }));
  }, []);

  const addSimulatorProposal = useCallback((proposal: SimulatorProposal) => {
    setState((prev) => ({
      ...prev,
      simulatorProposals: [proposal, ...prev.simulatorProposals],
    }));
  }, []);

  const toggleMilestone = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      careerMilestones: prev.careerMilestones.map((m) =>
        m.id === id ? { ...m, completed: !m.completed } : m
      ),
    }));
  }, []);

  const submitEmployerFeedback = useCallback((entry: EmployerFeedback) => {
    setState((prev) => ({
      ...prev,
      employerFeedback: [entry, ...prev.employerFeedback],
    }));
  }, []);

  const deleteEmployerFeedback = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      employerFeedback: prev.employerFeedback.filter((f) => f.id !== id),
    }));
  }, []);

  const resetWorkspace = useCallback(() => {
    clearWorkspaceState();
    setState(getDefaultWorkspaceState());
    addToast('Demonstration workspace restored to preliminary baseline.', 'info');
  }, [addToast]);

  const exportWorkspaceJson = useCallback(() => JSON.stringify(state, null, 2), [state]);

  const importWorkspaceJson = useCallback(
    (jsonText: string) => {
      try {
        const parsed = JSON.parse(jsonText) as Partial<PersistedWorkspaceState>;
        if (!parsed.subjects || !parsed.industryRecords) {
          return false;
        }
        const defaults = getDefaultWorkspaceState();
        setState({
          version: 1,
          settings: { ...defaults.settings, ...(parsed.settings ?? {}) },
          subjects: parsed.subjects,
          curriculumVersions: parsed.curriculumVersions ?? defaults.curriculumVersions,
          industryRecords: parsed.industryRecords,
          skillMappings: parsed.skillMappings ?? defaults.skillMappings,
          recommendations: parsed.recommendations ?? defaults.recommendations,
          simulatorProposals: parsed.simulatorProposals ?? defaults.simulatorProposals,
          careerMilestones: parsed.careerMilestones ?? defaults.careerMilestones,
          employerFeedback: parsed.employerFeedback ?? defaults.employerFeedback,
        });
        return true;
      } catch {
        return false;
      }
    },
    []
  );

  const value = useMemo(
    () => ({
      settings: state.settings,
      subjects: state.subjects,
      curriculumVersions: state.curriculumVersions,
      industryRecords: state.industryRecords,
      skillMappings: state.skillMappings,
      recommendations: state.recommendations,
      simulatorProposals: state.simulatorProposals,
      careerMilestones: state.careerMilestones,
      employerFeedback: state.employerFeedback,
      filters,
      toasts,
      setFilters,
      updateSettings,
      addToast,
      dismissToast,
      addSubject,
      updateSubject,
      deleteSubject,
      addCurriculumVersion,
      addIndustryRecord,
      updateIndustryRecord,
      deleteIndustryRecord,
      importIndustryRecords,
      deduplicateIndustry,
      updateSkillMapping,
      addOrUpdateSkillMapping,
      updateRecommendation,
      setRecommendationApproval,
      toggleSimulatorProposal,
      setProposalTargetCoverage,
      resetSimulator,
      addSimulatorProposal,
      toggleMilestone,
      submitEmployerFeedback,
      deleteEmployerFeedback,
      resetWorkspace,
      exportWorkspaceJson,
      importWorkspaceJson,
    }),
    [
      state,
      filters,
      toasts,
      updateSettings,
      addToast,
      dismissToast,
      addSubject,
      updateSubject,
      deleteSubject,
      addCurriculumVersion,
      addIndustryRecord,
      updateIndustryRecord,
      deleteIndustryRecord,
      importIndustryRecords,
      deduplicateIndustry,
      updateSkillMapping,
      addOrUpdateSkillMapping,
      updateRecommendation,
      setRecommendationApproval,
      toggleSimulatorProposal,
      setProposalTargetCoverage,
      resetSimulator,
      addSimulatorProposal,
      toggleMilestone,
      submitEmployerFeedback,
      deleteEmployerFeedback,
      resetWorkspace,
      exportWorkspaceJson,
      importWorkspaceJson,
    ]
  );

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace(): WorkspaceContextValue {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error('useWorkspace must be used inside WorkspaceProvider');
  return ctx;
}
