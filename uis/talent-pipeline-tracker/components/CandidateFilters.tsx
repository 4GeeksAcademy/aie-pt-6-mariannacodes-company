import { STAGE_OPTIONS, STATUS_OPTIONS } from "@/lib/labels";
import type { CandidateStage, CandidateStatus } from "@/types/candidate";

interface CandidateFiltersProps {
  status: CandidateStatus | "";
  stage: CandidateStage | "";
  hasActiveFilters: boolean;
  onStatusChange: (value: CandidateStatus | "") => void;
  onStageChange: (value: CandidateStage | "") => void;
  onClear: () => void;
}

const CandidateFilters = ({
  status,
  stage,
  hasActiveFilters,
  onStatusChange,
  onStageChange,
  onClear,
}: CandidateFiltersProps) => (
  <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
    <div className="flex-1">
      <label htmlFor="candidate-status" className="mb-1.5 block text-sm font-medium text-gray-700">
        Estado
      </label>
      <select
        id="candidate-status"
        value={status}
        onChange={(event) => onStatusChange(event.target.value as CandidateStatus | "")}
        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm"
      >
        <option value="">Todos los estados</option>
        {STATUS_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </div>
    <div className="flex-1">
      <label htmlFor="candidate-stage" className="mb-1.5 block text-sm font-medium text-gray-700">
        Etapa
      </label>
      <select
        id="candidate-stage"
        value={stage}
        onChange={(event) => onStageChange(event.target.value as CandidateStage | "")}
        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm"
      >
        <option value="">Todas las etapas</option>
        {STAGE_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </div>
    {hasActiveFilters && (
      <button
        type="button"
        onClick={onClear}
        className="rounded-lg px-3 py-2.5 text-sm font-medium text-blue-700 hover:bg-blue-50"
      >
        Limpiar filtros
      </button>
    )}
  </div>
);

export default CandidateFilters;
