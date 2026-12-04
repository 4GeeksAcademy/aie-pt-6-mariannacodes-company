"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import CandidateInfo from "@/components/CandidateInfo";
import ErrorState from "@/components/ErrorState";
import LoadingState from "@/components/LoadingState";
import NotesSection from "@/components/NotesSection";
import StatusStageControls from "@/components/StatusStageControls";
import { useCandidate } from "@/hooks/useCandidate";
import { useCandidateFilters } from "@/hooks/useCandidateFilters";
const CandidateDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const {
    candidate,
    isLoading,
    error,
    isSaving,
    saveMessage,
    saveError,
    updateField,
    reload,
  } = useCandidate(id);
  const filters = useCandidateFilters();
  const query = {
    ...(filters.status ? { status: filters.status } : {}),
    ...(filters.stage ? { stage: filters.stage } : {}),
    ...(filters.search ? { search: filters.search } : {}),
  };
  const listHref = { pathname: "/", query };
  if (isLoading) return <LoadingState />;
  if (error || !candidate) {
    return (
      <div className="space-y-4">
        <ErrorState
          message={error ?? "No se encontró la candidatura."}
          onRetry={reload}
        />
        <Link href={listHref} className="text-sm font-medium text-blue-700 hover:underline">
          ← Volver al listado
        </Link>
      </div>
    );
  }
  return (
    <main className="space-y-6">
      <Link href={listHref} className="text-sm font-medium text-blue-700 hover:underline">
        ← Volver al listado
      </Link>
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">{candidate.full_name}</h1>
          <p className="mt-1 text-gray-600">{candidate.position}</p>
        </div>
        <Link
          href={`/candidates/${id}/edit`}
          className="inline-flex items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
        >
          Editar datos
        </Link>
      </header>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <StatusStageControls
            status={candidate.status}
            stage={candidate.stage}
            isSaving={isSaving}
            saveMessage={saveMessage}
            saveError={saveError}
            updateField={updateField}
          />
          <CandidateInfo candidate={candidate} />
        </div>
        <NotesSection candidateId={id} />
      </div>
    </main>
  );
};

export default CandidateDetailPage;
