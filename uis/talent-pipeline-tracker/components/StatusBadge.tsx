import { STATUS_LABELS } from "@/lib/labels";
import type { CandidateStatus } from "@/types/candidate";

const STATUS_COLORS: Record<CandidateStatus, string> = {
  received: "bg-gray-100 text-gray-700",
  in_progress: "bg-blue-100 text-blue-800",
  selected: "bg-green-100 text-green-800",
  discarded: "bg-red-100 text-red-800",
};

interface StatusBadgeProps {
  status: CandidateStatus;
}

const StatusBadge = ({ status }: StatusBadgeProps) => (
  <span
    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_COLORS[status]}`}
  >
    {STATUS_LABELS[status]}
  </span>
);

export default StatusBadge;
