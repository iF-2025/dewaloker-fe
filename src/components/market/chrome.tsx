"use client";

import { Button } from "@/components/ui/button";
import { ArrowUpRight, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dialog } from "radix-ui";
import { useEffect, useState } from "react";
import { useMarketAccount } from "@/lib/market-api";

const links = [
  ["/lowongan", "Lowongan"],
  ["/peta", "Peta lowongan"],
  ["/analisis-cv", "Analisis CV"],
] as const;

export function PublicHeader() {
  const path = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const { data: account } = useMarketAccount();
  const navigation = account ? [...links, ["/komunitas", "Komunitas"], ["/chat", "Chat"]] : links;
  const accountLabel = account ? "Akun" : "Masuk";
  const dashboardLabel = account ? "Dasbor" : "Pasang lowongan";
  const dashboardHref = account?.role === "seeker" ? "/pelamar" : "/hr";
  const mobileLinks = [["/", "Beranda"], ...navigation] as const;
  const currentPage = (href: string) =>
    path === href || (href !== "/" && path.startsWith(href + "/")) ? "page" : undefined;

  useEffect(() => {
    if (!menuOpen) return;
    const desktop = window.matchMedia("(width > 740px)");
    const closeOnDesktop = () => {
      if (desktop.matches) setMenuOpen(false);
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, [menuOpen]);

  return (
    <header className="market-top">
      <div className="market-shell market-header">
        <Link href="/" className="market-home">
          Dewaloker
        </Link>
        <div className="mobile-market-nav">
          <Dialog.Root open={menuOpen} onOpenChange={setMenuOpen}>
            <Dialog.Trigger asChild>
              <Button variant="plain" className="mobile-menu-button" aria-label="Menu navigasi">
                <Menu size={24} aria-hidden="true" />
              </Button>
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="mobile-nav-backdrop" />
              <Dialog.Content className="mobile-nav-panel" aria-describedby={undefined}>
                <Dialog.Title className="sr-only">Menu navigasi</Dialog.Title>
                <div className="mobile-nav-header">
                  <Dialog.Close asChild>
                    <Link href="/" className="mobile-nav-home">
                      Dewaloker
                    </Link>
                  </Dialog.Close>
                  <Dialog.Close asChild>
                    <Button variant="plain" className="mobile-nav-close" aria-label="Tutup menu">
                      <X size={25} aria-hidden="true" />
                    </Button>
                  </Dialog.Close>
                </div>
                <nav className="mobile-nav-links" aria-label="Navigasi utama">
                  {mobileLinks.map(([href, label]) => (
                    <Dialog.Close key={href} asChild>
                      <Link href={href} aria-current={currentPage(href)}>
                        {label}
                      </Link>
                    </Dialog.Close>
                  ))}
                </nav>
                <div className="mobile-nav-actions">
                  <Dialog.Close asChild>
                    <Link href="/akun" aria-current={currentPage("/akun")}>
                      {accountLabel}
                    </Link>
                  </Dialog.Close>
                  <Dialog.Close asChild>
                    <Link
                      href={dashboardHref}
                      className="mobile-nav-primary"
                      aria-current={currentPage(dashboardHref)}
                    >
                      {dashboardLabel}
                    </Link>
                  </Dialog.Close>
                </div>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
        <nav className="market-links" aria-label="Navigasi utama">
          {navigation.map(([href, label]) => (
            <Link key={href} href={href} aria-current={currentPage(href)}>
              {label}
            </Link>
          ))}
        </nav>
        <div className="market-actions">
          <Link href="/akun" className="market-button market-plain">
            {accountLabel}
          </Link>
          <Button asChild>
            <Link href={dashboardHref}>
              {dashboardLabel}
              <ArrowUpRight aria-hidden="true" size={15} />
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
