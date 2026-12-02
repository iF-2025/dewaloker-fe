import { Suspense } from "react";
import { Listings } from "@/components/market/listings";
import { Loading } from "@/components/vacancy/shared";

export const metadata = { title: "Peta Lowongan | Dewaloker" };

export default function MapPage() {
  return (
    <Suspense
      fallback={
        <div className="map-stage">
          <div className="map-loading">
            <Loading>Memuat peta…</Loading>
          </div>
        </div>
      }
    >
      <Listings map />
    </Suspense>
  );
}
