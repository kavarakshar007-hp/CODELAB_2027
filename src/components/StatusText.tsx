import { AlertCircle, CheckCircle2, Clock3, HelpCircle } from 'lucide-react';
import { CoverageStatus, VerificationStatus } from '../types/domain';

export function CoverageLabel({ status }: { status: CoverageStatus }) {
  switch (status) {
    case 'confirmed_covered':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1F6E4A] whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          Confirmed covered
        </span>
      );
    case 'partially_covered':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9A6314] whitespace-nowrap">
          <Clock3 className="w-3.5 h-3.5 shrink-0" />
          Partially covered
        </span>
      );
    case 'confirmed_missing':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9E2F2B] whitespace-nowrap">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          Confirmed missing
        </span>
      );
    case 'not_yet_verified':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6E6658] whitespace-nowrap">
          <HelpCircle className="w-3.5 h-3.5 shrink-0" />
          Not yet verified
        </span>
      );
  }
}

export function VerificationText({ status }: { status: VerificationStatus }) {
  switch (status) {
    case 'verified':
      return <span className="text-xs font-medium text-[#1F6E4A]">Verified</span>;
    case 'needs_review':
      return <span className="text-xs font-medium text-[#9A6314]">Needs review</span>;
    default:
      return <span className="text-xs font-medium text-[#6E6658]">Preliminary</span>;
  }
}
