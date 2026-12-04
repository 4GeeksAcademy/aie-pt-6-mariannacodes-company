"use client";

import { useEffect, useState } from "react";
import { getCandidate, patchCandidate } from "@/services/api";
import { STAGE_LABELS, STATUS_LABELS } from "@/lib/labels";
import type {
  Candidate,
  CandidatePatch,
} from "@/types/candidate";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const isCompleteCandidate = (value: unknown): value is Candidate =>
  isRecord(value) &&
  typeof value.id === "string" &&
  typeof value.full_name === "string" &&
  typeof value.email === "string" &&
  typeof value.phone === "string" &&
  typeof value.position === "string" &&
  (typeof value.linkedin_url === "string" || value.linkedin_url === null) &&
  (typeof value.cv_url === "string" || value.cv_url === null) &&
  typeof value.status === "string" &&
  Object.hasOwn(STATUS_LABELS, value.status) &&
  typeof value.stage === "string" &&
  Object.hasOwn(STAGE_LABELS, value.stage) &&
  typeof value.experience_years === "number" &&
  typeof value.applied_at === "string" &&
  typeof value.updated_at === "string";

export const useCandidate = (id: string) => {
  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let ignore = false;
    const loadCandidate = async (): Promise<void> => {
      setIsLoading(true);
      setError(null);
      try {
        const result = await getCandidate(id);
        if (!ignore) {
          setCandidate(result);
        }
      } catch (caughtError) {
        if (!ignore) {
          setCandidate(null);
          setError(
            caughtError instanceof Error
              ? caughtError.message
              : "No se pudo cargar la candidatura.",
          );
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    };

    void loadCandidate();
    return () => {
      ignore = true;
    };
  }, [id, reloadCount]);

  useEffect(() => {
    if (!saveMessage) {
      return;
    }
    const timer = setTimeout(() => setSaveMessage(null), 3000);
    return () => clearTimeout(timer);
  }, [saveMessage]);

  const updateField = async (changes: CandidatePatch): Promise<void> => {
    setIsSaving(true);
    setSaveMessage(null);
    setSaveError(null);
    try {
      const updatedCandidate = await patchCandidate(id, changes);
      setCandidate((current) => {
        if (!current) {
          return current;
        }
        return isCompleteCandidate(updatedCandidate)
          ? updatedCandidate
          : { ...current, ...changes };
      });
      setSaveMessage(
        changes.status !== undefined
          ? "✓ Estado actualizado"
          : "✓ Etapa actualizada",
      );
    } catch (caughtError) {
      setSaveError(
        caughtError instanceof Error
          ? caughtError.message
          : "No se pudo actualizar la candidatura.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const reload = (): void => setReloadCount((count) => count + 1);

  return {
    candidate,
    isLoading,
    error,
    isSaving,
    saveMessage,
    saveError,
    updateField,
    reload,
  };
};
