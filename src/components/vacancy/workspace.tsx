"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowDownRight,
  ArrowRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  FileImage,
  FileText,
  LockKeyhole,
  LogOut,
  Plus,
  ScanText,
  Search,
} from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  RequestError,
  dateLabel,
  listDrafts,
  loadDraft,
  session,
  signIn,
  signOut,
  type Draft,
  type DraftStatus,
  type Session,
} from "@/lib/vacancy-api";
import { DraftEditor } from "./draft-editor";
import { Alert, Brand, Loading, Status, message } from "./shared";
import { SourceComposer } from "./source-composer";

export function Workspace() {
  const cache = useQueryClient();
  const query = useQuery({
    queryKey: ["vacancy-session"],
    queryFn: async ({ signal }) => {
      try {
        return await session(signal);
      } catch (error) {
        if (error instanceof RequestError && error.status === 401) return null;
        throw error;
      }
    },
    retry: false,
    staleTime: 30_000,
  });

  if (query.isPending)
    return (
      <div className="initial-state">
        <Brand />
        <Loading>Memeriksa sesi…</Loading>
      </div>
    );
  if (query.isError)
    return (
      <div className="initial-state">
        <Brand />
        <Alert>{message(query.error)}</Alert>
        <Button
          variant="plain"
          className="button button-secondary"
          type="button"
          onClick={() => void query.refetch()}
        >
          Coba lagi
        </Button>
      </div>
    );
  if (!query.data)
    return <Login onSignedIn={(active) => cache.setQueryData(["vacancy-session"], active)} />;

  return (
    <Desktop
      user={query.data}
      onSignedOut={() => {
        cache.removeQueries({ queryKey: ["vacancy-drafts"] });
        cache.removeQueries({ queryKey: ["vacancy-detail"] });
        cache.setQueryData(["vacancy-session"], null);
      }}
    />
  );
}

function Login({ onSignedIn }: { onSignedIn: (user: Session) => void }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setError("");
    setBusy(true);
    try {
      onSignedIn(await signIn(String(data.get("username")).trim(), String(data.get("password"))));
    } catch (failure) {
      setError(message(failure));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="login-layout" id="main">
      <section className="login-main">
        <Brand />
        <form className="login-form" onSubmit={submit}>
          <span className="tile-icon login-icon">
            <LockKeyhole size={23} aria-hidden="true" />
          </span>
          <h1>Masuk ke ruang kerja</h1>
          <p>Kelola dan tinjau draf lowongan Dewaloker.</p>
          <div className="field">
            <label htmlFor="admin-user">Nama pengguna</label>
            <Input
              id="admin-user"
              name="username"
              className="control"
              autoComplete="username"
              required
              maxLength={128}
              disabled={busy}
            />
          </div>
          <div className="field">
            <label htmlFor="admin-password">Kata sandi</label>
            <Input
              id="admin-password"
              name="password"
              className="control"
              type="password"
              autoComplete="current-password"
              required
              disabled={busy}
            />
          </div>
          {error ? <Alert>{error}</Alert> : null}
          <Button
            variant="plain"
            className="button button-primary login-submit"
            disabled={busy}
            type="submit"
          >
            {busy ? "Sedang masuk…" : "Masuk"}
            <ArrowRight size={18} aria-hidden="true" />
          </Button>
        </form>
      </section>
      <aside className="login-preview">
        <div className="preview-inner">
          <h2>Dari materi lowongan ke draf yang siap ditinjau.</h2>
          <p>Bandingkan isian dengan sumber, lengkapi yang kurang, lalu setujui draf.</p>
          <div className="preview-flow" aria-hidden="true">
            <div className="preview-document">
              <span className="preview-icon">
                <ScanText size={23} />
              </span>
              <div>
                <strong>Materi lowongan</strong>
                <small>Teks atau poster</small>
              </div>
            </div>
            <ArrowDownRight size={28} className="preview-arrow" />
            <div className="preview-document">
              <span className="preview-icon">
                <ClipboardList size={23} />
              </span>
              <div>
                <strong>Draf terstruktur</strong>
                <small>6 kolom dengan kutipan sumber</small>
              </div>
              <Check className="preview-check" size={20} />
            </div>
          </div>
        </div>
      </aside>
    </main>
  );
}

