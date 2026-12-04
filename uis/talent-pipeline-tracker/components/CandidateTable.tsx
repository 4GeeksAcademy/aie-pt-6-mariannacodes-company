import Link from "next/link";
import { formatDate } from "@/lib/labels";
import type { Candidate } from "@/types/candidate";
import StageBadge from "@/components/StageBadge";
import StatusBadge from "@/components/StatusBadge";

interface CandidateTableProps {
  candidates: Candidate[];
}

const CandidateTable = ({ candidates }: CandidateTableProps) => (
  <>
    <div className="hidden overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm md:block">
      <table className="w-full text-left text-sm">
        <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
          <tr>
            <th className="px-5 py-3.5 font-semibold">Nombre</th>
            <th className="px-5 py-3.5 font-semibold">Puesto</th>
            <th className="px-5 py-3.5 font-semibold">Estado</th>
            <th className="px-5 py-3.5 font-semibold">Etapa</th>
            <th className="px-5 py-3.5 font-semibold">Fecha de aplicación</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {candidates.map((candidate) => (
            <tr key={candidate.id} className="hover:bg-gray-50">
              <td className="px-5 py-4">
                <Link className="font-medium text-gray-900 hover:text-blue-700" href={`/candidates/${encodeURIComponent(candidate.id)}`}>
                  {candidate.full_name}
                </Link>
              </td>
              <td className="px-5 py-4 text-gray-600">{candidate.position}</td>
              <td className="px-5 py-4"><StatusBadge status={candidate.status} /></td>
              <td className="px-5 py-4"><StageBadge stage={candidate.stage} /></td>
              <td className="px-5 py-4 text-gray-600">{formatDate(candidate.applied_at)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    <div className="space-y-3 md:hidden">
      {candidates.map((candidate) => (
        <Link
          key={candidate.id}
          href={`/candidates/${encodeURIComponent(candidate.id)}`}
          className="block rounded-xl border border-gray-200 bg-white p-4 shadow-sm hover:border-blue-300"
        >
          <div className="font-semibold text-gray-900">{candidate.full_name}</div>
          <div className="mt-1 text-sm text-gray-600">{candidate.position}</div>
          <div className="mt-3 flex flex-wrap gap-2">
            <StatusBadge status={candidate.status} />
            <StageBadge stage={candidate.stage} />
          </div>
          <div className="mt-3 text-xs text-gray-500">
            Fecha de aplicación: {formatDate(candidate.applied_at)}
          </div>
        </Link>
      ))}
    </div>
  </>
);

export default CandidateTable;
