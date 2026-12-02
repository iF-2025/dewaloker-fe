"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useQueryClient } from "@tanstack/react-query";
import { Check, Circle, FileCheck2, FileUp, ListChecks, Sparkles } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Alert, Loading, message } from "@/components/vacancy/shared";
import { fileKind, runCV, saveSkills, useMarketAccount, type CVReview } from "@/lib/market-api";
import { AccountGate } from "./account";
import { RecommendedJobs } from "./candidate";

export function CVService() {
  const account = useMarketAccount();
  const [file, setFile] = useState<File>();
  const [result, setResult] = useState<CVReview>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function analyze(event: FormEvent) {
    event.preventDefault();
    setError("");
    setResult(undefined);
    if (
      !file ||
      ![
        "application/pdf",
        "text/plain",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ].includes(fileKind(file)) ||
      file.size > 5 * 1024 * 1024
    ) {
      setError("Pilih CV PDF, DOCX, atau TXT dengan ukuran maksimal 5 MB.");
      return;
    }
    setBusy(true);
    try {
      setResult(await runCV(file));
    } catch (failure) {
      setError(message(failure));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="market-shell market-section service-page">
      <div className="market-heading">
        <div>
          <h1>Analisis CV</h1>
          <p>Periksa isi CV dan temukan bagian yang bisa diperkuat sebelum melamar.</p>
        </div>
      </div>
      {account.isPending ? (
        <Loading>Memeriksa akun…</Loading>
      ) : account.isError ? (
        <Alert>{message(account.error)}</Alert>
      ) : !account.data ? (
        <AccountGate purpose="menganalisis CV" next="/analisis-cv" />
      ) : (
        <>
          <form className="market-form cv-form" onSubmit={analyze}>
            <span className="market-icon">
              <FileUp size={24} aria-hidden="true" />
            </span>
            <h2>Unggah CV</h2>
            <p>
              PDF teks, DOCX, atau TXT hingga 5 MB. Berkas diproses sementara untuk membuat saran.
            </p>
            <label className="market-upload">
              Pilih berkas CV
              <Input
                className="market-control"
                type="file"
                accept=".pdf,.docx,.txt"
                disabled={busy}
                onChange={(event) => {
                  setFile(event.target.files?.[0]);
                  setError("");
                  setResult(undefined);
                }}
              />
            </label>
            {error ? <Alert>{error}</Alert> : null}
            <div className="market-actions">
              <Button
                variant="plain"
                className="market-button market-dark"
                type="submit"
                disabled={!file || busy}
              >
                <Sparkles size={17} aria-hidden="true" /> Analisis CV
              </Button>
              {busy ? <Loading>Membaca dan menganalisis CV…</Loading> : null}
            </div>
          </form>
          {result ? (
            <>
              <CVMatches result={result} canSave={account.data.role === "seeker"} />
              <CVResult result={result} />
            </>
          ) : null}
        </>
      )}
    </section>
  );
}

function CVMatches({ result, canSave }: { result: CVReview; canSave: boolean }) {
  const cache = useQueryClient();
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  async function retain() {
    setSaving(true);
    setError("");
    try {
      await saveSkills(result.skills);
      void cache.invalidateQueries({ queryKey: ["market-private", "candidate"] });
      setSaved(true);
    } catch (failure) {
      setError(message(failure));
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <RecommendedJobs
        items={result.recommendations ?? []}
        available={result.recommendations_available !== false}
      />
      {canSave && result.skills.length ? (
        <div className="market-content network-section">
          <h2>Simpan keterampilan untuk nanti</h2>
          <p>
            Dasbor memakai keterampilan yang kamu simpan untuk memperbarui rekomendasi. Saat
            melamar, kamu bisa memilih apakah keterampilan yang cocok ikut dibagikan.
          </p>
          {error ? <Alert>{error}</Alert> : null}
          <div className="market-actions network-link">
            <Button
              variant="plain"
              type="button"
              className="market-button market-dark"
              disabled={saving || saved}
              onClick={() => void retain()}
            >
              {saving
                ? "Menyimpan…"
                : saved
                  ? "Keterampilan tersimpan"
                  : "Simpan keterampilan ke dasbor"}
            </Button>
            {saved ? (
              <Link href="/pelamar" className="market-text-link">
                Buka dasbor pelamar
              </Link>
            ) : null}
          </div>
        </div>
      ) : null}
    </>
  );
}

function CVResult({ result }: { result: CVReview }) {
  return (
    <section className="cv-results" aria-label="Hasil analisis CV">
      <div className="market-heading">
        <div>
          <h2>Hasil analisis</h2>
          <p role="status">Analisis selesai. Pilih saran yang paling relevan untuk tujuanmu.</p>
        </div>
      </div>
      <div className="cv-grid">
        <article className="market-content">
          <h3>
            <FileCheck2 size={19} aria-hidden="true" /> Struktur CV
          </h3>
          <ul className="cv-checks">
            {result.sections.map((section) => (
              <li key={section.name}>
                {section.found ? (
                  <Check size={17} aria-hidden="true" />
                ) : (
                  <Circle size={15} aria-hidden="true" />
                )}
                <span>{section.name}</span>
                <small>{section.found ? "Terdeteksi" : "Bisa ditambahkan"}</small>
              </li>
            ))}
          </ul>
        </article>
        <article className="market-content">
          <h3>
            <Sparkles size={19} aria-hidden="true" /> Keterampilan terbaca
          </h3>
          {result.skills.length ? (
            <div className="market-chips">
              {result.skills.map((skill) => (
                <span key={skill}>{skill}</span>
              ))}
            </div>
          ) : (
            <p>Cantumkan alat atau kemampuan yang pernah kamu gunakan secara spesifik.</p>
          )}
        </article>
        <article className="market-content">
          <h3>
            <FileCheck2 size={19} aria-hidden="true" /> Bidang yang relevan
          </h3>
          {result.directions.length ? (
            <ul className="cv-tips">
              {result.directions.map((direction) => (
                <li key={direction.name}>
                  <strong>{direction.name}</strong>
                  <span>{direction.skills.join(", ")}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p>
              Tambahkan lebih banyak keterampilan dan proyek agar bidang yang relevan dapat
              ditampilkan.
            </p>
          )}
        </article>
        <article className="market-content">
          <h3>
            <ListChecks size={19} aria-hidden="true" /> Saran perbaikan
          </h3>
          <ul className="cv-tips">
            {result.suggestions.map((tip) => (
              <li key={tip.title}>
                <strong>{tip.title}</strong>
                <span>{tip.detail}</span>
              </li>
            ))}
          </ul>
        </article>
      </div>
    </section>
  );
}
