import Link from "next/link";
import { PublicFooter, PublicHeader } from "@/components/market/chrome";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="market-site">
      <a className="skip-link" href="#main">
        Lewati ke konten
      </a>
      <PublicHeader />
      <main id="main" className="market-shell market-section">
        <div className="market-heading">
          <div>
            <h1>Halaman tidak ditemukan</h1>
            <p>Periksa alamat halaman atau kembali ke beranda Dewaloker.</p>
          </div>
        </div>
        <Button asChild>
          <Link href="/">Kembali ke beranda</Link>
        </Button>
      </main>
      <PublicFooter />
    </div>
  );
}
