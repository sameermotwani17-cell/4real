import "@fontsource-variable/inter/index.css";
import { Navigation } from "@/components/Navigation";
import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "4real · Global Citizen Passport", description: "Your verified life, readable in any country. Tap. Translate. Belong." };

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
