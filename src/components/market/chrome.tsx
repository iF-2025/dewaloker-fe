"use client";

import { Button } from "@/components/ui/button";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMarketAccount } from "@/lib/market-api";

const links = [
  ["/lowongan", "Lowongan"],
  ["/peta", "Peta lowongan"],
  ["/analisis-cv", "Analisis CV"],
] as const;

export function PublicHeader() {
  const path = usePathname();
  const account = useMarketAccount();
  const navigation = account.data
    ? [...links, ["/komunitas", "Komunitas"], ["/chat", "Chat"]]
    : links;
  return (
    <header className="market-top">
      <div className="market-shell market-header">
        <Link href="/" className="market-home">
          Dewaloker
        </Link>
        <nav className="market-links" aria-label="Navigasi utama">
          {navigation.map(([href, label]) => (
            <Link key={href} href={href} aria-current={path.startsWith(href) ? "page" : undefined}>
              {label}
            </Link>
          ))}
        </nav>
        <div className="market-actions">
          <Link href="/akun" className="market-button market-plain">
            {account.data ? "Akun" : "Masuk"}
          </Link>
          <Button asChild>
            <Link
              href={account.data?.role === "seeker" ? "/pelamar" : "/hr"}
              className="header-action"
            >
              {account.data ? "Dasbor" : "Pasang lowongan"}
              <ArrowUpRight aria-hidden="true" size={15} />
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="market-footer">
      <div className="market-shell market-footer-inner">
        <nav aria-label="Navigasi footer">
          <Link href="/">Beranda</Link>
          {links.map(([href, label]) => (
            <Link key={href} href={href}>
              {label}
            </Link>
          ))}
          <Link href="/admin">Ruang admin</Link>
        </nav>
      </div>
    </footer>
  );
}
