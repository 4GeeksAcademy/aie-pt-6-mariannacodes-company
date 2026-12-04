"use client";

import Link from "next/link";
import CandidateFilters from "@/components/CandidateFilters";
import CandidateTable from "@/components/CandidateTable";
import EmptyState from "@/components/EmptyState";
import ErrorState from "@/components/ErrorState";
import LoadingState from "@/components/LoadingState";
import SearchInput from "@/components/SearchInput";
import { useCandidateFilters } from "@/hooks/useCandidateFilters";
import { useCandidates } from "@/hooks/useCandidates";

const CandidatesPage = () => {
  const filters = useCandidateFilters();
  const { candidates, isLoading, error, reload } = useCandidates(filters);

  return (
    <main className="space-y-8">
      <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold text-blue-700">
            Brasaland Digital · People &amp; Talent
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
            Proceso de selección — Asistente de Dirección
          </h1>
          <p className="mt-2 text-gray-600">Sede corporativa, Medellín</p>
          <p className="mt-4 text-sm font-medium text-gray-700">
            {candidates.length} candidaturas
          </p>
        </div>
        <Link
          href="/candidates/new"
          className="inline-flex shrink-0 items-center justify-center rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-800"
        >
          + Nueva candidatura
        </Link>
      </header>

      <section
        aria-label="Buscar y filtrar candidaturas"
        className="space-y-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5"
      >
        <SearchInput
          value={filters.search}
          onChange={(value) => filters.updateFilter("search", value)}
        />
        <CandidateFilters
          status={filters.status}
          stage={filters.stage}
          hasActiveFilters={filters.hasActiveFilters}
          onStatusChange={(value) => filters.updateFilter("status", value)}
          onStageChange={(value) => filters.updateFilter("stage", value)}
          onClear={filters.clearFilters}
        />
      </section>

      {isLoading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : candidates.length === 0 ? (
        <EmptyState onClear={filters.clearFilters} />
      ) : (
        <CandidateTable candidates={candidates} />
      )}
    </main>
  );
};

export default CandidatesPage;
