"use client";

import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { NativeSelect } from "@/components/ui/native-select";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  ArrowUpRight,
  BriefcaseBusiness,
  Check,
  FileImage,
  MapPin,
  Plus,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useMemo, useState, type FormEvent } from "react";
import { Alert, Loading, message } from "@/components/vacancy/shared";
import {
  fileKind,
  kinds,
  readOwnJobs,
  readPoster,
  useMarketAccount,
  writeJob,
  type Job,
  type JobFields,
  type JobKind,
} from "@/lib/market-api";
import { AccountGate } from "./account";
import { HRApplicants, useRecruiterApplications } from "./hr-applicants";
import type { Pin } from "./job-map";
import { MapView } from "./listings";

const initial: JobFields = {
  title: "",
  company: "",
  kind: "full-time",
  location: "",
  requirements: "",
  application: "",
  deadline: "",
  latitude: null,
  longitude: null,
};

export function HRWorkspace() {
  const account = useMarketAccount();
  return (
    <section
      className={`market-shell market-section${account.data ? "" : " market-guest-page"}`}
      aria-labelledby={account.data ? "hr-page-title" : undefined}
    >
      {account.isPending ? (
        <Loading>Memeriksa akun…</Loading>
      ) : account.isError ? (
        <Alert>{message(account.error)}</Alert>
      ) : !account.data ? (
        <AccountGate purpose="membuka ruang HR" next="/hr" hr standalone />
      ) : (
        <>
          <div className="market-heading">
            <div>
              <h1 id="hr-page-title">Ruang HR</h1>
              <p>Buat lowongan, tentukan pin lokasi kerja, dan kelola apa yang tampil di publik.</p>
            </div>
          </div>
          {account.data.role === "hr" ? (
            <HRBoard />
          ) : (
            <div className="market-content access-prompt">
              <span className="market-icon">
                <BriefcaseBusiness size={22} aria-hidden="true" />
              </span>
              <h2>Ruang pengelolaan lowongan</h2>
              <p>
                Akun saat ini adalah akun pencari kerja. Masuk dengan akun HR untuk memasang
                lowongan.
              </p>
              <Link className="market-button market-light" href="/akun">
                Lihat akun saya
              </Link>
            </div>
          )}
        </>
      )}
    </section>
  );
}

function HRBoard() {
  const alerts = useRecruiterApplications(1, false);
  const unread = alerts.data?.unread_matches ?? 0;

  return (
    <Tabs
      defaultValue="jobs"
      onValueChange={(value) => {
        if (value === "applications") void alerts.refetch();
      }}
    >
      <TabsList className="network-board-tabs" aria-label="Bagian dasbor HR">
        <TabsTrigger value="jobs">Lowongan</TabsTrigger>
        <TabsTrigger value="applications">
          Pelamar
          {unread ? (
            <span className="network-count" aria-label={unread + " lamaran cocok belum dibaca"}>
              {unread}
            </span>
          ) : null}
        </TabsTrigger>
      </TabsList>
      <TabsContent value="jobs">
        <HRListings />
      </TabsContent>
      <TabsContent value="applications">
        <HRApplicants />
      </TabsContent>
    </Tabs>
  );
}

