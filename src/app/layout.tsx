import type { Metadata } from "next";
import localFont from "next/font/local";
import { Providers } from "@/components/providers";
import "./globals.css";
import "./workspace.css";
import "leaflet/dist/leaflet.css";
import "./market.css";

const instrumentSans = localFont({
  src: "../../public/fonts/instrument-sans.woff2",
  variable: "--font-instrument-sans",
  display: "swap",
  weight: "400 700",
});

const instrumentSerif = localFont({
  src: [
    { path: "../../public/fonts/instrument-serif.woff2", weight: "400", style: "normal" },
    { path: "../../public/fonts/instrument-serif-italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-instrument-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Dewaloker | Lowongan kerja, peta, dan analisis CV",
  description:
    "Temukan lowongan kerja di Indonesia, cek lokasi di peta, dan dapatkan saran untuk CV.",
  icons: { icon: "/icon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body className={`${instrumentSans.variable} ${instrumentSerif.variable} antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
