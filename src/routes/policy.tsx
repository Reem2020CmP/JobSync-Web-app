import { createFileRoute } from "@tanstack/react-router";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { ChartTooltip } from "@/components/dashboard/ChartTooltip";
import { Panel, PageHeader, StatCard } from "@/components/dashboard/PageHeader";
import { Badge } from "@/components/ui/badge";
import {
  EMPLOYMENT_TREND,
  nationalShortfall,
  sectorOutlook,
  shortfallSeries,
  topForecastShortages,
} from "@/lib/insights-data";

export const Route = createFileRoute("/policy")({
  head: () => ({
    meta: [
      { title: "Policy dashboard — JobSync" },
      { name: "description", content: "National skills forecasts and graduate employment trends to guide Ministry planning." },
      { property: "og:title", content: "Policy dashboard — JobSync" },
      { property: "og:description", content: "Skills forecasts to 2030 and graduate employment trends for national planning." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PolicyPage,
});

const LINE_COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

function PolicyPage() {
  const topSkills = topForecastShortages(5);
  const series = shortfallSeries(topSkills.map((s) => s.id));
  const names = Object.fromEntries(topSkills.map((s) => [s.id, s.name]));
  const outlook = sectorOutlook();
  const now = nationalShortfall(2026);
  const future = nationalShortfall(2030);
  const latest = EMPLOYMENT_TREND[EMPLOYMENT_TREND.length - 1];
  const first = EMPLOYMENT_TREND[0];

  return (
    <>
      <PageHeader
        eyebrow="Policy dashboard · for Ministry planning"
        title="National skills forecast & graduate employment"
        description="Where shortages are heading to 2030, how graduates are faring, and where to act first."
        aside={<Badge variant="soft">Sample forecast · 2026–2030</Badge>}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Skills shortfall today" value={now.toLocaleString()} note="unfilled roles across tracked skills" />
        <StatCard
          label="Projected shortfall 2030"
          value={future.toLocaleString()}
          note={`${Math.round(((future - now) / now) * 100)}% higher than today`}
        />
        <StatCard
          label="Graduate employment"
          value={`${latest?.employedPct ?? 0}%`}
          note={`up from ${first?.employedPct ?? 0}% in ${first?.year ?? ""}`}
        />
        <StatCard label="Graduates this year" value={(latest?.graduates ?? 0).toLocaleString()} note={`${latest?.monthsToJob ?? 0} months avg. to first job`} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel>
          <h2 className="text-base font-semibold text-foreground">Projected shortfall by skill</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">Open roles minus available graduates, top 5 skills</p>
          <div className="mt-2 flex flex-wrap gap-3 text-xs text-muted-foreground">
            {topSkills.map((s, i) => (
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
                <XAxis dataKey="year" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} width={48} />
                <Tooltip content={<ChartTooltip names={names} />} />
                {topSkills.map((s, i) => (
                  <Line key={s.id} type="monotone" dataKey={s.id} stroke={LINE_COLORS[i]} strokeWidth={2.5} dot={{ r: 3 }} />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel>
          <h2 className="text-base font-semibold text-foreground">Graduate employment trend</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">Graduates per year and % employed within 6 months</p>
          <div className="mt-2 flex flex-wrap gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-supply" /> Graduates
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-demand" /> Employed %
            </span>
          </div>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={EMPLOYMENT_TREND} margin={{ left: -8, right: -8 }}>
                <CartesianGrid vertical={false} stroke="var(--border)" />
                <XAxis dataKey="year" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="g" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} width={48} tickFormatter={(v: number) => `${Math.round(v / 1000)}k`} />
                <YAxis yAxisId="p" orientation="right" domain={[50, 100]} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} width={40} tickFormatter={(v: number) => `${v}%`} />
                <Tooltip cursor={{ fill: "var(--muted)" }} content={<ChartTooltip names={{ graduates: "Graduates", employedPct: "Employed %" }} />} />
                <Bar yAxisId="g" dataKey="graduates" fill="var(--supply)" radius={[6, 6, 0, 0]} maxBarSize={36} />
                <Line yAxisId="p" type="monotone" dataKey="employedPct" stroke="var(--demand)" strokeWidth={2.5} dot={{ r: 3 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      <Panel className="overflow-x-auto">
        <h2 className="text-base font-semibold text-foreground">Sector outlook & recommended actions</h2>
        <p className="mt-0.5 text-sm text-muted-foreground">Sorted by projected 2030 shortfall</p>
        <table className="mt-4 w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs text-muted-foreground">
              <th className="py-2 font-semibold">Sector</th>
              <th className="py-2 font-semibold">Demand growth / yr</th>
              <th className="py-2 font-semibold">Shortfall 2030</th>
              <th className="py-2 font-semibold">Priority</th>
              <th className="py-2 font-semibold">Recommended action</th>
            </tr>
          </thead>
          <tbody>
            {outlook.map((row) => (
              <tr key={row.sector} className="border-b border-border last:border-0">
                <td className="py-3 font-semibold text-foreground">{row.sector}</td>
                <td className="py-3 tabular-nums text-foreground">{row.growth > 0 ? "+" : ""}{row.growth}%</td>
                <td className="py-3 tabular-nums text-foreground">{row.shortfall2030.toLocaleString()}</td>
                <td className="py-3">
                  <Badge variant={row.priority === "High" ? "default" : row.priority === "Medium" ? "soft" : "outline"}>
                    {row.priority}
                  </Badge>
                </td>
                <td className="py-3 text-muted-foreground">{row.action}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </>
  );
}
