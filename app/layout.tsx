import "@fontsource-variable/inter/index.css";
import { Navigation } from "@/components/Navigation";
import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "4real · Global Citizen Passport", description: "Prototype: trust that moves with you." };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Navigation />
        {children}
      </body>
    </html>
  );
}
