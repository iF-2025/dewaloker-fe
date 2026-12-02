"use client";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { MessageCircle, Send, Users } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Alert, Loading, message } from "@/components/vacancy/shared";
import {
  readMessages,
  readThreads,
  sendMessage,
  useMarketAccount,
  type Message,
} from "@/lib/market-api";
import { AccountGate } from "./account";
import { Pager } from "./candidate";

export function ChatWorkspace() {
  const account = useMarketAccount();
  const thread = useSearchParams().get("thread");
  return (
    <section className="market-shell market-section">
      <div className="market-heading">
        <div>
          <h1>Chat</h1>
          <p>Percakapan langsung antar pengguna Dewaloker.</p>
        </div>
        <Link href="/komunitas" className="market-button market-light">
          <Users size={17} aria-hidden="true" /> Cari pengguna
        </Link>
      </div>
      {account.isPending ? (
        <Loading>Memeriksa akun…</Loading>
      ) : account.isError ? (
        <Alert>{message(account.error)}</Alert>
      ) : !account.data ? (
        <AccountGate purpose="membuka chat" next="/chat" />
      ) : (
        <ChatBoard currentThread={thread} viewer={account.data.id} />
      )}
    </section>
  );
}

function ChatBoard({ currentThread, viewer }: { currentThread: string | null; viewer: string }) {
  const [page, setPage] = useState(1);
  const threads = useQuery({
    queryKey: ["market-private", "threads", page],
    queryFn: ({ signal }) => readThreads(page, signal),
    refetchInterval: 7000,
    refetchOnWindowFocus: "always",
  });
  return (
    <div className="network-chat-grid">
      <aside className="market-content network-thread-list">
        <h2>Percakapan</h2>
        {threads.isPending ? (
          <Loading>Memuat percakapan…</Loading>
        ) : threads.isError ? (
          <Alert>
            {message(threads.error)}{" "}
            <Button
              variant="plain"
              type="button"
              className="market-text-link"
              onClick={() => void threads.refetch()}
            >
              Coba lagi
            </Button>
          </Alert>
        ) : threads.data.items.length ? (
          <nav aria-label="Daftar percakapan">
            <ul>
              {threads.data.items.map((thread) => (
                <li key={thread.id}>
                  <Link
                    href={"/chat?thread=" + thread.id}
                    aria-current={currentThread === thread.id ? "page" : undefined}
                  >
                    <span className="market-icon" aria-hidden="true">
                      {thread.other_name.slice(0, 1).toUpperCase()}
                    </span>
                    <span>
                      <strong>{thread.other_name}</strong>
                      <small>{thread.preview || "Percakapan baru"}</small>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ) : (
          <p>Belum ada percakapan. Mulai dari halaman komunitas.</p>
        )}
        <Pager page={page} more={Boolean(threads.data?.has_more)} onChange={setPage} />
      </aside>
      {currentThread ? (
        <Conversation key={currentThread} thread={currentThread} viewer={viewer} />
      ) : (
        <div className="market-content network-chat-empty">
          <span className="market-icon">
            <MessageCircle size={23} aria-hidden="true" />
          </span>
          <h2>Pilih percakapan</h2>
          <p>Buka percakapan atau mulai chat dengan pengguna dari komunitas.</p>
          <Link href="/komunitas" className="market-text-link">
            Cari pengguna
          </Link>
        </div>
      )}
    </div>
  );
}

const timeLabel = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "Asia/Jakarta",
});

function Conversation({ thread, viewer }: { thread: string; viewer: string }) {
  const cache = useQueryClient();
  const key = useMemo(() => ["market-private", "conversation", thread], [thread]);
  const history = useQuery({
    queryKey: key,
    queryFn: ({ signal }) => readMessages(thread, undefined, signal),
    refetchInterval: 3500,
    refetchOnWindowFocus: "always",
  });
  const [older, setOlder] = useState<{ items: Message[]; has_more: boolean }>();
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef<{ text: string; id: string }>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const shouldScroll = useRef(true);
  const items = useMemo(() => {
    const collection = new Map<number, Message>();
    for (const item of [...(older?.items ?? []), ...(history.data?.items ?? [])])
      collection.set(item.id, item);
    return [...collection.values()].sort((a, b) => a.id - b.id);
  }, [history.data, older]);
  const lastID = items.at(-1)?.id;
  const more = older?.has_more ?? history.data?.has_more ?? false;

  useEffect(() => {
    if (scroll.current && shouldScroll.current && lastID !== undefined) {
      scroll.current.scrollTop = scroll.current.scrollHeight;
    }
  }, [lastID]);

  async function earlier() {
    if (!items.length || loadingOlder) return;
    setLoadingOlder(true);
    setError("");
    try {
      const previous = await readMessages(thread, items[0].id);
      setOlder((current) => ({
        items: [...previous.items, ...(current?.items ?? [])],
        has_more: previous.has_more,
      }));
    } catch (failure) {
      setError(message(failure));
    } finally {
      setLoadingOlder(false);
    }
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const body = text.trim();
    if (!body || sending) return;
    setSending(true);
    setError("");
    try {
      if (pending.current?.text !== body) pending.current = { text: body, id: crypto.randomUUID() };
      const sent = await sendMessage(thread, pending.current.id, body);
      pending.current = null;
      shouldScroll.current = true;
      setText("");
      cache.setQueryData<Awaited<ReturnType<typeof readMessages>>>(key, (existing) =>
        existing && !existing.items.some((item) => item.id === sent.id)
          ? { ...existing, items: [...existing.items, sent] }
          : existing,
      );
      void cache.invalidateQueries({ queryKey: ["market-private", "threads"] });
      void cache.invalidateQueries({ queryKey: key });
    } catch (failure) {
      setError(message(failure));
    } finally {
      setSending(false);
    }
  }

  if (history.isPending)
    return (
      <div className="market-content">
        <Loading>Memuat pesan…</Loading>
      </div>
    );
  if (history.isError && !history.data)
    return (
      <div className="market-content">
        <Alert>
          {message(history.error)}{" "}
          <Button
            variant="plain"
            type="button"
            className="market-text-link"
            onClick={() => void history.refetch()}
          >
            Coba lagi
          </Button>
        </Alert>
      </div>
    );
  return (
    <section className="network-conversation" aria-label="Percakapan">
      <div className="network-conversation-heading">
        <span className="market-icon" aria-hidden="true">
          {history.data?.other.name.slice(0, 1).toUpperCase()}
        </span>
        <div>
          <h2>{history.data?.other.name}</h2>
          <p>{history.data?.other.role === "hr" ? "HR / Perekrut" : "Pencari kerja"}</p>
        </div>
      </div>
      <div
        className="network-messages"
        ref={scroll}
        onScroll={(event) => {
          const view = event.currentTarget;
          shouldScroll.current = view.scrollHeight - view.scrollTop - view.clientHeight < 90;
        }}
      >
        {more ? (
          <Button
            variant="plain"
            type="button"
            className="market-button market-light network-earlier"
            disabled={loadingOlder}
            onClick={() => void earlier()}
          >
            {loadingOlder ? "Memuat…" : "Muat pesan sebelumnya"}
          </Button>
        ) : null}
        {items.length ? (
          <ol role="log" aria-label="Pesan" aria-live="polite">
            {items.map((item) => (
              <li
                key={item.id}
                className={
                  item.sender_id === viewer
                    ? "network-bubble network-bubble-mine"
                    : "network-bubble"
                }
              >
                <p>{item.body}</p>
                <time dateTime={item.created_at}>
                  {timeLabel.format(new Date(item.created_at))}
                </time>
              </li>
            ))}
          </ol>
        ) : (
          <p className="network-no-messages">Mulai dengan menyapa.</p>
        )}
      </div>
      {error || history.isError ? (
        <div className="network-chat-error">
          <Alert>
            {error || "Koneksi terputus. Pesan terbaru akan dimuat kembali setelah terhubung."}
          </Alert>
        </div>
      ) : null}
      <form className="network-composer" onSubmit={submit}>
        <label className="sr-only" htmlFor="message-body">
          Pesan
        </label>
        <Textarea
          className="market-control"
          id="message-body"
          rows={2}
          maxLength={1500}
          placeholder="Tulis pesan…"
          value={text}
          disabled={sending}
          onChange={(event) => setText(event.target.value)}
        />
        <Button
          variant="plain"
          type="submit"
          className="market-button market-dark"
          disabled={sending || !text.trim()}
        >
          <Send size={17} aria-hidden="true" /> {sending ? "Mengirim…" : "Kirim"}
        </Button>
      </form>
    </section>
  );
}
