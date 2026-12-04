import { STAGE_LABELS } from "@/lib/labels";
import type { CandidateStage } from "@/types/candidate";

const STAGE_COLORS: Record<CandidateStage, string> = {
  pending: "bg-amber-100 text-amber-800",
  review: "bg-purple-100 text-purple-800",
  personal_interview: "bg-violet-100 text-violet-800",
  technical_interview: "bg-fuchsia-100 text-fuchsia-800",
  offer_presented: "bg-amber-200 text-amber-900",
};

interface StageBadgeProps {
  stage: CandidateStage;
}

const StageBadge = ({ stage }: StageBadgeProps) => (
  <span
    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${STAGE_COLORS[stage]}`}
  >
    {STAGE_LABELS[stage]}
  </span>
);

export default StageBadge;
