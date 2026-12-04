"use client";

import Link from "next/link";
import FormField from "@/components/FormField";
import { useCandidateForm } from "@/hooks/useCandidateForm";
import type { CandidateFormValues } from "@/lib/validation";
import type { CandidateInput } from "@/types/candidate";

interface CandidateFormProps {
  initialValues: CandidateFormValues;
  submitLabel: string;
  onSubmit: (input: CandidateInput) => Promise<void>;
  successMessage?: string | null;
  cancelHref: string;
}

const FIELD_CONFIG: {
  name: keyof CandidateFormValues;
  label: string;
  type?: "text" | "email" | "tel" | "number" | "url";
  min?: number;
  required?: boolean;
}[] = [
  { name: "full_name", label: "Nombre completo", required: true },
  { name: "email", label: "Email", type: "email", required: true },
  { name: "phone", label: "Teléfono", type: "tel", required: true },
  { name: "position", label: "Puesto", required: true },
  { name: "experience_years", label: "Años de experiencia", type: "number", min: 0, required: true },
  { name: "linkedin_url", label: "LinkedIn (URL, opcional)", type: "url" },
  { name: "cv_url", label: "CV (URL, opcional)", type: "url" },
];

const CandidateForm = ({
  initialValues,
  submitLabel,
  onSubmit,
  successMessage: externalSuccessMessage,
  cancelHref,
}: CandidateFormProps) => {
  const form = useCandidateForm(initialValues, onSubmit);
  const successMessage = externalSuccessMessage ?? form.successMessage;

  return (
    <form onSubmit={form.handleSubmit} noValidate className="space-y-6 rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
      {form.submitError && (
        <div role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">
          {form.submitError}
        </div>
      )}
      {successMessage && (
        <div role="status" className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800">
          {successMessage}
        </div>
      )}
      <div className="grid gap-5 sm:grid-cols-2">
        {FIELD_CONFIG.map((field) => (
          <FormField
            key={field.name}
            {...field}
            value={form.values[field.name]}
            error={form.touched[field.name] ? form.errors[field.name] : undefined}
            onChange={(value) => form.handleChange(field.name, value)}
            onBlur={() => form.handleBlur(field.name)}
          />
        ))}
      </div>
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link href={cancelHref} className="rounded-lg border border-gray-300 px-4 py-2.5 text-center text-sm font-semibold text-gray-700 hover:bg-gray-50">
          Cancelar
        </Link>
        <button type="submit" disabled={form.isSubmitting} className="rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50">
          {form.isSubmitting ? "Guardando…" : submitLabel}
        </button>
      </div>
    </form>
  );
};

export default CandidateForm;
