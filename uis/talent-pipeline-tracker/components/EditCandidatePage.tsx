"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import CandidateForm from "@/components/CandidateForm";
import ErrorState from "@/components/ErrorState";
import LoadingState from "@/components/LoadingState";
import { useCandidate } from "@/hooks/useCandidate";
import { updateCandidate } from "@/services/api";
import type { CandidateFormValues } from "@/lib/validation";
import type { CandidateInput } from "@/types/candidate";

const EditCandidatePage = () => {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { candidate, isLoading, error, reload } = useCandidate(id);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!successMessage) return;
    const timer = setTimeout(() => router.push(`/candidates/${id}`), 1500);
    return () => clearTimeout(timer);
  }, [id, router, successMessage]);

  if (isLoading) return <LoadingState />;
  if (error || !candidate) {
    return (
      <div className="space-y-4">
        <ErrorState message={error ?? "No se encontró la candidatura."} onRetry={reload} />
        <Link href={`/candidates/${id}`} className="text-sm font-medium text-blue-700 hover:underline">
          ← Volver al detalle
        </Link>
      </div>
    );
  }

  const initialValues: CandidateFormValues = {
    full_name: candidate.full_name,
    email: candidate.email,
    phone: candidate.phone,
    position: candidate.position,
    experience_years: String(candidate.experience_years),
    linkedin_url: candidate.linkedin_url ?? "",
    cv_url: candidate.cv_url ?? "",
  };
  const submitCandidate = async (input: CandidateInput): Promise<void> => {
    await updateCandidate(id, input);
    setSuccessMessage("✓ Datos actualizados correctamente");
  };

  return (
    <main className="mx-auto max-w-3xl space-y-6">
      <Link href={`/candidates/${id}`} className="text-sm font-medium text-blue-700 hover:underline">
        ← Volver al detalle
      </Link>
      <h1 className="text-2xl font-bold tracking-tight text-gray-900">
        Editar candidatura — {candidate.full_name}
      </h1>
      <CandidateForm
        initialValues={initialValues}
        submitLabel="Guardar cambios"
        onSubmit={submitCandidate}
        successMessage={successMessage}
        cancelHref={`/candidates/${id}`}
      />
    </main>
  );
};

export default EditCandidatePage;