function HRListings() {
  const cache = useQueryClient();
  const [page, setPage] = useState(1);
  const [selection, setSelection] = useState<Job | "new">();
  const [notice, setNotice] = useState("");
  const own = useQuery({
    queryKey: ["market-hr", page],
    queryFn: ({ signal }) => readOwnJobs(page, signal),
  });

  function saved(job: Job) {
    void cache.invalidateQueries({ queryKey: ["market-hr"] });
    void cache.invalidateQueries({ queryKey: ["market-jobs"] });
    void cache.invalidateQueries({ queryKey: ["market-job", job.id] });
    setNotice(
      job.status === "published"
        ? "Lowongan terbit dan tampil di katalog serta peta."
        : "Lowongan tersimpan sebagai draf.",
    );
    setPage(1);
    setSelection(undefined);
  }

  if (selection) {
    return (
      <JobForm
        key={selection === "new" ? "new" : selection.id}
        job={selection === "new" ? undefined : selection}
        onSave={saved}
        onBack={() => setSelection(undefined)}
      />
    );
  }
  return (
    <section className="market-content hr-list">
      <div className="market-heading">
        <div>
          <h2>Lowongan saya</h2>
          <p>Lihat draf dan lowongan yang sudah diterbitkan.</p>
        </div>
        <Button
          variant="plain"
          className="market-button market-dark"
          type="button"
          onClick={() => {
            setNotice("");
            setSelection("new");
          }}
        >
          <Plus size={17} aria-hidden="true" /> Buat lowongan
        </Button>
      </div>
      {notice ? (
        <p className="success-line" role="status">
          <Check size={18} aria-hidden="true" /> {notice}
        </p>
      ) : null}
      {own.isPending ? (
        <Loading>Memuat lowongan…</Loading>
      ) : own.isError ? (
        <Alert>
          {message(own.error)}{" "}
          <Button
            variant="plain"
            className="market-text-link"
            type="button"
            onClick={() => void own.refetch()}
          >
            Coba lagi
          </Button>
        </Alert>
      ) : own.data.items.length ? (
        <ul className="hr-jobs">
          {own.data.items.map((job) => (
            <li key={job.id}>
              <span className="market-icon">
                <BriefcaseBusiness size={19} aria-hidden="true" />
              </span>
              <div>
                <strong>{job.title}</strong>
                <small>
                  {job.company}
                  {job.location ? " · " + job.location : ""}
                </small>
              </div>
              <span
                className={"market-tag " + (job.status === "published" ? "" : "market-tag-draft")}
              >
                {job.status === "published" ? "Terbit" : "Draf"}
              </span>
              <div className="market-actions">
                {job.status === "published" ? (
                  <Link className="market-button market-plain" href={"/lowongan/" + job.id}>
                    Lihat <ArrowUpRight size={15} aria-hidden="true" />
                  </Link>
                ) : null}
                <Button
                  variant="plain"
                  type="button"
                  className="market-button market-light"
                  onClick={() => {
                    setNotice("");
                    setSelection(job);
                  }}
                >
                  Ubah
                </Button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="market-empty">
          <span className="market-icon">
            <BriefcaseBusiness size={22} aria-hidden="true" />
          </span>
          <div>
            <h3>Belum ada lowongan</h3>
            <p>Buat lowongan pertama dari poster atau isi formulir.</p>
          </div>
        </div>
      )}
      {page > 1 || own.data?.has_more ? (
        <div className="market-pagination">
          <Button
            variant="plain"
            type="button"
            className="market-button market-light"
            disabled={page === 1}
            onClick={() => setPage((value) => value - 1)}
          >
            Sebelumnya
          </Button>
          <span>Halaman {page}</span>
          <Button
            variant="plain"
            type="button"
            className="market-button market-light"
            disabled={!own.data?.has_more}
            onClick={() => setPage((value) => value + 1)}
          >
            Berikutnya
          </Button>
        </div>
      ) : null}
    </section>
  );
}

const applicationDestination = /https?:\/\/[^\s<>()]+|[\w.+-]+@[\w.-]+\.[a-z]{2,}/i;

function JobForm({
  job,
  onSave,
  onBack,
}: {
  job?: Job;
  onSave: (job: Job) => void;
  onBack: () => void;
}) {
  const [requestId] = useState(() => job?.id ?? crypto.randomUUID());
  const [values, setValues] = useState(() => {
    if (!job) return initial;
    const {
      title,
      company,
      kind,
      location,
      requirements,
      application,
      deadline,
      latitude,
      longitude,
    } = job;
    return {
      title,
      company,
      kind,
      location,
      requirements,
      application,
      deadline,
      latitude,
      longitude,
    };
  });
  const [lat, setLat] = useState(job?.latitude?.toString() ?? "");
  const [lng, setLng] = useState(job?.longitude?.toString() ?? "");
  const [busy, setBusy] = useState<"poster" | "save">();
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [showMap, setShowMap] = useState(false);
  const latNumber = lat.trim() ? Number(lat) : null;
  const lngNumber = lng.trim() ? Number(lng) : null;
  const points = useMemo<Pin[]>(
    () =>
      latNumber !== null &&
      lngNumber !== null &&
      Number.isFinite(latNumber) &&
      Number.isFinite(lngNumber) &&
      Math.abs(latNumber) <= 85 &&
      Math.abs(lngNumber) <= 180
        ? [
            {
              id: "selected",
              lat: latNumber,
              lng: lngNumber,
              title: "Titik lokasi kerja",
            },
          ]
        : [],
    [latNumber, lngNumber],
  );
  const pick = useCallback((latitude: number, longitude: number) => {
    setLat(String(latitude));
    setLng(String(longitude));
  }, []);

  function edit<K extends keyof JobFields>(key: K, value: JobFields[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function applyPoster(file?: File) {
    setError("");
    setNotice("");
    if (!file) return;
    if (!["image/jpeg", "image/png"].includes(fileKind(file)) || file.size > 5 * 1024 * 1024) {
      setError("Pilih poster JPG atau PNG hingga 5 MB.");
      return;
    }
    setBusy("poster");
    try {
      const { fields } = await readPoster(file);
      if (!Object.values(fields).some(Boolean)) {
        setNotice("Poster sudah dibaca. Isi rincian yang masih kosong secara manual.");
        return;
      }
      setValues((current) => ({
        ...current,
        title: current.title || fields.position || "",
        company: current.company || fields.company || "",
        location: current.location || fields.location || "",
        requirements: current.requirements || fields.requirements || "",
        application:
          current.application ||
          fields.application?.match(applicationDestination)?.[0].replace(/[.,;]+$/, "") ||
          "",
        deadline: current.deadline || fields.deadline || "",
      }));
      setNotice("Isian dari poster sudah ditambahkan. Periksa rincian dan tentukan pin lokasi.");
    } catch (failure) {
      setError(message(failure));
    } finally {
      setBusy(undefined);
    }
  }

  async function save(status: Job["status"]) {
    if (busy) return;
    setError("");
    setNotice("");
    if (
      (latNumber !== null && !Number.isFinite(latNumber)) ||
      (lngNumber !== null && !Number.isFinite(lngNumber))
    ) {
      setError("Isi lintang dan bujur dengan angka.");
      return;
    }
    setBusy("save");
    try {
      onSave(
        await writeJob(
          {
            ...values,
            latitude: latNumber,
            longitude: lngNumber,
            id: requestId,
            status,
            revision: job?.revision ?? 0,
          },
          Boolean(job),
        ),
      );
    } catch (failure) {
      setError(message(failure));
    } finally {
      setBusy(undefined);
    }
  }

  function publish(event: FormEvent) {
    event.preventDefault();
    void save("published");
  }

  return (
    <>
      <Button
        variant="plain"
        className="market-text-link"
        type="button"
        disabled={Boolean(busy)}
        onClick={onBack}
      >
        <ArrowLeft size={17} aria-hidden="true" /> Lowongan saya
      </Button>
      <form className="market-form hr-editor" onSubmit={publish}>
        <div>
          <h2>{job ? "Ubah lowongan" : "Buat lowongan baru"}</h2>
          <p>Isi rincian atau mulai dari satu poster.</p>
        </div>
        <div className="poster-upload">
          <span className="market-icon">
            <FileImage size={19} aria-hidden="true" />
          </span>
          <label>
            Unggah poster (opsional)
            <Input
              type="file"
              className="market-control"
              accept=".jpg,.jpeg,.png"
              disabled={Boolean(busy)}
              onChange={(event) => {
                void applyPoster(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
          </label>
        </div>
        {busy === "poster" ? <Loading>Membaca poster…</Loading> : null}
        {notice ? (
          <p className="success-line" role="status">
            <Check size={17} aria-hidden="true" /> {notice}
          </p>
        ) : null}
        <fieldset className="jobs-fields" disabled={Boolean(busy)}>
          <legend className="sr-only">Rincian lowongan</legend>
          <label>
            Posisi
            <Input
              className="market-control"
              maxLength={160}
              value={values.title}
              onChange={(event) => edit("title", event.target.value)}
              required
            />
          </label>
          <label>
            Perusahaan
            <Input
              className="market-control"
              maxLength={160}
              value={values.company}
              onChange={(event) => edit("company", event.target.value)}
              required
            />
          </label>
          <label>
            Jenis pekerjaan
            <NativeSelect
              className="market-control"
              value={values.kind}
              onChange={(event) => edit("kind", event.target.value as JobKind)}
            >
              {Object.entries(kinds).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </NativeSelect>
          </label>
          <label>
            Tenggat (opsional)
            <Input
              className="market-control"
              type="date"
              value={values.deadline}
              onChange={(event) => edit("deadline", event.target.value)}
            />
          </label>
          <label className="form-wide">
            Lokasi kerja
            <Input
              className="market-control"
              maxLength={180}
              value={values.location}
              onChange={(event) => edit("location", event.target.value)}
              placeholder="Contoh, Surabaya, Jawa Timur"
            />
          </label>
          <div className="form-wide map-pick-box">
            <div className="market-heading">
              <div>
                <h3>Pin lokasi</h3>
                <p>Pilih titik di peta atau isi koordinat tempat kerja.</p>
              </div>
              <Button
                variant="plain"
                className="market-button market-light"
                type="button"
                onClick={() => setShowMap((value) => !value)}
              >
                <MapPin size={16} aria-hidden="true" />{" "}
                {showMap ? "Sembunyikan peta" : "Pilih di peta"}
              </Button>
            </div>
            {showMap ? <MapView pins={points} onPick={pick} /> : null}
            <div className="jobs-fields">
              <label>
                Lintang
                <Input
                  className="market-control"
                  type="number"
                  step="any"
                  min={-85}
                  max={85}
                  value={lat}
                  onChange={(event) => setLat(event.target.value)}
                  placeholder="-7.257500"
                />
              </label>
              <label>
                Bujur
                <Input
                  className="market-control"
                  type="number"
                  step="any"
                  min={-180}
                  max={180}
                  value={lng}
                  onChange={(event) => setLng(event.target.value)}
                  placeholder="112.752100"
                />
              </label>
            </div>
          </div>
          <label className="form-wide">
            Rincian dan persyaratan
            <Textarea
              className="market-control"
              rows={5}
              maxLength={6000}
              value={values.requirements}
              onChange={(event) => edit("requirements", event.target.value)}
            />
          </label>
          <label className="form-wide">
            Tautan atau email lamaran
            <Input
              className="market-control"
              maxLength={1500}
              value={values.application}
              onChange={(event) => edit("application", event.target.value)}
              placeholder="https://… atau rekrutmen@perusahaan.id"
            />
          </label>
        </fieldset>
        {error ? <Alert>{error}</Alert> : null}
        <div className="market-actions">
          <Button
            variant="plain"
            className="market-button market-dark"
            type="submit"
            disabled={Boolean(busy)}
          >
            {job?.status === "published" ? "Simpan perubahan" : "Terbitkan lowongan"}{" "}
            <ArrowUpRight size={17} aria-hidden="true" />
          </Button>
          <Button
            variant="plain"
            className="market-button market-light"
            type="button"
            disabled={Boolean(busy)}
            onClick={() => void save("draft")}
          >
            {job?.status === "published" ? "Tarik dari publik" : "Simpan draf"}
          </Button>
          {busy === "save" ? <Loading>Menyimpan lowongan…</Loading> : null}
        </div>
      </form>
    </>
  );
}
