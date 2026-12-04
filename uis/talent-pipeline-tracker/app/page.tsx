import { Suspense } from "react";
import CandidatesPage from "@/components/CandidatesPage";
import LoadingState from "@/components/LoadingState";

export default function Home() {
  return (
    <Suspense fallback={<LoadingState />}>
      <CandidatesPage />
    </Suspense>
  );
}
