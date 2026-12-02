"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { LoaderCircle, MessageCircle, Search, UserPlus, Users } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Alert, Loading, message } from "@/components/vacancy/shared";
import {
  changeFollow,
  findPeople,
  openThread,
  useMarketAccount,
  type Person,
} from "@/lib/market-api";
import { AccountGate } from "./account";
import { Pager } from "./candidate";

export function ChatButton({ user, name }: { user: string; name?: string }) {
  const router = useRouter();
  const cache = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function go() {
    setBusy(true);
    setError("");
    try {
      const thread = await openThread(user);
      void cache.invalidateQueries({ queryKey: ["market-private", "threads"] });
      router.push("/chat?thread=" + encodeURIComponent(thread.id));
    } catch (failure) {
      setError(message(failure));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="network-chat-action">
      <Button
        variant="plain"
        className="market-button market-light"
        type="button"
        aria-label={name ? "Chat dengan " + name : "Chat"}
        disabled={busy}
        onClick={() => void go()}
      >
        {busy ? (
          <LoaderCircle className="network-spin" size={17} aria-hidden="true" />
        ) : (
          <MessageCircle size={17} aria-hidden="true" />
        )}{" "}
        Chat
      </Button>
      {error ? <Alert>{error}</Alert> : null}
    </div>
  );
}

export function Community() {
  const account = useMarketAccount();
  return (
    <section className="market-shell market-section">
      <div className="market-heading">
        <div>
          <h1>Komunitas</h1>
          <p>Temukan pengguna, ikuti, dan mulai percakapan di Dewaloker.</p>
        </div>
        <Link href="/chat" className="market-button market-light">
          <MessageCircle size={17} aria-hidden="true" /> Buka chat
        </Link>
      </div>
      {account.isPending ? (
        <Loading>Memeriksa akun…</Loading>
      ) : account.isError ? (
        <Alert>{message(account.error)}</Alert>
      ) : !account.data ? (
        <AccountGate purpose="membuka komunitas" next="/komunitas" />
      ) : (
        <People />
      )}
    </section>
  );
}

function People() {
  const [filter, setFilter] = useState("");
  const [following, setFollowing] = useState(false);
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState<string>();
  const [error, setError] = useState("");
  const cache = useQueryClient();
  const query = useQuery({
    queryKey: ["market-private", "people", filter, following, page],
    queryFn: ({ signal }) => findPeople(filter, following, page, signal),
  });

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get("q");
    setPage(1);
    setFilter(String(value).trim());
  }

  async function follow(person: Person) {
    setError("");
    setBusy(person.id);
    try {
      await changeFollow(person.id, !person.following);
      await cache.invalidateQueries({ queryKey: ["market-private", "people"] });
    } catch (failure) {
      setError(message(failure));
    } finally {
      setBusy(undefined);
    }
  }

  return (
    <section className="market-content">
      <div className="network-toolbar">
        <div className="network-tabs" aria-label="Filter komunitas">
          <Button
            variant="plain"
            className="market-button market-light"
            type="button"
            aria-pressed={!following}
            onClick={() => {
              setFollowing(false);
              setPage(1);
            }}
          >
            Semua pengguna
          </Button>
          <Button
            variant="plain"
            className="market-button market-light"
            type="button"
            aria-pressed={following}
            onClick={() => {
              setFollowing(true);
              setPage(1);
            }}
          >
            Mengikuti
          </Button>
        </div>
        <form className="network-search" onSubmit={search} role="search">
          <label className="sr-only" htmlFor="search-people">
            Cari nama pengguna
          </label>
          <Input
            className="market-control"
            name="q"
            id="search-people"
            type="search"
            placeholder="Cari nama pengguna"
            maxLength={100}
          />
          <Button
            variant="plain"
            className="market-button market-dark"
            type="submit"
            aria-label="Cari pengguna"
          >
            <Search size={18} aria-hidden="true" />
          </Button>
        </form>
      </div>
      {error ? <Alert>{error}</Alert> : null}
      {query.isPending ? (
        <Loading>Memuat pengguna…</Loading>
      ) : query.isError ? (
        <Alert>
          {message(query.error)}{" "}
          <Button
            variant="plain"
            type="button"
            className="market-text-link"
            onClick={() => void query.refetch()}
          >
            Coba lagi
          </Button>
        </Alert>
      ) : query.data.items.length ? (
        <ul className="network-rows">
          {query.data.items.map((person) => (
            <li key={person.id}>
              <div className="network-person">
                <span className="market-icon" aria-hidden="true">
                  {person.name.slice(0, 1).toUpperCase()}
                </span>
                <div>
                  <strong>{person.name}</strong>
                  <p>{person.role === "hr" ? "HR / Perekrut" : "Pencari kerja"}</p>
                </div>
              </div>
              <div className="market-actions">
                <Button
                  variant="plain"
                  className={
                    person.following ? "market-button market-light" : "market-button market-dark"
                  }
                  type="button"
                  aria-label={(person.following ? "Berhenti mengikuti " : "Ikuti ") + person.name}
                  disabled={Boolean(busy)}
                  onClick={() => void follow(person)}
                >
                  <UserPlus size={17} aria-hidden="true" />{" "}
                  {person.following ? "Mengikuti" : "Ikuti"}
                </Button>
                <ChatButton user={person.id} name={person.name} />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="market-empty">
          <span className="market-icon">
            <Users size={22} aria-hidden="true" />
          </span>
          <div>
            <h3>{following ? "Belum ada pengguna yang sesuai" : "Pengguna belum ditemukan"}</h3>
            <p>Coba cari dengan nama lain.</p>
          </div>
        </div>
      )}
      <Pager page={page} more={Boolean(query.data?.has_more)} onChange={setPage} />
    </section>
  );
}
