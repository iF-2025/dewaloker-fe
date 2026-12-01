import type { Metadata } from "next";
import { Suspense } from "react";
import { Loading } from "@/components/vacancy/shared";
import { Workspace } from "@/components/vacancy/workspace";

export const metadata: Metadata = {
  title: "Dewaloker | Ruang Kerja Admin",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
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