function Desktop({ user, onSignedOut }: { user: Session; onSignedOut: () => void }) {
  const router = useRouter();
  const params = useSearchParams();
  const cache = useQueryClient();
  const view = params.get("view");
  const id = params.get("draft");
  const [signOutError, setSignOutError] = useState("");
  const [signingOut, setSigningOut] = useState(false);

  const detail = useQuery({
    queryKey: ["vacancy-detail", id],
    queryFn: ({ signal }) => loadDraft(id!, signal),
    enabled: Boolean(id),
    retry: false,
  });

  function retain(draft: Draft) {
    cache.setQueryData(["vacancy-detail", draft.id], draft);
    void cache.invalidateQueries({ queryKey: ["vacancy-drafts"] });
  }

  async function exit() {
    setSigningOut(true);
    setSignOutError("");
    try {
      await signOut();
      onSignedOut();
    } catch (failure) {
      if (failure instanceof RequestError && failure.status === 401) onSignedOut();
      else setSignOutError(message(failure));
    } finally {
      setSigningOut(false);
    }
  }

  const nav = [
    { href: "/admin", label: "Daftar draf", icon: ClipboardList, active: !view || Boolean(id) },
    { href: "/admin?view=new", label: "Draf baru", icon: Plus, active: view === "new" && !id },
    {
      href: "/admin?view=guide",
      label: "Panduan",
      icon: BookOpen,
      active: view === "guide" && !id,
    },
  ];

  return (
    <>
      <a className="skip-link" href="#main">
        Lewati ke konten
      </a>
      <header className="workspace-top">
        <Brand />
        <div className="account">
          <span className="avatar" aria-hidden="true">
            {user.username.slice(0, 1).toUpperCase()}
          </span>
          <span className="account-name">
            {user.username}
            <small>Admin</small>
          </span>
          <Button
            variant="plain"
            className="button button-quiet"
            type="button"
            onClick={() => void exit()}
            disabled={signingOut}
          >
            <LogOut size={17} aria-hidden="true" /> <span>Keluar</span>
          </Button>
        </div>
      </header>
      <div className="workspace-body">
        <aside className="workspace-side">
          <nav aria-label="Ruang kerja">
            {nav.map(({ href, label, icon: Icon, active }) => (
              <Link
                key={href}
                href={href}
                className="nav-link"
                aria-current={active ? "page" : undefined}
              >
                <Icon size={18} aria-hidden="true" /> {label}
              </Link>
            ))}
          </nav>
        </aside>
        <main className="workspace-main" id="main">
          {signOutError ? <Alert>{signOutError}</Alert> : null}
          {id ? (
            detail.isPending ? (
              <Loading>Memuat draf…</Loading>
            ) : detail.isError ? (
              <Alert>
                {message(detail.error)}{" "}
                <Link href="/admin" className="text-button">
                  Kembali ke daftar
                </Link>
              </Alert>
            ) : (
              <DraftEditor
                key={detail.data.id + ":" + detail.data.revision}
                draft={detail.data}
                onSaved={retain}
                onReload={() => void detail.refetch()}
              />
            )
          ) : view === "new" ? (
            <SourceComposer
              onCreated={(draft) => {
                retain(draft);
                router.push("/admin?draft=" + draft.id);
              }}
            />
          ) : view === "guide" ? (
            <Guide />
          ) : (
            <DraftList />
          )}
        </main>
      </div>
    </>
  );
}

