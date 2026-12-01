"use client";

import { useQuery } from "@tanstack/react-query";
import { BriefcaseBusiness } from "lucide-react";
import Link from "next/link";
import { readJobs } from "@/lib/market-api";
import { JobCard } from "./job-card";
import { Alert, Loading, message } from "@/components/vacancy/shared";

export function LatestJobs() {
  const list = useQuery({
    queryKey: ["market-jobs", "latest"],
    queryFn: ({ signal }) => readJobs(undefined, signal),
  });
  if (list.isPending) return <Loading>Memuat lowongan…</Loading>;
  if (list.isError) return <Alert>{message(list.error)}</Alert>;
  return list.data.items.length ? (
    <div className="job-cards">
      {list.data.items.slice(0, 3).map((job) => (
        <JobCard key={job.id} job={job} />
      ))}
    </div>
  ) : (
    <div className="market-card market-empty">
      <span className="market-icon">
        <BriefcaseBusiness size={22} aria-hidden="true" />
      </span>
      <div>
        <h3>Belum ada lowongan terbit</h3>
        <p>Lowongan yang diterbitkan HR akan muncul di sini.</p>
      </div>
      <Link href="/hr" className="market-button market-light">
        Pasang lowongan
      </Link>
    </div>
  );
}
