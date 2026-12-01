import { Suspense } from "react";
import { Listings } from "@/components/market/listings";
import { Loading } from "@/components/vacancy/shared";

export const metadata = { title: "Lowongan Kerja | Dewaloker" };

export default function JobsPage() {
  return (
    <Suspense
      fallback={
        <div className="market-shell market-section">
          <Loading />
        </div>
      }
    >
      <Listings />
    </Suspense>
  );
}
