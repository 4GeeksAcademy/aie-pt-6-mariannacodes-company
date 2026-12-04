"use client";

import { useState } from "react";
import {
  validateCandidate,
  type CandidateFormErrors,
  type CandidateFormValues,
} from "@/lib/validation";
import type { CandidateInput } from "@/types/candidate";

type TouchedFields = Partial<Record<keyof CandidateFormValues, boolean>>;

export const useCandidateForm = (
  initialValues: CandidateFormValues,
  onSubmit: (input: CandidateInput) => Promise<void>,
) => {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<CandidateFormErrors>({});
  const [touched, setTouched] = useState<TouchedFields>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleChange = (
    field: keyof CandidateFormValues,
    value: string,
  ): void => {
    const nextValues = { ...values, [field]: value };
    setValues(nextValues);
    if (touched[field]) {
      setErrors((current) => ({
        ...current,
        [field]: validateCandidate(nextValues)[field],
      }));
    }
  };

  const handleBlur = (field: keyof CandidateFormValues): void => {
    setTouched((current) => ({ ...current, [field]: true }));
    setErrors((current) => ({
      ...current,
      [field]: validateCandidate(values)[field],
    }));
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    event.preventDefault();
    const nextErrors = validateCandidate(values);
    const fields = Object.keys(values) as (keyof CandidateFormValues)[];
    setErrors(nextErrors);
    setTouched(Object.fromEntries(fields.map((field) => [field, true])));
    const firstInvalidField = fields.find((field) => nextErrors[field]);
    if (firstInvalidField) {
      const element = event.currentTarget.elements.namedItem(firstInvalidField);
      if (element instanceof HTMLElement) element.focus();
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    setSuccessMessage(null);
    try {
      await onSubmit({
        full_name: values.full_name.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        position: values.position.trim(),
        experience_years: Number(values.experience_years),
        linkedin_url: values.linkedin_url.trim() || null,
        cv_url: values.cv_url.trim() || null,
      });
      setSuccessMessage("✓ Datos guardados correctamente");
    } catch (caughtError) {
      setSubmitError(
        caughtError instanceof Error
          ? caughtError.message
          : "No se pudieron guardar los datos.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    values,
    errors,
    touched,
    isSubmitting,
    submitError,
    successMessage,
    handleChange,
    handleBlur,
    handleSubmit,
  };
};
