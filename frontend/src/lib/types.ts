export interface AtsCheckResult {
  score: number;
  checks: {
    label: string;
    passed: boolean;
    advice: string;
  }[];
}

export interface RoleOptimizationResult {
  targetRole: string;
  recommendedSectionOrder: string[];
  highlightedSkills: string[];
  suggestedSummary: string;
  guidance: string[];
}

export interface ResumeDiffProposal {
  field: string;
  label: string;
  currentValue: string;
  proposedValue: string;
  changed: boolean;
}
