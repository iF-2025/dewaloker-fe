import { ArrowUpRight, Building2, MapPin } from "lucide-react";
import Link from "next/link";
import { kinds, type Job } from "@/lib/market-api";

export function JobCard({ job }: { job: Job }) {
  return (
    <article className="market-card job-card">
      <div className="job-top">
        <span className="market-icon">
          <Building2 size={20} aria-hidden="true" />
        </span>
        <span className="market-tag">{kinds[job.kind]}</span>
      </div>
      <h3>
        <Link href={"/lowongan/" + job.id}>
          {job.title} <ArrowUpRight size={17} aria-hidden="true" />
        </Link>
      </h3>
      <p>{job.company}</p>
      <p className="job-location">
        <MapPin size={15} aria-hidden="true" /> {job.location}
      </p>
    </article>
  );
}
