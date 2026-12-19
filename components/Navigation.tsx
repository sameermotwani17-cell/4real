"use client";
import { usePathname } from "next/navigation";
import { useState } from "react";

const links = [["Passport", "/passport"], ["Chip", "/chip"], ["Institutions", "/portal"], ["Developers", "/developers"], ["Setup", "/setup"]];

export function Navigation() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <header onKeyDown={e => { if (e.key === "Escape") setOpen(false); }}>
      <nav className="nav" aria-label="Main">
        <a href="/" className="brand" aria-label="4real home">
          <img src="/brand/4r.svg" width="43" height="36" alt="" />
          <span className="brand-name" />
        </a>
        <div className={open ? "links open" : "links"} id="links">
          {links.map(([name, href]) => <a key={href} href={href} aria-current={path === href ? "page" : undefined}>{name}</a>)}
        </div>
        <a className="action" href={path === "/demo" ? "/passport" : "/demo"}>{path === "/demo" ? "View passport" : "Try demo"} <span>→</span></a>
        <button className="menu" aria-expanded={open} aria-controls="links" onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
      </nav>
    </header>
  );
}
