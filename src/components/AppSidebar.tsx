import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Info,
  Cpu,
  PlayCircle,
  Clock,
  BarChart3,
} from "lucide-react";

const items = [
  { title: "Home", url: "/", icon: LayoutDashboard },
  { title: "About Project", url: "/about", icon: Info },
  { title: "Process Management", url: "/processes", icon: Cpu },
  { title: "Scheduling Simulation", url: "/simulation", icon: PlayCircle },
  { title: "Aging Visualization", url: "/aging", icon: Clock },
  { title: "Results & Analysis", url: "/results", icon: BarChart3 },
];

export function AppSidebar() {
  const path = useRouterState({ select: (r) => r.location.pathname });
  return (
    <aside className="hidden md:flex w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar">
      <div className="px-5 py-5 border-b border-sidebar-border">
        <div className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-md bg-primary text-primary-foreground grid place-items-center font-bold">
            CS
          </div>
          <div>
            <p className="text-sm font-semibold text-sidebar-foreground leading-tight">
              CPU Scheduler
            </p>
            <p className="text-[11px] text-muted-foreground">Final Year Project</p>
          </div>
        </div>
      </div>
      <nav className="flex-1 p-3 space-y-1">
        {items.map((it) => {
          const active = path === it.url;
          return (
            <Link
              key={it.url}
              to={it.url}
              className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors ${
                active
                  ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                  : "text-sidebar-foreground/80 hover:bg-sidebar-accent/60"
              }`}
            >
              <it.icon className="h-4 w-4" />
              <span>{it.title}</span>
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-sidebar-border text-[11px] text-muted-foreground">
        Priority Preemptive + Aging
      </div>
    </aside>
  );
}
