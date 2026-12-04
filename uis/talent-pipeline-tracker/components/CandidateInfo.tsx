import type { ReactNode } from "react";
import { formatDate } from "@/lib/labels";
import type { Candidate } from "@/types/candidate";
import StageBadge from "@/components/StageBadge";
import StatusBadge from "@/components/StatusBadge";

interface CandidateInfoProps {
  candidate: Candidate;
}

interface InfoFieldProps {
  label: string;
  children: ReactNode;
}

const InfoField = ({ label, children }: InfoFieldProps) => (
  <div>
    <dt className="text-sm text-gray-500">{label}</dt>
    <dd className="mt-1 break-words font-medium text-gray-900">{children}</dd>
  </div>
);

const CandidateInfo = ({ candidate }: CandidateInfoProps) => (
  <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
    <h2 className="mb-5 text-lg font-semibold text-gray-900">Datos de la candidatura</h2>
    <dl className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
      <InfoField label="Nombre completo">{candidate.full_name}</InfoField>
      <InfoField label="Email">
        <a className="text-blue-700 hover:underline" href={`mailto:${candidate.email}`}>
          {candidate.email}
        </a>
      </InfoField>
      <InfoField label="Teléfono">
        <a className="text-blue-700 hover:underline" href={`tel:${candidate.phone}`}>
          {candidate.phone}
        </a>
      </InfoField>
      <InfoField label="Puesto">{candidate.position}</InfoField>
      <InfoField label="LinkedIn">
        {candidate.linkedin_url ? (
          <a className="text-blue-700 hover:underline" href={candidate.linkedin_url} target="_blank" rel="noopener noreferrer">
            {candidate.linkedin_url}
          </a>
        ) : "No indicado"}
      </InfoField>
      <InfoField label="CV">
        {candidate.cv_url ? (
          <a className="text-blue-700 hover:underline" href={candidate.cv_url} target="_blank" rel="noopener noreferrer">
            Ver CV
          </a>
        ) : "No indicado"}
      </InfoField>
      <InfoField label="Años de experiencia">{candidate.experience_years}</InfoField>
      <InfoField label="Estado"><StatusBadge status={candidate.status} /></InfoField>
      <InfoField label="Etapa"><StageBadge stage={candidate.stage} /></InfoField>
      <InfoField label="Fecha de aplicación">{formatDate(candidate.applied_at)}</InfoField>
      <InfoField label="Última actualización">{formatDate(candidate.updated_at)}</InfoField>
    </dl>
  </section>
);

export default CandidateInfo;
