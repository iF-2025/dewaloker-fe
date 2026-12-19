"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  ArrowLeft,
  Check,
  CircleAlert,
  FileImage,
  FileText,
  Quote,
  Save,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import {
  RequestError,
  dateLabel,
  fieldNames,
  posterURL,
  requestSuggestions,
  saveDraft,
  type Draft,
  type FieldName,
  type Issue,
  type Suggestion,
} from "@/lib/vacancy-api";
import { Alert, Loading, Status, message } from "./shared";
import { useUnsavedGuard } from "./use-unsaved-guard";

const labels: Record<FieldName, string> = {
  position: "Posisi",
  company: "Perusahaan",
  location: "Lokasi",
  requirements: "Persyaratan",
  deadline: "Tenggat lamaran",
  application: "Cara melamar",
};

const limits: Record<FieldName, number> = {
  position: 180,
  company: 180,
  location: 350,
  requirements: 6000,
  deadline: 40,
  application: 1500,
};

const suggestable = ["requirements", "application"] as const;

export function DraftEditor({
  draft,
  onSaved,
  onReload,
  suggestions = false,
}: {
  draft: Draft;
  onSaved: (draft: Draft) => void;
  onReload: () => void;
  suggestions?: boolean;
}) {
  const [fields, setFields] = useState(draft.fields);
  const [issues, setIssues] = useState<Issue[]>(draft.issues);
  const [action, setAction] = useState<"save" | "approval">();
  const [error, setError] = useState("");
  const [conflict, setConflict] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [suggestion, setSuggestion] = useState<Suggestion>();
  const [asking, setAsking] = useState(false);
  const [suggestionError, setSuggestionError] = useState("");
  const readOnly = draft.status === "approved";
  const dirty = fieldNames.some((field) => fields[field] !== draft.fields[field]);
  const isPoster = draft.source_type.startsWith("image/");
  const SourceIcon = isPoster ? FileImage : FileText;
  useUnsavedGuard(dirty);

  async function update(approve: boolean) {
    setAction(approve ? "approval" : "save");
    setError("");
    setConflict(false);
    try {
      onSaved(await saveDraft(draft, fields, approve));
    } catch (failure) {
      setError(message(failure));
      setConfirming(false);
      if (failure instanceof RequestError) {
        setConflict(failure.status === 409);
        if (failure.issues.length) {
          setIssues(failure.issues);
          const control = document.getElementById("draft-" + failure.issues[0].field);
          requestAnimationFrame(() => control?.focus());
        }
      }
    } finally {
      setAction(undefined);
    }
  }

  async function askSuggestion() {
    setAsking(true);
    setSuggestion(undefined);
    setSuggestionError("");
    try {
      setSuggestion(await requestSuggestions(draft.id));
    } catch (failure) {
      setSuggestionError(message(failure));
    } finally {
      setAsking(false);
    }
  }

  function applySuggestion(field: (typeof suggestable)[number]) {
    if (!suggestion) return;
    setFields((current) => ({ ...current, [field]: suggestion[field] }));
    setIssues((current) => current.filter((issue) => issue.field !== field));
    setConfirming(false);
    setSuggestion((current) => (current ? { ...current, [field]: "" } : current));
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    void update(false);
  }

  return (
    <>
      <Link className="back-link" href="/admin">
        <ArrowLeft size={16} aria-hidden="true" /> Semua draf
      </Link>
      <div className="page-heading editor-heading">
        <div>
          <h1>{draft.fields.position || "Tinjau draf lowongan"}</h1>
          <p>
            {[draft.fields.company, draft.fields.location].filter(Boolean).join(" · ") ||
              "Periksa setiap kolom menggunakan materi sumber."}
          </p>
        </div>
        <Status status={draft.status} />
      </div>
      {readOnly && draft.approved_at ? (
        <p className="success-line" role="status">
          <Check size={17} aria-hidden="true" /> Draf disetujui pada {dateLabel(draft.approved_at)}.
        </p>
      ) : null}
      {!readOnly && !dirty && draft.revision > 1 ? (
        <p className="success-line" role="status">
          <Check size={17} aria-hidden="true" /> Perubahan tersimpan.
        </p>
      ) : null}
      {draft.warnings.map((warning) => (
        <Alert key={warning}>{warning}</Alert>
      ))}
      <div className="editor-grid">
        <form className="review-form" onSubmit={submit}>
          <div className="section-heading">
            <span className="tile-icon">
              <ShieldCheck size={21} aria-hidden="true" />
            </span>
            <div>
              <h2>Rincian lowongan</h2>
              <p>
                {readOnly
                  ? "Data yang tersimpan saat persetujuan."
                  : "Enam kolom wajib diperiksa sebelum persetujuan."}
              </p>
            </div>
          </div>
          <fieldset className="review-fields" disabled={Boolean(action)}>
            <legend className="sr-only">Kolom lowongan</legend>
            {fieldNames.map((field) => {
              const evidence = draft.evidence[field];
              const fieldIssue = issues.find((issue) => issue.field === field);
              const id = "draft-" + field;
              const multiline = field === "requirements" || field === "application";
              const props = {
                id,
                readOnly,
                className: "control",
                value: fields[field],
                maxLength: limits[field],
                "aria-invalid": Boolean(fieldIssue),
                "aria-describedby": fieldIssue ? id + "-error" : undefined,
                onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
                  setFields((current) => ({ ...current, [field]: event.target.value }));
                  setIssues((current) => current.filter((issue) => issue.field !== field));
                  setConfirming(false);
                  setSuggestion(undefined);
                },
              };
              return (
                <div className={multiline ? "field field-wide" : "field"} key={field}>
                  <label htmlFor={id}>{labels[field]}</label>
                  {multiline ? (
                    <Textarea {...props} rows={field === "requirements" ? 4 : 3} />
                  ) : (
                    <Input {...props} type={field === "deadline" ? "date" : "text"} />
                  )}
                  {fieldIssue ? (
                    <p id={id + "-error"} className="field-error">
                      {fieldIssue.message}
                    </p>
                  ) : null}
                  {evidence ? (
                    <details className="evidence">
                      <summary>
                        <Quote size={14} aria-hidden="true" /> Kutipan sumber{" "}
                        {fields[field] !== evidence.value ? "· isian dikoreksi" : ""}
                      </summary>
                      <blockquote>{evidence.source}</blockquote>
                    </details>
                  ) : (
                    <p className="evidence-empty">
                      {fields[field] ? "Diisi manual oleh admin." : "Belum ada kutipan sumber."}
                    </p>
                  )}
                </div>
              );
            })}
          </fieldset>
          {suggestions && !readOnly ? (
            <section className="suggestion-panel" aria-label="Saran AI">
              <div className="inline-between">
                <div>
                  <strong>
                    <Sparkles size={16} aria-hidden="true" /> Saran AI (opsional)
                  </strong>
                  <p className="microcopy">
                    Merapikan persyaratan dan cara melamar hanya dari teks sumber. Saran tidak
                    mengubah isian sebelum Anda menerapkannya.
                  </p>
                </div>
                <Button
                  variant="plain"
                  className="button button-secondary"
                  type="button"
                  disabled={Boolean(action) || asking || dirty || !draft.source_text}
                  onClick={() => void askSuggestion()}
                >
                  Rapikan dengan AI
                </Button>
              </div>
              {dirty ? (
                <p className="microcopy">Simpan perubahan dulu agar saran memakai isian terbaru.</p>
              ) : null}
              {asking ? <Loading>Meminta saran AI…</Loading> : null}
              {suggestionError ? <Alert>{suggestionError}</Alert> : null}
              {suggestion &&
              !suggestable.some(
                (field) => suggestion[field] && suggestion[field] !== fields[field],
              ) ? (
                <p className="microcopy" role="status">
                  Tidak ada saran baru. Isian Anda sudah rapi.
                </p>
              ) : null}
              {suggestion
                ? suggestable.map((field) =>
                    suggestion[field] && suggestion[field] !== fields[field] ? (
                      <div className="suggestion-card" key={field}>
                        <h3>{labels[field]}</h3>
                        <pre>{suggestion[field]}</pre>
                        <div className="form-actions">
                          <Button
                            variant="plain"
                            className="button button-primary"
                            type="button"
                            onClick={() => applySuggestion(field)}
                          >
                            Terapkan ke {labels[field].toLowerCase()}
                          </Button>
                          <Button
                            variant="plain"
                            className="button button-quiet"
                            type="button"
                            onClick={() =>
                              setSuggestion((current) =>
                                current ? { ...current, [field]: "" } : current,
                              )
                            }
                          >
                            Abaikan
                          </Button>
                        </div>
                      </div>
                    ) : null,
                  )
                : null}
            </section>
          ) : null}
          {error ? (
            <Alert>
              {error}
              {conflict ? (
                <Button variant="plain" className="text-button" type="button" onClick={onReload}>
                  Muat versi terbaru
                </Button>
              ) : null}
            </Alert>
          ) : null}
          {!readOnly ? (
            <div className="review-actions">
              {confirming ? (
                <div className="approval-panel">
                  <p>
                    {draft.duplicates.length
                      ? "Ada kemungkinan duplikasi. Pastikan draf ini memang perlu disetujui."
                      : "Draf akan disimpan sebagai disetujui."}
                  </p>
                  <div className="form-actions">
                    <Button
                      variant="plain"
                      className="button button-secondary"
                      type="button"
                      disabled={Boolean(action)}
                      onClick={() => setConfirming(false)}
                    >
                      Batal
                    </Button>
                    <Button
                      variant="plain"
                      className="button button-primary"
                      type="button"
                      disabled={Boolean(action)}
                      onClick={() => void update(true)}
                    >
                      Ya, setujui
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="form-actions">
                  <Button
                    variant="plain"
                    className="button button-secondary"
                    type="submit"
                    disabled={Boolean(action) || !dirty}
                  >
                    <Save size={16} aria-hidden="true" /> Simpan perubahan
                  </Button>
                  <Button
                    variant="plain"
                    className="button button-primary"
                    type="button"
                    disabled={Boolean(action) || dirty}
                    onClick={() => setConfirming(true)}
                  >
                    <Check size={18} aria-hidden="true" /> Setujui draf
                  </Button>
                </div>
              )}
              {dirty ? (
                <p className="microcopy">
                  Simpan perubahan untuk memperbarui pemeriksaan duplikasi.
                </p>
              ) : null}
              {action ? (
                <Loading>{action === "save" ? "Menyimpan…" : "Memeriksa dan menyetujui…"}</Loading>
              ) : null}
            </div>
          ) : null}
        </form>
        <aside className="source-column">
          <section className="source-section">
            <div className="section-heading">
              <span className="tile-icon">
                <SourceIcon size={20} aria-hidden="true" />
              </span>
              <div>
                <h2>Materi sumber</h2>
                <p>{draft.source_name}</p>
              </div>
            </div>
            {isPoster ? (
              <figure className="poster-preview">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img alt="Poster sumber draf" src={posterURL(draft.id)} />
              </figure>
            ) : null}
            {draft.source_text ? (
              <details className="source-copy" open={!isPoster}>
                <summary>{isPoster ? "Teks hasil OCR" : "Teks asli"}</summary>
                <pre>{draft.source_text}</pre>
              </details>
            ) : (
              <p className="microcopy">
                Teks hasil pembacaan tidak tersedia. Gunakan poster untuk mengisi draf.
              </p>
            )}
          </section>
          <section className="source-section">
            <h2 className="duplicate-heading">
              <CircleAlert size={17} aria-hidden="true" /> Kemungkinan duplikasi
            </h2>
            {draft.duplicates.length ? (
              <ul className="duplicates-list">
                {draft.duplicates.map((match) => (
                  <li key={match.id}>
                    <Link href={"/admin?draft=" + match.id}>
                      <strong>{match.position}</strong>
                      <span>
                        {match.company} · {match.location}
                      </span>
                    </Link>
                    <span className="match-score">{match.similarity}%</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="microcopy">
                {["position", "company", "location"].every(
                  (name) => draft.fields[name as FieldName],
                )
                  ? "Belum ada kemiripan pada draf yang tersimpan."
                  : "Isi posisi, perusahaan, dan lokasi untuk memeriksa kemiripan."}
              </p>
            )}
          </section>
        </aside>
      </div>
    </>
  );
}
