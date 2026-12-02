"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  ExternalLink,
  List,
  MapPin,
  Search,
} from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import { applyHref, kinds, readJob, readJobs } from "@/lib/market-api";
import { Alert, Loading, message } from "@/components/vacancy/shared";
import { JobRow } from "./job-row";
import { JobApplication } from "./candidate";
import type { Pin } from "./job-map";

export const MapView = dynamic(() => import("./job-map"), {
  ssr: false,
  loading: () => (
    <div className="map-loading">
      <Loading>Memuat peta…</Loading>
    </div>
  ),
});

export function Listings({ map = false }: { map?: boolean }) {
  const params = useSearchParams();
  const router = useRouter();
  const [selection, setSelection] = useState<{
    ids: string[];
    source: "map" | "list";
    query: string;
  }>();
  const route = map ? "/peta" : "/lowongan";
  const q = params.get("q") ?? "";
  const location = params.get("location") ?? "";
  const kind = params.get("kind") ?? "";
  const page = Math.max(1, Number(params.get("page")) || 1);
  const deepLink = map ? params.get("job") : null;
  const filters = useMemo(
    () =>
      new URLSearchParams({
        q,
        location,
        kind,
        page: String(page),
        ...(map ? { map: "1" } : {}),
      }),
    [q, location, kind, page, map],
  );
  const list = useQuery({
    queryKey: ["market-jobs", filters.toString()],
    queryFn: ({ signal }) => readJobs(filters, signal),
  });
  const focused = useQuery({
    queryKey: ["market-job", deepLink],
    queryFn: ({ signal }) => readJob(deepLink!, signal),
    enabled: Boolean(deepLink),
  });
  const jobs = useMemo(() => {
    const items = list.data?.items ?? [];
    if (focused.data && !items.some((item) => item.id === focused.data!.id)) {
      return [focused.data, ...items];
    }
    return items;
  }, [list.data, focused.data]);
  const pins = useMemo<Pin[]>(
    () =>
      jobs.flatMap((job) =>
        job.latitude === null || job.longitude === null
          ? []
          : [
              {
                id: job.id,
                lat: job.latitude,
                lng: job.longitude,
                title: job.title,
                caption: job.company + " · " + job.location,
                href: "/lowongan/" + job.id,
              },
            ],
      ),
    [jobs],
  );
  const mapQuery = params.toString();
  const active = selection?.query === mapQuery ? selection : undefined;
  const focus = useMemo(() => {
    const id = active ? (active.source === "list" ? active.ids[0] : undefined) : deepLink;
    return id ? { id } : undefined;
  }, [active, deepLink]);
  const activeIds = active?.ids ?? (deepLink ? [deepLink] : []);
  const activeJobs = jobs.filter((job) => activeIds.includes(job.id));

  const selectMarker = useCallback(
    (ids: string[]) => setSelection({ ids, source: "map", query: mapQuery }),
    [mapQuery],
  );

  function pageLink(number: number) {
    const next = new URLSearchParams({ q, location, kind, page: String(number) });
    return route + "?" + next;
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const next = new URLSearchParams();
    for (const field of ["q", "location", "kind"]) {
      const value = data.get(field)?.toString().trim();
      if (value) next.set(field, value);
    }
    setSelection(undefined);
    router.push(route + (next.size ? "?" + next : ""), { scroll: !map });
  }

  const locationFilters = (
    <>
      <label>
        Lokasi
        <Input
          className="market-control"
          name="location"
          defaultValue={location}
          maxLength={100}
          placeholder="Kota atau wilayah"
        />
      </label>
      <div className="market-filter-field">
        <label htmlFor="job-filter-kind">Jenis pekerjaan</label>
        <NativeSelect
          id="job-filter-kind"
          className="market-control"
          name="kind"
          defaultValue={kind}
        >
          <option value="">Semua jenis</option>
          {Object.entries(kinds).map(([value, title]) => (
            <option key={value} value={value}>
              {title}
            </option>
          ))}
        </NativeSelect>
      </div>
    </>
  );

  const filterForm = (
    <form
      className={map ? "market-filter map-filter" : "market-filter"}
      key={q + "|" + location + "|" + kind}
      onSubmit={submit}
      role="search"
      aria-label="Cari lowongan"
    >
      <label>
        <span className={map ? "sr-only" : undefined}>Posisi atau perusahaan</span>
        <Input
          className="market-control"
          name="q"
          defaultValue={q}
          maxLength={100}
          placeholder={map ? "Cari posisi atau perusahaan" : "Misalnya, staf operasional"}
        />
      </label>
      {!map ? locationFilters : null}
      <Button variant="plain" type="submit" className="market-button market-dark">
        <Search size={17} aria-hidden="true" /> Cari
      </Button>
      {map ? (
        <details className="map-filters" open={Boolean(location || kind)}>
          <summary>{location || kind ? "Filter aktif" : "Filter lokasi dan jenis"}</summary>
          <div>{locationFilters}</div>
        </details>
      ) : null}
    </form>
  );

  const listError = list.isError ? (
    <Alert>
      {message(list.error)}{" "}
      <Button
        variant="plain"
        className="market-text-link"
        type="button"
        onClick={() => void list.refetch()}
      >
        Coba lagi
      </Button>
    </Alert>
  ) : null;

  const pagination =
    page > 1 || list.data?.has_more ? (
      <div className="market-pagination">
        {page > 1 ? (
          <Link className="market-button market-light" href={pageLink(page - 1)}>
            <ArrowLeft size={16} aria-hidden="true" /> Sebelumnya
          </Link>
        ) : (
          <span />
        )}
        <span>Halaman {page}</span>
        {list.data?.has_more ? (
          <Link className="market-button market-light" href={pageLink(page + 1)}>
            Berikutnya <ArrowRight size={16} aria-hidden="true" />
          </Link>
        ) : (
          <span />
        )}
      </div>
    ) : null;

  const alternateView = (
    <Link
      className="market-button market-light"
      href={(map ? "/lowongan" : "/peta") + "?" + new URLSearchParams({ q, location, kind })}
    >
      {map ? <List size={17} aria-hidden="true" /> : <MapPin size={17} aria-hidden="true" />}
      {map ? "Lihat daftar" : "Lihat peta"}
    </Link>
  );

  if (map) {
    return (
      <section className="map-page" aria-labelledby="map-title">
        <div className="map-stage">
          <MapView pins={pins} focus={focus} onMarkerSelect={selectMarker} />
        </div>
        <div className="market-shell map-panel">
          <div className="map-heading">
            <h1 id="map-title">Peta lowongan</h1>
            {alternateView}
          </div>
          {filterForm}
          <section className="map-results" aria-labelledby="map-results-title">
            <h2 id="map-results-title">Lokasi lowongan</h2>
            <div aria-live="polite">
              {activeJobs.length ? (
                <ul className="map-selection" aria-label="Lowongan di pin terpilih">
                  {activeJobs.map((job) => (
                    <li key={job.id}>
                      <Link className="map-selected-link" href={"/lowongan/" + job.id}>
                        {job.title} <ArrowRight size={16} aria-hidden="true" />
                      </Link>
                      <p>
                        {job.company} · {job.location} · {kinds[job.kind]}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
            {list.isPending ? <Loading>Memuat lowongan…</Loading> : null}
            {listError}
            {pins.length ? (
              <ul className="map-pin-list">
                {pins.map((pin) => (
                  <li key={pin.id}>
                    <Button
                      variant="plain"
                      type="button"
                      aria-pressed={activeIds.includes(pin.id)}
                      onClick={() =>
                        setSelection({ ids: [pin.id], source: "list", query: mapQuery })
                      }
                    >
                      <MapPin size={19} aria-hidden="true" />
                      <span>
                        <strong>{pin.title}</strong>
                        <small>{pin.caption}</small>
                      </span>
                    </Button>
                  </li>
                ))}
              </ul>
            ) : list.isSuccess ? (
              <p>Belum ada lowongan dengan lokasi yang sesuai.</p>
            ) : null}
            {pagination}
          </section>
        </div>
      </section>
    );
  }

  return (
    <section className="market-shell market-section listing-page">
      <div className="market-heading">
        <div>
          <h1>Lowongan kerja</h1>
          <p>Cari posisi, perusahaan, atau lokasi yang kamu inginkan.</p>
        </div>
        {alternateView}
      </div>
      {filterForm}
      {list.isPending ? <Loading>Memuat lowongan…</Loading> : null}
      {listError}
      {list.data ? (
        jobs.length ? (
          <div className="job-list">
            {jobs.map((job) => (
              <JobRow key={job.id} job={job} />
            ))}
          </div>
        ) : (
          <EmptyJobs />
        )
      ) : null}
      {pagination}
    </section>
  );
}

function EmptyJobs() {
  return (
    <div className="market-empty">
      <span className="market-icon">
        <BriefcaseBusiness size={23} aria-hidden="true" />
      </span>
      <div>
        <h2>Belum ada lowongan yang sesuai</h2>
        <p>Coba ubah kata kunci atau pilih jenis pekerjaan lain.</p>
      </div>
    </div>
  );
}

export function JobDetail({ id }: { id: string }) {
  const query = useQuery({
    queryKey: ["market-job", id],
    queryFn: ({ signal }) => readJob(id, signal),
  });
  const job = query.data;
  return (
    <section className="market-shell market-section detail-page">
      <Link href="/lowongan" className="market-text-link">
        <ArrowLeft size={17} aria-hidden="true" /> Semua lowongan
      </Link>
      {query.isPending ? <Loading>Memuat lowongan…</Loading> : null}
      {query.isError ? <Alert>{message(query.error)}</Alert> : null}
      {job ? (
        <>
          <div className="market-heading detail-heading">
            <div>
              <span className="market-tag">{kinds[job.kind]}</span>
              <h1>{job.title}</h1>
              <p>
                {job.company} · {job.location}
              </p>
            </div>
            <a
              className="market-button market-dark"
              href={applyHref(job.application)}
              target={job.application.includes("://") ? "_blank" : undefined}
              rel="noopener noreferrer"
            >
              Lamar sekarang <ExternalLink size={16} aria-hidden="true" />
            </a>
          </div>
          <div className="market-detail-grid">
            <article className="market-content">
              <h2>Rincian pekerjaan</h2>
              <p className="keep-breaks">{job.requirements}</p>
            </article>
            <aside className="market-content">
              <h2>Informasi lowongan</h2>
              <dl>
                <dt>Lokasi</dt>
                <dd>{job.location}</dd>
                <dt>Jenis kerja</dt>
                <dd>{kinds[job.kind]}</dd>
                {job.deadline ? (
                  <>
                    <dt>Tenggat lamaran</dt>
                    <dd>
                      <time dateTime={job.deadline}>
                        {new Intl.DateTimeFormat("id-ID", {
                          dateStyle: "long",
                          timeZone: "UTC",
                        }).format(new Date(job.deadline + "T00:00:00Z"))}
                      </time>
                    </dd>
                  </>
                ) : null}
              </dl>
              <Link className="market-text-link" href={"/peta?job=" + job.id}>
                <MapPin size={17} aria-hidden="true" /> Lihat pin di peta
              </Link>
            </aside>
          </div>
          <JobApplication key={job.id} job={job} />
        </>
      ) : null}
    </section>
  );
}