function DraftList() {
  const [filter, setFilter] = useState<DraftStatus | "">("");
  const [search, setSearch] = useState("");
  const [lookup, setLookup] = useState("");
  const [page, setPage] = useState(1);
  const query = useQuery({
    queryKey: ["vacancy-drafts", filter, lookup, page],
    queryFn: ({ signal }) => listDrafts(filter, lookup, page, signal),
    retry: false,
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    setPage(1);
    setLookup(search.trim());
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Draf lowongan</h1>
          <p>Periksa materi masuk dan buka kembali hasil persetujuan.</p>
        </div>
        <Link className="button button-primary" href="/admin?view=new">
          <Plus size={18} aria-hidden="true" /> Draf baru
        </Link>
      </div>
      <section className="draft-table" aria-label="Daftar draf">
        <div className="list-toolbar">
          <div className="filters" aria-label="Filter status">
            {(
              [
                ["", "Semua"],
                ["draft", "Draf"],
                ["approved", "Disetujui"],
              ] as const
            ).map(([value, title]) => (
              <Button
                variant="plain"
                type="button"
                key={value}
                onClick={() => {
                  setFilter(value);
                  setPage(1);
                }}
                aria-pressed={filter === value}
              >
                {title}
              </Button>
            ))}
          </div>
          <form className="search-form" onSubmit={submit} role="search">
            <label className="sr-only" htmlFor="search-drafts">
              Cari posisi, perusahaan, atau lokasi
            </label>
            <Input
              className="control"
              id="search-drafts"
              type="search"
              placeholder="Cari lowongan…"
              maxLength={100}
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                if (!event.target.value) {
                  setLookup("");
                  setPage(1);
                }
              }}
            />
            <Button
              variant="plain"
              className="button button-quiet search-submit"
              aria-label="Cari"
              type="submit"
            >
              <Search size={18} aria-hidden="true" />
            </Button>
          </form>
        </div>
        {query.isPending ? (
          <div className="list-state">
            <Loading>Memuat daftar draf…</Loading>
          </div>
        ) : query.isError ? (
          <div className="list-state">
            <Alert>{message(query.error)}</Alert>
            <Button
              variant="plain"
              type="button"
              className="button button-secondary"
              onClick={() => void query.refetch()}
            >
              Coba lagi
            </Button>
          </div>
        ) : query.data.items.length ? (
          <>
            <div className="list-head" aria-hidden="true">
              <span>Lowongan</span>
              <span>Status</span>
              <span>Terakhir diubah</span>
              <span />
            </div>
            <ul className="draft-list">
              {query.data.items.map((item) => {
                const Icon = item.source_type.startsWith("image/") ? FileImage : FileText;
                return (
                  <li key={item.id}>
                    <Link className="draft-row" href={"/admin?draft=" + item.id}>
                      <span className="row-main">
                        <span className="tile-icon">
                          <Icon size={18} aria-hidden="true" />
                        </span>
                        <span>
                          <strong>{item.position || "Lowongan tanpa posisi"}</strong>
                          <small>
                            {[item.company, item.location].filter(Boolean).join(" · ") ||
                              "Rincian belum lengkap"}
                          </small>
                        </span>
                      </span>
                      <Status status={item.status} />
                      <time dateTime={item.updated_at}>{dateLabel(item.updated_at)}</time>
                      <ChevronRight className="row-arrow" size={18} aria-hidden="true" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </>
        ) : (
          <div className="empty-state">
            <span className="tile-icon">
              <ClipboardList size={24} aria-hidden="true" />
            </span>
            <h2>{lookup || filter ? "Draf tidak ditemukan" : "Belum ada draf"}</h2>
            <p>
              {lookup || filter
                ? "Coba kata pencarian atau filter lain."
                : "Mulai dengan menempel teks atau mengunggah poster lowongan."}
            </p>
            {!lookup && !filter ? (
              <Link className="button button-secondary" href="/admin?view=new">
                <Plus size={17} aria-hidden="true" /> Buat draf pertama
              </Link>
            ) : null}
          </div>
        )}
        {page > 1 || query.data?.has_more ? (
          <div className="pagination">
            <Button
              variant="plain"
              className="button button-quiet"
              type="button"
              disabled={page === 1}
              onClick={() => setPage((current) => current - 1)}
            >
              <ChevronLeft size={17} aria-hidden="true" /> Sebelumnya
            </Button>
            <span>Halaman {page}</span>
            <Button
              variant="plain"
              className="button button-quiet"
              type="button"
              disabled={!query.data?.has_more}
              onClick={() => setPage((current) => current + 1)}
            >
              Berikutnya <ChevronRight size={17} aria-hidden="true" />
            </Button>
          </div>
        ) : null}
      </section>
    </>
  );
}

function Guide() {
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Panduan admin</h1>
          <p>Alur pengolahan dan persetujuan lowongan.</p>
        </div>
        <Link className="button button-primary" href="/admin?view=new">
          <Plus size={18} aria-hidden="true" /> Draf baru
        </Link>
      </div>
      <section className="draft-guide full-guide">
        <h2>Dari materi sampai persetujuan</h2>
        <ol className="guide-steps">
          <li>
            <strong>Siapkan satu materi</strong>
            <span>
              Tempel teks hingga 10.000 karakter atau pilih JPG/PNG yang jelas hingga 5 MB.
            </span>
          </li>
          <li>
            <strong>Periksa enam kolom</strong>
            <span>
              Bandingkan posisi, perusahaan, lokasi, persyaratan, tenggat, dan cara melamar dengan
              sumber. Kolom tanpa kutipan dapat diisi manual setelah informasinya dikonfirmasi.
            </span>
          </li>
          <li>
            <strong>Perbaiki penanda</strong>
            <span>
              Pilih tanggal yang valid dan cantumkan tujuan lamaran yang dapat dihubungi. Simpan
              koreksi untuk memperbarui peringatan kemiripan.
            </span>
          </li>
          <li>
            <strong>Setujui dan buka kembali</strong>
            <span>
              Tinjau kemungkinan duplikasi sebelum menyetujui. Draf yang disetujui bisa dilihat
              melalui filter Disetujui.
            </span>
          </li>
        </ol>
      </section>
    </>
  );
}
