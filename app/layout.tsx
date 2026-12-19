import "./globals.css";
import type { Metadata } from "next";
import { Inter, Noto_Naskh_Arabic } from "next/font/google";
import { Nav } from "@/components/Nav";

// Fonts are downloaded at build time and served by the app, so the demo still works offline.
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const naskh = Noto_Naskh_Arabic({ subsets: ["arabic"], weight: ["400", "600"], variable: "--font-naskh", display: "swap" });

export const metadata: Metadata = { title: "4real · Global Citizen Passport", description: "Prototype: trust that moves with you." };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${naskh.variable}`}>
      <body>
        <Nav />
        {children}
      </body>
    </html>
  );
}
