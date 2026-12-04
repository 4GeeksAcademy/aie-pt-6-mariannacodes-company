import { Suspense } from "react";
import CandidateDetailPage from "@/components/CandidateDetailPage";
import LoadingState from "@/components/LoadingState";

export default function Page() {
  return (
    <Suspense fallback={<LoadingState />}>
      <CandidateDetailPage />
    </Suspense>
  );
}
