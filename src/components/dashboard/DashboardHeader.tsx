import { Link } from "@tanstack/react-router";
import { Bell, Sparkles } from "lucide-react";

const NAV = [
  { to: "/", label: "Jobs & training" },
  { to: "/pathways", label: "Career pathways" },
  { to: "/demand", label: "Demand tracker" },
  { to: "/skills-gap", label: "Skills gap" },
  { to: "/programs", label: "Program insights" },
  { to: "/policy", label: "Policy" },
] as const;

export function DashboardHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-border/70 bg-card/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-6 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-primary text-primary-foreground shadow-card">
            <Sparkles className="h-4 w-4" />
          </span>
          <span className="font-display text-lg font-semibold text-foreground">
            Job<span className="text-primary">Sync</span>
          </span>
        </Link>

        <div className="ml-auto flex items-center gap-3">
          <span className="hidden items-center gap-2 rounded-full bg-success-soft px-3 py-1 text-xs font-semibold text-success sm:inline-flex">
            <span className="live-dot h-2 w-2 rounded-full bg-success" />
            Live market
          </span>
          <button
            aria-label="Notifications"
            className="flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-secondary-foreground"
          >
            <Bell className="h-4 w-4" />
          </button>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent text-sm font-semibold text-accent-foreground">
            U
          </span>
        </div>
      </div>

      <nav className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 pb-2 sm:px-6">
        {NAV.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            activeOptions={{ exact: true }}
            className="shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-secondary-foreground"
            activeProps={{ className: "bg-secondary text-secondary-foreground font-semibold" }}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
