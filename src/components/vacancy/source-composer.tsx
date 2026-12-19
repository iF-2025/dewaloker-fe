"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ArrowRight, FileImage, FileText, ScanText, UploadCloud } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { createDraft, type Draft } from "@/lib/vacancy-api";
import { Alert, Loading, message } from "./shared";

const SAMPLE = [
  "Posisi: Staf Operasional",
  "Perusahaan: PT Contoh Samudra",
  "Lokasi: Surabaya",
  "Persyaratan: Lulusan SMA/SMK dan bersedia bekerja dengan sistem sif",
  "Tenggat: 20 Desember 2026",
  "Cara melamar: Kirim CV ke karier@contohsamudra.example",
].join("\n");

const pendingRequest = "dewaloker-pending-source";

async function retainRequestKey(input: string | File, generatedKey: string) {
  try {
    const bytes =
      typeof input === "string" ? new TextEncoder().encode(input) : await input.arrayBuffer();
    const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
    const digest = Array.from(hash, (byte) => byte.toString(16).padStart(2, "0")).join("");
    const prefix = digest + ":" + (typeof input === "string" ? "text" : input.type) + ":";
    const stored = sessionStorage.getItem(pendingRequest);
    const token = stored?.startsWith(prefix) ? stored : prefix + generatedKey;
    sessionStorage.setItem(pendingRequest, token);
    return { key: token.slice(prefix.length), token };
  } catch {
    return { key: generatedKey };
  }
}

export function SourceComposer({ onCreated }: { onCreated: (draft: Draft) => void }) {
  const [mode, setMode] = useState<"text" | "poster">("text");
  const [text, setText] = useState("");
  const [file, setFile] = useState<File>();
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const retry = useRef<{ input: string | File; key: string }>(null);
  const length = Array.from(text).length;

  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );

  function chooseFile(next?: File) {
    setFile(undefined);
    setPreview("");
    setError("");
    if (!next) return;
    if (!["image/jpeg", "image/png"].includes(next.type)) {
      setError(
        "Format berkas tidak didukung. Ubah poster menjadi JPG atau PNG, lalu pilih kembali.",
      );
      return;
    }
    if (next.size === 0) {
      setError("Berkas poster kosong. Pilih poster JPG atau PNG yang dapat dibuka.");
      return;
    }
    if (next.size > 5 * 1024 * 1024) {
      setError("Ukuran poster melebihi 5 MB. Kecilkan atau kompres gambar, lalu pilih kembali.");
      return;
    }
    setFile(next);
    setPreview(URL.createObjectURL(next));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    const input = mode === "text" ? text.trim() : file;
    if (!input) {
      setError(
        mode === "text"
          ? "Teks lowongan masih kosong. Tempel teks lowongan hingga 10.000 karakter."
          : "Poster belum dipilih. Pilih satu poster JPG atau PNG hingga 5 MB.",
      );
      return;
    }
    if (mode === "text" && length > 10_000) {
      setError(
        "Teks melebihi 10.000 karakter (" +
          length.toLocaleString("id-ID") +
          "). Potong teks atau hapus bagian yang tidak perlu.",
      );
      return;
    }
    setBusy(true);
    try {
      const { key, token } = await retainRequestKey(
        input,
        retry.current?.input === input ? retry.current.key : crypto.randomUUID(),
      );
      retry.current = { input, key };
      const draft = await createDraft(input, key);
      if (token && sessionStorage.getItem(pendingRequest) === token) {
        sessionStorage.removeItem(pendingRequest);
      }
      onCreated(draft);
    } catch (failure) {
      setError(message(failure));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Buat draf baru</h1>
          <p>Mulai dengan satu materi untuk satu lowongan.</p>
        </div>
      </div>
      <div className="content-grid">
        <form className="compose-form" onSubmit={submit}>
          <div className="section-heading">
            <span className="tile-icon">
              <ScanText size={21} aria-hidden="true" />
            </span>
            <div>
              <h2>Materi lowongan</h2>
              <p>Pilih jenis materi yang ingin diolah.</p>
            </div>
          </div>
          <div className="switch-row" aria-label="Jenis materi">
            <Button
              variant="plain"
              type="button"
              aria-pressed={mode === "text"}
              className="switch-btn"
              disabled={busy}
              onClick={() => {
                setMode("text");
                setError("");
              }}
            >
              <FileText size={17} aria-hidden="true" /> Teks
            </Button>
            <Button
              variant="plain"
              type="button"
              aria-pressed={mode === "poster"}
              className="switch-btn"
              disabled={busy}
              onClick={() => {
                setMode("poster");
                setError("");
              }}
            >
              <FileImage size={17} aria-hidden="true" /> Poster
            </Button>
          </div>
          {mode === "text" ? (
            <>
              <div className="inline-between">
                <label htmlFor="source-text">Teks lowongan</label>
                <Button
                  variant="plain"
                  type="button"
                  className="text-button"
                  disabled={busy}
                  onClick={() => setText(SAMPLE)}
                >
                  Isi contoh
                </Button>
              </div>
              <Textarea
                className="control source-input"
                id="source-text"
                placeholder="Tempel teks lowongan di sini…"
                value={text}
                onChange={(event) => setText(event.target.value)}
                disabled={busy}
                aria-describedby="source-count"
              />
              <p id="source-count" className={length > 10_000 ? "field-error count" : "count"}>
                {length.toLocaleString("id-ID")} / 10.000 karakter
              </p>
            </>
          ) : (
            <>
              <label
                className="upload-area"
                htmlFor="source-file"
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault();
                  if (!busy) chooseFile(event.dataTransfer.files[0]);
                }}
              >
                <UploadCloud size={25} aria-hidden="true" />
                <strong>{file?.name ?? "Pilih atau jatuhkan poster di sini"}</strong>
                <span>JPG atau PNG, maksimal 5 MB</span>
              </label>
              <Input
                type="file"
                className="file-control"
                id="source-file"
                accept="image/jpeg,image/png"
                disabled={busy}
                onChange={(event) => chooseFile(event.target.files?.[0])}
              />
              {preview ? (
                <figure className="poster-preview">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img alt="Pratinjau poster yang dipilih" src={preview} />
                </figure>
              ) : null}
            </>
          )}
          {error ? <Alert>{error}</Alert> : null}
          <div className="form-actions">
            <Button variant="plain" className="button button-primary" type="submit" disabled={busy}>
              Ekstrak ke draf <ArrowRight size={17} aria-hidden="true" />
            </Button>
            {busy ? <Loading>Memproses materi…</Loading> : null}
          </div>
        </form>
        <aside className="draft-guide">
          <h2>Setelah ekstraksi</h2>
          <ol className="guide-steps">
            <li>
              <strong>Cocokkan dengan sumber</strong>
              <span>Buka kutipan di bawah tiap kolom untuk memeriksa hasilnya.</span>
            </li>
            <li>
              <strong>Lengkapi draf</strong>
              <span>Isi kolom kosong dan periksa peringatan duplikasi.</span>
            </li>
            <li>
              <strong>Simpan atau setujui</strong>
              <span>Draf dan hasil persetujuan bisa dibuka kembali kapan saja.</span>
            </li>
          </ol>
        </aside>
      </div>
    </>
  );
}
