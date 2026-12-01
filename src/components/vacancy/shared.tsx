import { BriefcaseBusiness, CircleAlert, LoaderCircle, ShieldCheck } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import type { DraftStatus } from "@/lib/vacancy-api";

export function Brand() {
  return (
    <Link href="/admin" className="wordmark" aria-label="Dewaloker, beranda ruang kerja">
      <span className="brand-symbol">
        <BriefcaseBusiness size={20} aria-hidden="true" />
      </span>
      <span>
        dewaloker<span className="brand-dot">.</span>
        <small>Ruang kerja admin</small>
      </span>
    </Link>
  );
}

export function Loading({ children = "Memuat…" }: { children?: ReactNode }) {
  return (
    <p className="loading-line" role="status">
      <LoaderCircle size={18} aria-hidden="true" />
      {children}
    </p>
  );
}

export function Alert({ children }: { children: ReactNode }) {
  return (
    <div className="alert" role="alert">
      <CircleAlert size={18} aria-hidden="true" />
      <div>{children}</div>
    </div>
  );
}

export function Status({ status }: { status: DraftStatus }) {
  return status === "approved" ? (
    <span className="pill pill-approved">
      <ShieldCheck size={13} aria-hidden="true" /> Disetujui
    </span>
  ) : (
    <span className="pill pill-draft">
      <span className="status-dot" /> Draf
    </span>
  );
}

export const message = (error: unknown) =>
  error instanceof Error ? error.message : "Terjadi gangguan. Coba lagi.";
