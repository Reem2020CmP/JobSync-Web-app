import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipProps,
} from "recharts";

import { SKILLS, skillGap } from "@/lib/talent-data";
import { cn } from "@/lib/utils";

type SortMode = "shortage" | "demand";

function ChartTooltip({ active, payload, label }: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null;
  const supply = Number(payload.find((p) => p.dataKey === "supply")?.value ?? 0);
  const demand = Number(payload.find((p) => p.dataKey === "demand")?.value ?? 0);
  const gap = demand - supply;
  return (
    <div className="rounded-xl border border-border bg-popover px-3 py-2.5 text-xs shadow-elevated">
      <div className="mb-1.5 font-semibold text-popover-foreground">{label}</div>
      <div className="flex items-center gap-2 text-muted-foreground">
        <span className="h-2 w-2 rounded-full bg-demand" /> Open roles
        <span className="ml-auto font-semibold tabular-nums text-foreground">{demand.toLocaleString()}</span>
      </div>
      <div className="flex items-center gap-2 text-muted-foreground">
        <span className="h-2 w-2 rounded-full bg-supply" /> Candidates
        <span className="ml-auto font-semibold tabular-nums text-foreground">{supply.toLocaleString()}</span>
      </div>
      <div className={cn("mt-1.5 font-semibold", gap > 0 ? "text-success" : "text-warning")}>
        {gap > 0 ? `Shortage of ${gap.toLocaleString()} — in demand` : `Surplus of ${Math.abs(gap).toLocaleString()}`}
      </div>
    </div>
  );
}

export function SupplyDemandChart({ userSkills }: { userSkills: string[] }) {
  const [sort, setSort] = useState<SortMode>("shortage");

  const data = useMemo(() => {
    const rows = SKILLS.map((s) => ({
      id: s.id,
      name: s.name,
      supply: s.supply,
      demand: s.demand,
      gap: skillGap(s),
    }));
    return rows.sort((a, b) => (sort === "shortage" ? b.gap - a.gap : b.demand - a.demand));
  }, [sort]);

  const have = new Set(userSkills);

  return (
    <div className="flex h-full flex-col rounded-2xl border border-border bg-card p-5 shadow-card">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Skills supply vs. labor demand</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Candidates who have each skill against open roles asking for it
          </p>
        </div>
        <div className="flex rounded-lg bg-muted p-1 text-xs font-medium">
          {(
            [
              ["shortage", "Biggest shortage"],
              ["demand", "Most demand"],
            ] as const
          ).map(([mode, label]) => (
            <button
              key={mode}
              onClick={() => setSort(mode)}
              className={cn(
                "rounded-md px-3 py-1.5 transition-colors",
                sort === mode
                  ? "bg-card text-foreground shadow-card"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-demand" /> Open roles (demand)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-supply" /> Candidates (supply)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-primary" /> Your skill
        </span>
      </div>

      <div className="mt-4 h-[380px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ left: 8, right: 16 }} barGap={3} barCategoryGap="22%">
            <CartesianGrid horizontal={false} stroke="var(--border)" />
            <XAxis
              type="number"
              tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v: number) => (v >= 1000 ? `${(v / 1000).toFixed(1)}k` : String(v))}
            />
            <YAxis
              type="category"
              dataKey="name"
              width={130}
              axisLine={false}
              tickLine={false}
              tick={({ x, y, payload }) => {
                const row = data.find((d) => d.name === payload.value);
                const mine = row ? have.has(row.id) : false;
                return (
                  <g transform={`translate(${x},${y})`}>
                    {mine && <circle cx={-122} cy={0} r={3.5} fill="var(--primary)" />}
                    <text
                      x={-4}
                      y={0}
                      dy={4}
                      textAnchor="end"
                      fontSize={12}
                      fontWeight={mine ? 700 : 500}
                      fill={mine ? "var(--foreground)" : "var(--muted-foreground)"}
                    >
                      {payload.value}
                    </text>
                  </g>
                );
              }}
            />
            <Tooltip cursor={{ fill: "var(--muted)" }} content={<ChartTooltip />} />
            <Bar dataKey="demand" fill="var(--demand)" radius={[0, 6, 6, 0]} maxBarSize={12} />
            <Bar dataKey="supply" fill="var(--supply)" radius={[0, 6, 6, 0]} maxBarSize={12} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
