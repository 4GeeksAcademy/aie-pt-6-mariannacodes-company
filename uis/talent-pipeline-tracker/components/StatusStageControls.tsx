import { STAGE_OPTIONS, STATUS_OPTIONS } from "@/lib/labels";
import type { CandidateStage, CandidateStatus } from "@/types/candidate";

interface StatusStageControlsProps {
  status: CandidateStatus;
  stage: CandidateStage;
  isSaving: boolean;
  saveMessage: string | null;
  saveError: string | null;
  updateField: (changes: {
    status?: CandidateStatus;
    stage?: CandidateStage;
  }) => Promise<void>;
}

const StatusStageControls = ({
  status,
  stage,
  isSaving,
  saveMessage,
  saveError,
  updateField,
}: StatusStageControlsProps) => {
  const changeStatus = (value: string): void => {
    const option = STATUS_OPTIONS.find((item) => item.value === value);
    if (option) {
      void updateField({ status: option.value });
    }
  };
  const changeStage = (value: string): void => {
    const option = STAGE_OPTIONS.find((item) => item.value === value);
    if (option) {
      void updateField({ stage: option.value });
    }
  };

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-lg font-semibold text-gray-900">Estado del proceso</h2>
      <div className="space-y-4">
        <div>
          <label htmlFor="detail-status" className="mb-1.5 block text-sm font-medium text-gray-700">Estado</label>
          <select
            id="detail-status"
            value={status}
            disabled={isSaving}
            onChange={(event) => changeStatus(event.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm disabled:bg-gray-100"
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="detail-stage" className="mb-1.5 block text-sm font-medium text-gray-700">Etapa</label>
          <select
            id="detail-stage"
            value={stage}
            disabled={isSaving}
            onChange={(event) => changeStage(event.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm disabled:bg-gray-100"
          >
            {STAGE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </div>
      </div>
      {isSaving && <p className="mt-3 text-sm text-gray-500">Guardando…</p>}
      {saveMessage && <p className="mt-3 text-sm text-green-700" role="status">{saveMessage}</p>}
      {saveError && <p className="mt-3 text-sm text-red-700" role="alert">{saveError}</p>}
    </section>
  );
};

export default StatusStageControls;
