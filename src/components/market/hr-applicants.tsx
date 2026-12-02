"use client";

import { Button } from "@/components/ui/button";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, Check, UserRound } from "lucide-react";
import { useState } from "react";
import { Alert, Loading, message } from "@/components/vacancy/shared";
import { hrApplications, readApplication } from "@/lib/market-api";
import { dateLabel } from "@/lib/vacancy-api";
import { Pager, SkillChips } from "./candidate";
import { ChatButton } from "./community";

export function useRecruiterApplications(page: number, matched: boolean) {
  return useQuery({
    queryKey: ["market-private", "hr-applications", page, matched],
    queryFn: ({ signal }) => hrApplications(page, matched, signal),
    refetchInterval: 15_000,
  });
}

export function HRApplicants() {
  const cache = useQueryClient();
  const [page, setPage] = useState(1);
  const [matched, setMatched] = useState(false);
  const [working, setWorking] = useState("");
  const [error, setError] = useState("");
  const dashboard = useRecruiterApplications(page, matched);

  async function mark(id: string) {
    setError("");
    setWorking(id);
    try {
      await readApplication(id);
      await cache.invalidateQueries({ queryKey: ["market-private", "hr-applications"] });
    } catch (failure) {
      setError(message(failure));
    } finally {
      setWorking("");
    }
  }

  return (
    <section className="market-content">
      <div className="market-heading">
        <div>
          <h2>Lamaran masuk</h2>
          <p>
            Tinjau lamaran untuk lowonganmu. Kecocokan dihitung dari keterampilan yang dibagikan
            pelamar.
          </p>
        </div>
      </div>
      {dashboard.data?.unread_matches ? (
        <p className="network-notice" role="status">
          <Bell size={17} aria-hidden="true" /> {dashboard.data.unread_matches} lamaran baru dengan
          keterampilan yang cocok
        </p>
      ) : null}
      <div className="network-tabs" aria-label="Filter lamaran">
        <Button
          variant="plain"
          type="button"
          className="market-button market-light"
          aria-pressed={!matched}
          onClick={() => {
            setPage(1);
            setMatched(false);
          }}
        >
          Semua lamaran
        </Button>
        <Button
          variant="plain"
          type="button"
          className="market-button market-light"
          aria-pressed={matched}
          onClick={() => {
            setPage(1);
            setMatched(true);
          }}
        >
          Keterampilan cocok
        </Button>
      </div>
      {error ? <Alert>{error}</Alert> : null}
      {dashboard.isPending ? (
        <Loading>Memuat lamaran…</Loading>
      ) : dashboard.isError ? (
        <Alert>
          {message(dashboard.error)}{" "}
          <Button
            variant="plain"
            type="button"
            className="market-text-link"
            onClick={() => void dashboard.refetch()}
          >
            Coba lagi
          </Button>
        </Alert>
      ) : dashboard.data.items.length ? (
        <ul className="network-rows">
          {dashboard.data.items.map((item) => (
            <li key={item.id}>
              <div>
                <strong>{item.candidate_name}</strong>
                <p>
                  {item.job_title} · {dateLabel(item.created_at)}
                </p>
                {item.matched_skills.length ? (
                  <>
                    <span className="market-tag network-link">
                      {item.matched_skills.length} keterampilan cocok
                    </span>
                    <SkillChips skills={item.matched_skills} />
                  </>
                ) : (
                  <p>
                    {item.shared
                      ? "Belum ada kata kunci keterampilan yang sama."
                      : "Pelamar mengirim nama untuk ditinjau."}
                  </p>
                )}
              </div>
              <div className="market-actions">
                {item.read_at ? (
                  <span className="market-tag">
                    <Check size={15} aria-hidden="true" /> Sudah dibaca
                  </span>
                ) : (
                  <Button
                    variant="plain"
                    type="button"
                    className="market-button market-light"
                    disabled={Boolean(working)}
                    onClick={() => void mark(item.id)}
                  >
                    {working === item.id ? "Menyimpan…" : "Tandai dibaca"}
                  </Button>
                )}
                <ChatButton user={item.candidate_id} name={item.candidate_name} />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="market-empty">
          <span className="market-icon">
            <UserRound size={23} aria-hidden="true" />
          </span>
          <div>
            <h3>Belum ada lamaran {matched ? "dengan keterampilan cocok" : "masuk"}</h3>
            <p>Lamaran lewat Dewaloker untuk lowonganmu akan muncul di sini.</p>
          </div>
        </div>
      )}
      <Pager page={page} more={Boolean(dashboard.data?.has_more)} onChange={setPage} />
    </section>
  );
}
