import { Suspense } from "react";
import { AccountPage } from "@/components/market/account";
import { Loading } from "@/components/vacancy/shared";

export const metadata = { title: "Akun | Dewaloker", robots: { index: false, follow: false } };

export default function AccountRoute() {
  return (
    <Suspense
      fallback={
        <div className="market-shell market-section">
          <Loading />
        </div>
      }
    >
      <AccountPage />
    </Suspense>
  );
}
