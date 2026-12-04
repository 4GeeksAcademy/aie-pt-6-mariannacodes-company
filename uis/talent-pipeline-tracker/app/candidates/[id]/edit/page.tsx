import { Suspense } from "react";
import EditCandidatePage from "@/components/EditCandidatePage";
import LoadingState from "@/components/LoadingState";

export default function Page() {
  return (
    <Suspense fallback={<LoadingState />}>
      <EditCandidatePage />
    </Suspense>
  );
}
