"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import CandidateForm from "@/components/CandidateForm";
import { createCandidate } from "@/services/api";
import type { CandidateFormValues } from "@/lib/validation";
import type { CandidateInput } from "@/types/candidate";

const INITIAL_VALUES: CandidateFormValues = {
  full_name: "",
  email: "",
  phone: "",
  position: "Asistente de Dirección",
  experience_years: "",
  linkedin_url: "",
  cv_url: "",
};

const NewCandidatePage = () => {
  const router = useRouter();
  const [createdId, setCreatedId] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!createdId) return;
    const timer = setTimeout(() => router.push(`/candidates/${createdId}`), 1500);
    return () => clearTimeout(timer);
  }, [createdId, router]);

  const submitCandidate = async (input: CandidateInput): Promise<void> => {
    const candidate = await createCandidate(input);
    setSuccessMessage("✓ Candidatura registrada correctamente");
    setCreatedId(candidate.id);
  };

  return (
    <main className="mx-auto max-w-3xl space-y-6">
      <Link href="/" className="text-sm font-medium text-blue-700 hover:underline">
        ← Volver al listado
      </Link>
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">
          Registrar nueva candidatura
        </h1>
        <p className="mt-2 text-gray-600">
          Proceso: Asistente de Dirección · Sede corporativa, Medellín
        </p>
      </header>
      <CandidateForm
        initialValues={INITIAL_VALUES}
        submitLabel="Registrar candidatura"
        onSubmit={submitCandidate}
        successMessage={successMessage}
        cancelHref="/"
      />
    </main>
  );
};

export default NewCandidatePage;
