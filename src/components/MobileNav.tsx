import { Link, useRouterState } from "@tanstack/react-router";
import { Menu } from "lucide-react";
import { useState } from "react";

const items = [
  { title: "Home", url: "/" },
  { title: "About", url: "/about" },
  { title: "Processes", url: "/processes" },
  { title: "Simulation", url: "/simulation" },
  { title: "Aging", url: "/aging" },
  { title: "Results", url: "/results" },
];

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const path = useRouterState({ select: (r) => r.location.pathname });
  return (
    <div className="md:hidden border-b border-border bg-card">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-md bg-primary text-primary-foreground grid place-items-center text-xs font-bold">
            CS
          </div>
          <span className="font-semibold text-sm">CPU Scheduler</span>
        </div>
        <button
          onClick={() => setOpen((o) => !o)}
          className="p-2 rounded-md hover:bg-muted"
          aria-label="Toggle menu"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>
      {open && (
        <nav className="px-2 pb-3 grid grid-cols-2 gap-1">
          {items.map((it) => (
            <Link
              key={it.url}
              to={it.url}
              onClick={() => setOpen(false)}
              className={`px-3 py-2 rounded-md text-sm ${
                path === it.url
                  ? "bg-accent text-accent-foreground font-medium"
                  : "hover:bg-muted"
              }`}
            >
              {it.title}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}
