"use client";
import { usePathname } from "next/navigation";
import { SealMark } from "./ui";

const LINKS: [string, string][] = [["/demo", "Demo"], ["/passport", "Passport"], ["/chip", "Chip"], ["/portal", "Portal"], ["/developers", "Developers"], ["/setup", "Setup"]];

export function Nav() {
  const path = usePathname();
  return (
    <nav className="nav" aria-label="Main">
      <a href="/" className="brand" aria-label="4real home"><SealMark /> 4real</a>
      {LINKS.map(([href, label]) => (
        <a key={href} href={href} className="link" aria-current={path?.startsWith(href) ? "page" : undefined}>{label}</a>
      ))}
    </nav>
  );
}
