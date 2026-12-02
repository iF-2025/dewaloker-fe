import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowRight, FileText, MapPin, Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { LatestJobs } from "@/components/market/latest";
import { kinds } from "@/lib/market-api";

export default function Home() {
  return (
    <>
      <section className="market-hero">
        <div className="market-shell hero-grid">
          <div className="hero-copy">
            <h1>
              Cari kerja.
              <br />
              <em>Kenali lokasinya.</em>
            </h1>
            <p>
              Temukan lowongan kerja di Indonesia. Lihat lokasi di peta dan siapkan CV untuk langkah
              berikutnya.
            </p>
            <form action="/lowongan" className="hero-search" role="search">
              <Search size={21} aria-hidden="true" />
              <label className="sr-only" htmlFor="hero-search">
                Cari posisi, perusahaan, atau kota
              </label>
              <Input
                id="hero-search"
                name="q"
                maxLength={100}
                placeholder="Posisi, perusahaan, atau kota"
              />
              <Button variant="plain" className="market-button market-dark" type="submit">
                Cari lowongan <ArrowRight size={17} aria-hidden="true" />
              </Button>
            </form>
            <div className="hero-shortcuts">
              <Link href="/peta">
                <MapPin size={18} aria-hidden="true" /> Jelajahi peta
              </Link>
              <Link href="/analisis-cv">
                <FileText size={18} aria-hidden="true" /> Analisis CV
              </Link>
            </div>
          </div>
          <figure className="editorial-photo">
            <div className="hero-photo">
              <Image
                src="/images/sudirman-jakarta.webp"
                alt="Pejalan kaki dan bus di sekitar halte Jalan Sudirman saat senja"
                fill
                sizes="(max-width: 740px) 100vw, 46vw"
                preload
              />
            </div>
            <figcaption>Jalan Sudirman, Jakarta</figcaption>
          </figure>
        </div>
      </section>
      <section className="market-shell market-section home-section" aria-labelledby="latest-jobs">
        <div className="home-spread home-jobs">
          <div>
            <div className="market-heading">
              <h2 id="latest-jobs">Lowongan terbaru</h2>
              <Link href="/lowongan" className="market-text-link">
                Lihat semua <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </div>
            <nav className="market-chips" aria-label="Jenis pekerjaan">
              {Object.entries(kinds).map(([value, label]) => (
                <Link key={value} href={"/lowongan?kind=" + value}>
                  {label}
                </Link>
              ))}
            </nav>
            <LatestJobs />
          </div>
          <figure className="editorial-photo">
            <div className="jobs-photo">
              <Image
                src="/images/bundaran-hi-jakarta.webp"
                alt="Air mancur Bundaran HI dengan latar gedung perkantoran Jakarta"
                fill
                sizes="(max-width: 740px) 100vw, 40vw"
              />
            </div>
            <figcaption>Bundaran HI, Jakarta</figcaption>
          </figure>
        </div>
      </section>
      <section className="market-section home-section home-services" aria-label="Layanan Dewaloker">
        <div className="market-shell home-spread">
          <div className="editorial-photo">
            <div className="services-photo">
              <Image
                src="/images/menyusun-catatan.webp"
                alt="Seseorang menulis catatan di samping laptop"
                fill
                sizes="(max-width: 740px) 100vw, 44vw"
              />
            </div>
          </div>
          <div className="home-services-copy">
            <article className="service-intro">
              <h2>Rapikan CV-mu</h2>
              <p>Lihat saran untuk struktur, keterampilan, dan pengalaman yang tercantum di CV.</p>
              <Link href="/analisis-cv" className="market-text-link">
                Coba analisis CV <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </article>
            <article className="service-intro">
              <h2>Sedang mencari kandidat?</h2>
              <p>
                Kelola lowongan dan tandai lokasi kerja supaya pelamar bisa menemukannya di peta.
              </p>
              <Link href="/hr" className="market-text-link">
                Buka ruang HR <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </article>
          </div>
        </div>
      </section>
    </>
  );
}
