"use client";

import { Button } from "@/components/ui/button";
import { ArrowUpRight, Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { DropdownMenu } from "radix-ui";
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
  const currentPage = (href: string) =>
    path === href || (href !== "/" && path.startsWith(href + "/")) ? "page" : undefined;

  return (
    <header className="market-top">
      <div className="market-shell market-header">
        <Link href="/" className="market-home">
          Dewaloker
        </Link>
        <div className="mobile-market-nav">
          <DropdownMenu.Root modal={false}>
            <DropdownMenu.Trigger asChild>
              <Button variant="plain" className="mobile-menu-button" aria-label="Menu navigasi">
                <Menu size={24} aria-hidden="true" />
              </Button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Content
              align="start"
              sideOffset={6}
              collisionPadding={12}
              className="mobile-menu"
            >
              {([["/", "Beranda"], ...navigation] as const).map(([href, label]) => (
                <DropdownMenu.Item key={href} className="mobile-menu-link" asChild>
                  <Link href={href} aria-current={currentPage(href)}>
                    {label}
                  </Link>
                </DropdownMenu.Item>
              ))}
            </DropdownMenu.Content>
          </DropdownMenu.Root>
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
