"use client";

import { useEffect, useState } from "react";
import { getCandidates } from "@/services/api";
import type {
  Candidate,
  CandidateStage,
  CandidateStatus,
} from "@/types/candidate";

interface UseCandidatesFilters {
  status: CandidateStatus | "";
  stage: CandidateStage | "";
  search: string;
}

export const useCandidates = ({
  status,
  stage,
  search,
}: UseCandidatesFilters) => {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let ignore = false;
    const timer = setTimeout(async () => {
      setIsLoading(true);
      setError(null);
      try {
        const results = await getCandidates({
          status: status || undefined,
          stage: stage || undefined,
          search: search || undefined,
        });
        if (!ignore) {
          setCandidates(results);
        }
      } catch (caughtError) {
        if (!ignore) {
          setError(
            caughtError instanceof Error
              ? caughtError.message
              : "No se pudieron cargar las candidaturas.",
          );
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    }, 300);

    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [status, stage, search, reloadCount]);

  const reload = (): void => setReloadCount((count) => count + 1);

  return { candidates, isLoading, error, reload };
};
