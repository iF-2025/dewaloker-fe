import { PublicFooter, PublicHeader } from "@/components/market/chrome";
import "../network.css";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="market-site">
      <a className="skip-link" href="#main">
        Lewati ke konten
      </a>
      <PublicHeader />
      <main id="main">{children}</main>
      <PublicFooter />
    </div>
  );
}
