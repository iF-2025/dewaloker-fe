import { Blocks, CodeXml, Database, ExternalLink, FolderGit2, Sparkles } from "lucide-react";
import Link from "next/link";
import { ServicePanel } from "@/components/service-panel";

const repos = [
  {
    name: "dewaloker-fe",
    title: "Frontend",
    description: "Antarmuka dan pengalaman pengguna.",
    stack: "Next.js / React / Tailwind",
    icon: CodeXml,
  },
  {
    name: "dewaloker-be",
    title: "Backend",
    description: "API, data, dan aturan bisnis.",
    stack: "Go / Gin / GORM",
    icon: Database,
  },
  {
    name: "dewaloker-ai",
    title: "AI service",
    description: "Fondasi layanan untuk pengembangan AI.",
    stack: "Python / FastAPI / Pydantic",
    icon: Sparkles,
  },
];

export default function Home() {
  return (
    <>
      <a
        href="#main"
        className="sr-only fixed z-50 rounded-lg bg-brand p-3 text-white focus:not-sr-only focus:left-4 focus:top-4"
      >
        Lewati ke konten
      </a>
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex min-h-20 max-w-6xl items-center justify-between gap-4 px-5 md:px-8">
          <Link href="/" className="flex items-center gap-3 text-xl font-semibold tracking-tight">
            <span className="grid size-9 place-items-center rounded-lg bg-brand text-white">
              <Blocks size={21} aria-hidden="true" />
            </span>
            dewaloker
            <span className="hidden text-sm font-normal text-muted sm:inline">/ workspace</span>
          </Link>
          <a
            href="https://github.com/orgs/iF-2025/teams/dewaloker"
            className="inline-flex min-h-11 items-center gap-2 text-sm text-muted hover:text-brand"
          >
            Team dewaloker
            <ExternalLink size={14} aria-hidden="true" />
          </a>
        </div>
      </header>
      <main id="main" className="mx-auto max-w-6xl px-5 pb-14 pt-12 md:px-8 md:pt-16">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="mb-4 text-xs font-semibold tracking-[0.18em] text-brand">
              DEVELOPMENT STARTER
            </p>
            <h1 className="max-w-2xl text-4xl font-semibold leading-tight tracking-[-0.04em] md:text-5xl">
              Fondasi siap.
              <br />
              Mulai bangun ide berikutnya.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-muted">
              Tiga repository, satu arah. Workspace awal untuk menghubungkan antarmuka, API, dan
              layanan AI Dewaloker.
            </p>
          </div>
          <span className="rounded-full border border-line bg-white px-4 py-2 text-xs font-medium text-muted">
            Local development
          </span>
        </div>
        <div className="mb-8 grid gap-4 md:grid-cols-3">
          {repos.map(({ name, title, description, stack, icon: Icon }) => (
            <article key={name} className="rounded-xl border border-line bg-white p-6">
              <div className="mb-5 flex items-center justify-between">
                <span className="grid size-10 place-items-center rounded-lg bg-canvas text-brand">
                  <Icon size={20} aria-hidden="true" />
                </span>
                <span className="text-xs text-muted">{title}</span>
              </div>
              <h2 className="text-lg font-semibold tracking-tight">{name}</h2>
              <p className="mt-2 text-sm leading-6 text-muted">{description}</p>
              <p className="mt-4 text-xs font-medium text-brand">{stack}</p>
              <a
                className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-medium hover:text-brand"
                href={`https://github.com/iF-2025/${name}`}
              >
                <FolderGit2 size={16} aria-hidden="true" />
                Buka repository
                <ExternalLink size={13} aria-hidden="true" />
              </a>
            </article>
          ))}
        </div>
        <div className="grid items-start gap-6 lg:grid-cols-[1.45fr_1fr]">
          <ServicePanel />
          <aside className="rounded-2xl bg-[#233d89] p-7 text-white md:p-8">
            <span className="mb-6 inline-flex rounded-lg border border-white/20 p-2.5">
              <CodeXml size={22} aria-hidden="true" />
            </span>
            <p className="text-xs font-semibold tracking-widest text-blue-100">QUICK START</p>
            <h2 className="mb-3 mt-3 text-2xl font-semibold tracking-tight">
              Dari clone ke koneksi.
            </h2>
            <p className="text-sm leading-7 text-blue-100">
              Clone ketiga repo pada folder yang sama. Jalankan database dan layanan, lalu mulai
              frontend.
            </p>
            <ol className="mt-7 space-y-5 text-sm">
              <li>
                <strong className="block font-medium">Backend + AI + PostgreSQL</strong>
                <code className="mt-2 block overflow-x-auto rounded-lg bg-black/15 p-3 text-xs leading-6">
                  cd dewaloker-be
                  <br />
                  docker compose up --build
                </code>
              </li>
              <li>
                <strong className="block font-medium">Frontend</strong>
                <code className="mt-2 block overflow-x-auto rounded-lg bg-black/15 p-3 text-xs leading-6">
                  cd dewaloker-fe
                  <br />
                  npm ci
                  <br />
                  npm run dev
                </code>
              </li>
            </ol>
            <p className="mt-6 border-t border-white/20 pt-5 text-xs leading-6 text-blue-100">
              Butuh menjalankan tanpa Docker? Langkah manual tersedia di README masing-masing repo.
            </p>
          </aside>
        </div>
        <footer className="mt-10 flex flex-wrap justify-between gap-3 border-t border-line pt-6 text-xs text-muted">
          <span>Dewaloker / Engineering workspace</span>
          <span>Starter infrastructure. Model AI dan fitur produk menyusul.</span>
        </footer>
      </main>
    </>
  );
}
