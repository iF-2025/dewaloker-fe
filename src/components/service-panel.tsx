"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { CircleCheck, CircleDashed, RefreshCw, Server } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { apiUrlSchema, getServiceStatus } from "@/lib/api";

const schema = z.object({ url: apiUrlSchema });
const services = [
  { key: "backend", label: "Backend API", detail: "Go / Gin" },
  { key: "database", label: "Database", detail: "PostgreSQL / GORM" },
  { key: "ai", label: "AI service", detail: "Python / FastAPI" },
] as const;

export function ServicePanel() {
  const defaultUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
  const [baseUrl, setBaseUrl] = useState(defaultUrl);
  const query = useQuery({
    queryKey: ["service-status", baseUrl],
    queryFn: ({ signal }) => getServiceStatus(baseUrl, signal),
    enabled: apiUrlSchema.safeParse(baseUrl).success,
  });
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.input<typeof schema>, unknown, z.output<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { url: defaultUrl },
  });

  return (
    <section
      className="rounded-2xl border border-line bg-white p-6 md:p-8"
      aria-labelledby="connection-title"
    >
      <div className="mb-7 flex items-start justify-between gap-4">
        <div>
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold tracking-widest text-brand">
            <Server size={15} aria-hidden="true" /> SERVICE CONNECTION
          </div>
          <h2 id="connection-title" className="text-xl font-semibold tracking-tight">
            Satu workspace, tiga layanan.
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            Periksa koneksi sebelum mulai mengembangkan fitur.
          </p>
        </div>
        <span className="hidden rounded-md border border-line px-2 py-1 font-mono text-xs text-muted sm:inline">
          v0.1.0
        </span>
      </div>
      <ul className="divide-y divide-line">
        {services.map((service) => {
          const state = query.isError
            ? undefined
            : query.data?.services.find((item) => item.name === service.key)?.status;
          const isOK = state === "ok";
          const label = query.isFetching
            ? "Memeriksa"
            : isOK
              ? "Terhubung"
              : state === "unavailable"
                ? "Belum tersedia"
                : "Belum terhubung";
          return (
            <li
              key={service.key}
              className="flex flex-wrap items-center justify-between gap-3 py-5"
            >
              <div>
                <h3 className="font-medium">{service.label}</h3>
                <p className="mt-1 text-sm text-muted">{service.detail}</p>
              </div>
              <span
                className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium ${isOK && !query.isFetching ? "bg-success-soft text-success" : "bg-canvas text-muted"}`}
              >
                {isOK && !query.isFetching ? (
                  <CircleCheck size={14} aria-hidden="true" />
                ) : (
                  <CircleDashed size={14} aria-hidden="true" />
                )}
                {label}
              </span>
            </li>
          );
        })}
      </ul>
      <form
        className="mt-6 border-t border-line pt-6"
        onSubmit={handleSubmit(({ url }) => {
          if (baseUrl === url) void query.refetch();
          else setBaseUrl(url);
        })}
      >
        <label className="mb-2 block text-sm font-medium" htmlFor="backend-url">
          Alamat backend
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            id="backend-url"
            className="min-h-12 min-w-0 flex-1 rounded-lg border border-line bg-canvas px-3 text-base"
            {...register("url")}
            aria-invalid={Boolean(errors.url)}
            aria-describedby={errors.url ? "backend-url-error" : "backend-url-hint"}
          />
          <button
            type="submit"
            disabled={query.isFetching}
            className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand px-4 text-sm font-medium text-white transition-colors hover:bg-brand-dark disabled:cursor-wait disabled:opacity-60"
          >
            <RefreshCw
              size={15}
              aria-hidden="true"
              className={query.isFetching ? "motion-safe:animate-spin" : ""}
            />
            {query.isFetching ? "Memeriksa..." : "Periksa koneksi"}
          </button>
        </div>
        {errors.url ? (
          <p id="backend-url-error" role="alert" className="mt-2 text-sm text-danger">
            {errors.url.message}
          </p>
        ) : (
          <p id="backend-url-hint" className="mt-2 text-xs leading-5 text-muted">
            Nilai awal mengikuti NEXT_PUBLIC_API_URL. Perubahan di sini hanya berlaku di halaman
            ini.
          </p>
        )}
      </form>
      <p
        role="status"
        aria-live="polite"
        className="mt-5 rounded-lg bg-canvas p-3 text-sm leading-6 text-muted"
      >
        {query.isFetching
          ? "Sedang memeriksa layanan..."
          : query.isError
            ? "Backend belum terhubung. Jalankan API dan periksa URL serta konfigurasi CORS."
            : query.data
              ? "Status diambil langsung dari backend. Layanan AI belum memiliki model inferensi."
              : "Isi URL backend yang valid untuk memeriksa layanan."}
      </p>
    </section>
  );
}
