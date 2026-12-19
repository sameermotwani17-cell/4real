import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "4real · Global Citizen Passport", description: "Prototype: trust that moves with you." };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <nav className="nav">
          <b>4real</b>
          <a href="/demo">Demo</a>
          <a href="/passport">Passport</a>
          <a href="/portal">Institution portal</a>
          <a href="/developers">Developers</a>
          <a href="/setup">Setup</a>
        </nav>
        {children}
      </body>
    </html>
  );
}
