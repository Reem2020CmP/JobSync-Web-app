import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowDownRight, ArrowUpRight, CalendarClock } from "lucide-react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { ChartTooltip } from "@/components/dashboard/ChartTooltip";
import { Panel, PageHeader } from "@/components/dashboard/PageHeader";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  DATA_WEEK_OF,
  EMIRATES,
  SECTORS,
  topSkillBySector,
  topSkills,
  weeklySeries,
  type EmirateFilter,
  type SectorFilter,
} from "@/lib/insights-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/demand")({
  head: () => ({
    meta: [
      { title: "Live demand tracker — JobSync" },
      { name: "description", content: "Top in-demand skills by sector and emirate, updated weekly." },
      { property: "og:title", content: "Live demand tracker — JobSync" },
      { property: "og:description", content: "See which skills UAE employers want most, by sector and emirate." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DemandPage,
});

const LINE_COLORS = ["var(--chart-1)", "var(--chart-3)", "var(--chart-4)"];

function Change({ value }: { value: number }) {
  const up = value >= 0;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 text-xs font-semibold tabular-nums",
        up ? "text-success" : "text-warning",
      )}
    >
      {up ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
      {Math.abs(value)}%
    </span>
  );
}

function DemandPage() {
  const [sector, setSector] = useState<SectorFilter>("all");
  const [emirate, setEmirate] = useState<EmirateFilter>("all");

  const ranked = useMemo(() => topSkills(sector, emirate), [sector, emirate]);
  const top3 = ranked.slice(0, 3);
  const series = useMemo(() => weeklySeries(top3.map((s) => s.id), sector, emirate), [top3, sector, emirate]);
  const bySector = useMemo(() => topSkillBySector(emirate), [emirate]);
  const max = ranked[0]?.demand ?? 1;
  const names = Object.fromEntries(top3.map((s) => [s.id, s.name]));

  return (
    <>
      <PageHeader
        eyebrow="Live demand tracker"
        title="Top in-demand skills"
        description="Open roles asking for each skill, filtered by sector and emirate."
        aside={
          <span className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-secondary-foreground">
            <CalendarClock className="h-3.5 w-3.5" /> Updated weekly · week of {DATA_WEEK_OF}
          </span>
        }
      />

      <div className="flex flex-wrap gap-3">
        <Select value={sector} onValueChange={(v) => setSector(v as SectorFilter)}>
          <SelectTrigger className="w-56 bg-card" aria-label="Sector">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All sectors</SelectItem>
            {SECTORS.map((s) => (
              <SelectItem key={s} value={s}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={emirate} onValueChange={(v) => setEmirate(v as EmirateFilter)}>
          <SelectTrigger className="w-56 bg-card" aria-label="Emirate">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All emirates</SelectItem>
            {EMIRATES.map((e) => (
              <SelectItem key={e} value={e}>
                {e}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <Panel className="lg:col-span-2">
          <h2 className="text-base font-semibold text-foreground">Ranking this week</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {sector === "all" ? "All sectors" : sector} · {emirate === "all" ? "All emirates" : emirate}
          </p>
          <ol className="mt-4 flex flex-col gap-3">
            {ranked.map((s, i) => (
              <li key={s.id} className="fade-up">
                <div className="flex items-center gap-2 text-sm">
                  <span className="w-5 text-xs font-semibold text-muted-foreground">{i + 1}</span>
                  <span className="flex-1 font-medium text-foreground">{s.name}</span>
                  <span className="tabular-nums text-muted-foreground">{s.demand.toLocaleString()}</span>
                  <span className="w-14 text-right">
                    <Change value={s.change} />
                  </span>
                </div>
                <div className="ml-7 mt-1.5 h-1.5 rounded-full bg-muted">
                  <div
                    className="h-1.5 rounded-full bg-gradient-primary transition-all"
                    style={{ width: `${Math.max((s.demand / max) * 100, 2)}%` }}
                  />
                </div>
              </li>
            ))}
          </ol>
        </Panel>

        <div className="flex flex-col gap-4 lg:col-span-3">
          <Panel>
            <h2 className="text-base font-semibold text-foreground">8-week trend · top 3 skills</h2>
            <div className="mt-2 flex flex-wrap gap-4 text-xs text-muted-foreground">
              {top3.map((s, i) => (
                <span key={s.id} className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: LINE_COLORS[i] }} />
                  {s.name}
                </span>
              ))}
            </div>
            <div className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={series} margin={{ left: -8, right: 8 }}>
                  <CartesianGrid vertical={false} stroke="var(--border)" />
                  <XAxis dataKey="week" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} width={48} />
                  <Tooltip content={<ChartTooltip names={names} />} />
                  {top3.map((s, i) => (
                    <Line
                      key={s.id}
                      type="monotone"
                      dataKey={s.id}
                      stroke={LINE_COLORS[i]}
                      strokeWidth={2.5}
                      dot={false}
                      activeDot={{ r: 4 }}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Panel>

          <Panel>
            <h2 className="text-base font-semibold text-foreground">Most wanted skill in each sector</h2>
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {bySector.map((row) => (
                <button
                  key={row.sector}
                  onClick={() => setSector(row.sector)}
                  className={cn(
                    "rounded-xl border p-3 text-left transition-colors",
                    sector === row.sector ? "border-primary bg-secondary" : "border-border hover:border-ring",
                  )}
                >
                  <div className="text-[11px] font-medium text-muted-foreground">{row.sector}</div>
                  <div className="mt-1 text-sm font-semibold text-foreground">{row.skill}</div>
                  <div className="mt-0.5 flex items-center justify-between text-xs text-muted-foreground">
                    {row.demand.toLocaleString()} roles <Change value={row.change} />
                  </div>
                </button>
              ))}
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}
