import { ArrowUpRight, MapPin } from "lucide-react";
import Link from "next/link";
import { kinds, type Job } from "@/lib/market-api";

export function JobRow({ job }: { job: Job }) {
  return (
    <article className="job-row">
      <div>
        <h3>
          <Link href={"/lowongan/" + job.id}>
            {job.title} <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </h3>
        <p>{job.company}</p>
      </div>
      <p className="job-location">
        <MapPin size={15} aria-hidden="true" /> {job.location}
      </p>
      <p className="job-kind">{kinds[job.kind]}</p>
    </article>
  );
}
