"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, BriefcaseBusiness, Check, FileText, Send, Target, Users } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Alert, Loading, message } from "@/components/vacancy/shared";
import {
  applyForJob,
  candidateDashboard,
  myApplication,
  saveSkills,
  useMarketAccount,
  type Job,
  type Recommendation,
} from "@/lib/market-api";
import { dateLabel } from "@/lib/vacancy-api";
import { AccountGate } from "./account";
import { JobRow } from "./job-row";

export function SkillChips({ skills }: { skills: string[] }) {
  return (
    <ul className="market-chips network-chips" aria-label="Keterampilan">
      {skills.map((skill) => (
        <li key={skill}>
          <span>{skill}</span>
        </li>
      ))}
    </ul>
  );
}

export function RecommendedJobs({
  items,
  available = true,
}: {
  items: Recommendation[];
  available?: boolean;
}) {
  return (
    <section className="network-section">
      <div className="market-heading">
        <div>
          <h2>Lowongan yang cocok</h2>
          <p>Diurutkan berdasarkan keterampilan yang tercantum pada lowongan aktif.</p>
        </div>
        <Link className="market-text-link" href="/lowongan">
          Semua lowongan <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </div>
      {!available ? (
        <Alert>Rekomendasi belum bisa dimuat. Coba analisis lagi sebentar.</Alert>
      ) : items.length ? (
        <div className="network-recommendations">
          {items.map(({ job, matched_skills }) => (
            <div key={job.id} className="network-recommendation">
              <JobRow job={job} />
              <div>
                <strong>{matched_skills.length} keterampilan cocok</strong>
                <SkillChips skills={matched_skills} />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="market-empty">
          <span className="market-icon">
            <Target size={23} aria-hidden="true" />
          </span>
          <div>
            <h3>Belum ada rekomendasi</h3>
            <p>Rekomendasi muncul saat keterampilanmu tercantum pada lowongan yang masih aktif.</p>
          </div>
        </div>
      )}
    </section>
  );
}

export function CandidateDashboard() {
  const account = useMarketAccount();
  return (
    <section className="market-shell market-section">
      <div className="market-heading">
        <div>
          <h1>Dasbor pelamar</h1>
          <p>Lihat rekomendasi dan lacak lamaran yang kamu kirim lewat Dewaloker.</p>
        </div>
      </div>
      {account.isPending ? (
        <Loading>Memeriksa akun…</Loading>
      ) : account.isError ? (
        <Alert>{message(account.error)}</Alert>
      ) : !account.data ? (
        <AccountGate purpose="membuka dasbor pelamar" next="/pelamar" />
      ) : account.data.role === "seeker" ? (
        <CandidateContent name={account.data.name} />
      ) : (
        <div className="market-content access-prompt">
          <h2>Dasbor untuk pencari kerja</h2>
          <p>Akun kamu terdaftar sebagai HR.</p>
          <Link href="/hr" className="market-button market-dark">
            Buka ruang HR
          </Link>
        </div>
      )}
    </section>
  );
}

function CandidateContent({ name }: { name: string }) {
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [clearing, setClearing] = useState(false);
  const cache = useQueryClient();
  const data = useQuery({
    queryKey: ["market-private", "candidate", page],
    queryFn: ({ signal }) => candidateDashboard(page, signal),
  });

  async function clear() {
    setError("");
    setClearing(true);
    try {
      await saveSkills([]);
      void cache.invalidateQueries({ queryKey: ["market-private", "candidate"] });
    } catch (failure) {
      setError(message(failure));
    } finally {
      setClearing(false);
    }
  }

  return (
    <>
      <div className="market-content network-overview">
        <span className="market-icon">
          <BriefcaseBusiness size={23} aria-hidden="true" />
        </span>
        <div>
          <h2>{name}</h2>
          <p>Pencari kerja</p>
        </div>
        <div className="market-actions">
          <Link href="/analisis-cv" className="market-button market-dark">
            <FileText size={17} aria-hidden="true" /> Analisis CV
          </Link>
          <Link href="/komunitas" className="market-button market-light">
            <Users size={17} aria-hidden="true" /> Komunitas
          </Link>
        </div>
      </div>
      {data.isPending ? (
        <Loading>Memuat lamaran…</Loading>
      ) : data.isError ? (
        <Alert>
          {message(data.error)}{" "}
          <Button
            variant="plain"
            type="button"
            className="market-text-link"
            onClick={() => void data.refetch()}
          >
            Coba lagi
          </Button>
        </Alert>
      ) : (
        <>
          <section className="network-section market-content">
            <div className="market-heading">
              <div>
                <h2>Keterampilan tersimpan</h2>
                <p>Keterampilan yang kamu pilih dari hasil analisis CV.</p>
              </div>
              {data.data.skills.length ? (
                <Button
                  variant="plain"
                  type="button"
                  disabled={clearing}
                  className="market-button market-light"
                  onClick={() => void clear()}
                >
                  Hapus keterampilan tersimpan
                </Button>
              ) : null}
            </div>
            {error ? <Alert>{error}</Alert> : null}
            {data.data.skills.length ? (
              <SkillChips skills={data.data.skills} />
            ) : (
              <p>
                Analisis CV, lalu pilih simpan keterampilan untuk mendapat rekomendasi di dasbor.
              </p>
            )}
          </section>
          {data.data.skills.length ? <RecommendedJobs items={data.data.recommendations} /> : null}
          <section className="network-section market-content">
            <div className="market-heading">
              <div>
                <h2>Lamaran saya</h2>
                <p>Riwayat lamaran yang dikirim di Dewaloker.</p>
              </div>
            </div>
            {data.data.items.length ? (
              <ul className="network-rows">
                {data.data.items.map((item) => (
                  <li key={item.id}>
                    <div>
                      <strong>{item.job_title}</strong>
                      <p>
                        {item.company} · {dateLabel(item.created_at)}
                      </p>
                      {item.matched_skills.length ? (
                        <SkillChips skills={item.matched_skills} />
                      ) : null}
                    </div>
                    <span className="market-tag">
                      <Check size={14} aria-hidden="true" />{" "}
                      {item.read_at ? "Dibaca HR" : "Terkirim"}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p>Belum ada lamaran. Buka lowongan dan pilih kirim melalui Dewaloker.</p>
            )}
            <Pager page={page} more={data.data.has_more} onChange={setPage} />
          </section>
        </>
      )}
    </>
  );
}

export function Pager({
  page,
  more,
  onChange,
}: {
  page: number;
  more: boolean;
  onChange: (page: number) => void;
}) {
  if (page === 1 && !more) return null;
  return (
    <div className="market-pagination">
      <Button
        variant="plain"
        type="button"
        className="market-button market-light"
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
      >
        Sebelumnya
      </Button>
      <span>Halaman {page}</span>
      <Button
        variant="plain"
        type="button"
        className="market-button market-light"
        disabled={!more}
        onClick={() => onChange(page + 1)}
      >
        Berikutnya
      </Button>
    </div>
  );
}

export function JobApplication({ job }: { job: Job }) {
  const account = useMarketAccount();
  const cache = useQueryClient();
  const [share, setShare] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const seeker = account.data?.role === "seeker";
  const key = ["market-private", "application", job.id];
  const check = useQuery({
    queryKey: key,
    queryFn: ({ signal }) => myApplication(job.id, signal),
    enabled: seeker,
  });

  async function apply() {
    setBusy(true);
    setError("");
    try {
      cache.setQueryData(key, await applyForJob(job.id, share));
      void cache.invalidateQueries({ queryKey: ["market-private", "candidate"] });
      setSent(true);
    } catch (failure) {
      setError(message(failure));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="market-content network-section">
      <h2>Lamaran lewat Dewaloker</h2>
      {account.isPending ? (
        <Loading>Memeriksa akun…</Loading>
      ) : account.isError ? (
        <Alert>{message(account.error)}</Alert>
      ) : !account.data ? (
        <>
          <p>Masuk dengan akun pencari kerja untuk mengirim lamaran dan melacaknya dari dasbor.</p>
          <Link
            className="market-text-link network-link"
            href={"/akun?" + new URLSearchParams({ next: "/lowongan/" + job.id })}
          >
            Masuk <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </>
      ) : !seeker ? (
        <p>Gunakan akun pencari kerja untuk mengirim lamaran.</p>
      ) : check.isPending ? (
        <Loading>Memeriksa lamaran…</Loading>
      ) : sent || check.data ? (
        <p className="success-line network-link" role="status">
          <Check size={17} aria-hidden="true" /> Lamaran terkirim.{" "}
          <Link href="/pelamar" className="market-text-link">
            Buka dasbor pelamar
          </Link>
        </p>
      ) : (
        <>
          <p>Nama kamu akan terlihat oleh HR pemilik lowongan ini.</p>
          <div className="network-check">
            <Checkbox
              id="share-job-skills"
              checked={share}
              disabled={busy}
              onCheckedChange={(checked) => setShare(checked === true)}
            />
            <Label htmlFor="share-job-skills">
              Bagikan keterampilan tersimpan yang cocok dengan lowongan ini
            </Label>
          </div>
          <div className="market-actions">
            <Button
              variant="plain"
              className="market-button market-dark"
              type="button"
              disabled={busy}
              onClick={() => void apply()}
            >
              <Send size={17} aria-hidden="true" /> {busy ? "Mengirim…" : "Kirim lamaran"}
            </Button>
            <Link className="market-text-link" href="/analisis-cv">
              Analisis CV
            </Link>
          </div>
          {check.isError ? <Alert>{message(check.error)}</Alert> : null}
          {error ? <Alert>{error}</Alert> : null}
        </>
      )}
    </section>
  );
}
