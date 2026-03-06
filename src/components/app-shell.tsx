"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const navItems = [
  { href: "/", label: "Dashboard" },
  { href: "/inventory", label: "Inventory" },
  { href: "/uploads", label: "Uploads" },
  { href: "/intelligence", label: "Intelligence" },
  { href: "/agents", label: "Agents" },
];

const pageTitles: Record<string, { title: string; subtitle: string }> = {
  "/": { title: "Dashboard", subtitle: "Operational overview" },
  "/inventory": { title: "Inventory", subtitle: "Stock and reorder analysis" },
  "/uploads": { title: "Uploads", subtitle: "CSV and document ingestion" },
  "/intelligence": { title: "Intelligence", subtitle: "Document Q&A workspace" },
  "/agents": { title: "Agents", subtitle: "Multi-agent orchestration" },
};

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname.startsWith(href);
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const header = pageTitles[pathname] ?? {
    title: "SCM Control Tower",
    subtitle: "Supply chain workspace",
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-block">
          <p className="brand-kicker">Enterprise Suite</p>
          <h1 className="brand-title">SCM Control Tower</h1>
          <p className="brand-subtle">Operations intelligence console</p>
        </div>

        <nav className="nav-list" aria-label="Main">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-link ${isActive(pathname, item.href) ? "nav-link-active" : ""}`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>

      <div className="content-area">
        <header className="topbar">
          <h2 className="top-title">{header.title}</h2>
          <p className="top-subtitle">{header.subtitle}</p>
        </header>
        {children}
      </div>
    </div>
  );
}
