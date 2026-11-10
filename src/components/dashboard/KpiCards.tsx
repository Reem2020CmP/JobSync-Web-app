import { Briefcase, GraduationCap, Scale, Award, TrendingUp } from "lucide-react";
import type { LucideIcon } from "lucide-react";

type Kpi = {
  label: string;
  value: string;
  note: string;
  icon: LucideIcon;
  positive?: boolean;
};

export function KpiCards({
  openRoles,
  openRolesNote,
  seekers,
  coverage,
  workshops,
}: {
  openRoles: number;
  openRolesNote?: string | undefined;
  seekers: number;
  coverage: number;
  workshops: number;
}) {
  const kpis: Kpi[] = [
    {
      label: "Open roles now",
      value: openRoles.toLocaleString(),
      note: openRolesNote ?? "Sample market",
      icon: Briefcase,
      positive: Boolean(openRolesNote),
    },
    {
      label: "Graduates & job seekers",
      value: seekers.toLocaleString(),
      note: "Active profiles",
      icon: GraduationCap,
    },
    {
      label: "Skills coverage",
      value: `${coverage}%`,
      note: "Supply vs. demand",
      icon: Scale,
    },
    {
      label: "Workshops open",
      value: String(workshops),
      note: "Starting within 15 days",
      icon: Award,
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
      {kpis.map((kpi) => (
        <div key={kpi.label} className="rounded-2xl border border-border bg-card p-4 shadow-card sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground sm:text-sm">{kpi.label}</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary text-primary">
              <kpi.icon className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 font-display text-2xl font-semibold tabular-nums text-foreground sm:text-3xl">
            {kpi.value}
          </div>
          <div
            className={
              kpi.positive
                ? "mt-1 flex items-center gap-1 text-xs font-medium text-success"
                : "mt-1 text-xs text-muted-foreground"
            }
          >
            {kpi.positive && <TrendingUp className="h-3 w-3" />}
            {kpi.note}
          </div>
        </div>
      ))}
    </div>
  );
}
