"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/", label: "Today" },
  { href: "/signals", label: "Signals" },
  { href: "/goals", label: "Goals" },
  { href: "/impediments", label: "Impediments" }
];

export function PlannerShell({ children }: Readonly<{ children: React.ReactNode }>) {
  const pathname = usePathname();

  return (
    <div className="shell">
      <a className="skip-link" href="#main-content">Skip to planner</a>
      <header className="site-header">
        <div className="brand" aria-label="Signal Noise Planner">
          <p className="brand-title">Signal Noise Planner</p>
          <span className="brand-kicker">Three signals. Visible noise.</span>
        </div>
        <nav aria-label="Primary">
          <ul className="nav-list">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link className="nav-link" href={item.href} aria-current={pathname === item.href ? "page" : undefined}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <main id="main-content" tabIndex={-1}>{children}</main>
    </div>
  );
}