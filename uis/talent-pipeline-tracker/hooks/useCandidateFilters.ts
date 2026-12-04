"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { STAGE_LABELS, STATUS_LABELS } from "@/lib/labels";
import type { CandidateStage, CandidateStatus } from "@/types/candidate";

type FilterValues = {
  status: CandidateStatus | "";
  stage: CandidateStage | "";
  search: string;
};

const isCandidateStatus = (value: string): value is CandidateStatus =>
  Object.hasOwn(STATUS_LABELS, value);

const isCandidateStage = (value: string): value is CandidateStage =>
  Object.hasOwn(STAGE_LABELS, value);

export const useCandidateFilters = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const rawStatus = searchParams.get("status") ?? "";
  const rawStage = searchParams.get("stage") ?? "";
  const status: CandidateStatus | "" = isCandidateStatus(rawStatus)
    ? rawStatus
    : "";
  const stage: CandidateStage | "" = isCandidateStage(rawStage)
    ? rawStage
    : "";
  const search = searchParams.get("search") ?? "";

  const updateFilter = <Key extends keyof FilterValues>(
    key: Key,
    value: FilterValues[Key],
  ): void => {
    const query = new URLSearchParams(searchParams.toString());
    if (value) {
      query.set(key, value);
    } else {
      query.delete(key);
    }

    const queryString = query.toString();
    router.replace(
      queryString ? `${pathname}?${queryString}` : pathname,
      { scroll: false },
    );
  };

  const clearFilters = (): void => {
    const query = new URLSearchParams(searchParams.toString());
    query.delete("status");
    query.delete("stage");
    query.delete("search");
    const queryString = query.toString();
    router.replace(
      queryString ? `${pathname}?${queryString}` : pathname,
      { scroll: false },
    );
  };

  return {
    status,
    stage,
    search,
    updateFilter,
    clearFilters,
    hasActiveFilters: Boolean(status || stage || search),
  };
};
