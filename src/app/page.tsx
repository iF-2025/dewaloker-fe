import { Suspense } from "react";
import { Loading } from "@/components/vacancy/shared";
import { Workspace } from "@/components/vacancy/workspace";

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="initial-state">
          <Loading />
        </div>
      }
    >
      <Workspace />
    </Suspense>
  );
}
