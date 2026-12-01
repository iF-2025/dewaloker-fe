import type { Metadata } from "next";
import localFont from "next/font/local";
import { Providers } from "@/components/providers";
import "./globals.css";
import "./workspace.css";
import "leaflet/dist/leaflet.css";
import "./market.css";

const inter = localFont({
  src: "../../public/fonts/inter.woff2",
  variable: "--font-inter",
  display: "swap",
  weight: "100 900",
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
      <body className={`${inter.variable} antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
