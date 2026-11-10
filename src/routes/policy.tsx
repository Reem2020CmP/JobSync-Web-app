import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ExternalLink } from "lucide-react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { ChartTooltip } from "@/components/dashboard/ChartTooltip";
import { Panel, PageHeader, StatCard } from "@/components/dashboard/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { nationalShortfall, shortfallSeries, topForecastShortages } from "@/lib/insights-data";
import { labourDataQuery } from "@/lib/labour-data.functions";
import {
  STRATEGY_INFO,
  STRATEGY_SOURCES,
  WORLD_BANK_INDICATORS,
  indicatorStatus,
  latest,
  mergeSeries,
  progressToTarget,
  strategyIndicators,
  type Indicator,
  type LabourKey,
  type Strategy,
} from "@/lib/policy-indicators";

export const Route = createFileRoute("/policy")({
  head: () => ({
    meta: [
      { title: "Policy dashboard: Higher Education 2030 & We the UAE 2031 — JobSync" },
      {
        name: "description",
        content:
          "Track UAE jobs and education indicators from the National Strategy for Higher Education 2030 and We the UAE 2031.",
      },
      { property: "og:title", content: "Policy dashboard: Higher Education 2030 & We the UAE 2031" },
      {
        property: "og:description",
        content: "Graduate employment, Emiratisation, talent and education indicators for Ministry planning.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(labourDataQuery()),
  component: PolicyPage,
});

const LINE_COLORS = ["var(--chart-1)", "var(--chart-3)", "var(--chart-5)", "var(--chart-2)", "var(--chart-4)"];

function StatusBadge({ indicator }: { indicator: Indicator }) {
  const status = indicatorStatus(indicator.current, indicator.target);
  const variant = status === "Met" ? "success" : status === "Close to target" ? "soft" : "warning";
  return <Badge variant={variant}>{status}</Badge>;
}

function StrategyPanel({ strategy, indicators }: { strategy: Strategy; indicators: Indicator[] }) {
  const info = STRATEGY_INFO[strategy];
  return (
    <Panel className="flex flex-col">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-primary">{info.owner}</p>
          <h2 className="mt-1 text-base font-semibold text-foreground">{info.name}</h2>
        </div>
        <a
          href={info.url}
          target="_blank"
          rel="noreferrer"
          className="flex shrink-0 items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          Source <ExternalLink className="h-3 w-3" />
        </a>
      </div>
      <p className="mt-1.5 text-sm text-muted-foreground">{info.summary}</p>

      <ul className="mt-5 flex flex-col gap-5">
        {indicators.map((ind) => (
          <li key={ind.id}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">{ind.pillar}</p>
                <p className="text-sm font-semibold text-foreground">{ind.name}</p>
              </div>
              <StatusBadge indicator={ind} />
            </div>
            <div className="mt-2 flex items-baseline justify-between gap-2 text-sm">
              <span className="font-display text-xl font-semibold tabular-nums text-foreground">{ind.currentLabel}</span>
              <span className="text-xs text-muted-foreground">Target: {ind.target.label}</span>
            </div>
            <Progress className="mt-2 bg-secondary" value={progressToTarget(ind.current, ind.target)} />
            <p className="mt-1.5 text-xs text-muted-foreground">
              {ind.asOf} ·{" "}
              <a href={ind.sourceUrl} target="_blank" rel="noreferrer" className="underline-offset-2 hover:underline">
                {ind.source}
              </a>
            </p>
            {ind.note && <p className="mt-1 text-xs text-muted-foreground">{ind.note}</p>}
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function TrendChart({
  title,
  description,
  keys,
  series,
}: {
  title: string;
  description: string;
  keys: LabourKey[];
  series: Partial<Record<LabourKey, { year: number; value: number }[]>>;
}) {
  const data = mergeSeries(Object.fromEntries(keys.map((k) => [k, series[k] ?? []])));
  const names = Object.fromEntries(keys.map((k) => [k, WORLD_BANK_INDICATORS[k].label]));
  return (
    <Panel>
      <h2 className="text-base font-semibold text-foreground">{title}</h2>
      <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>
      <div className="mt-2 flex flex-wrap gap-3 text-xs text-muted-foreground">
        {keys.map((k, i) => (
          <span key={k} className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: LINE_COLORS[i] }} />
            {names[k]}
          </span>
        ))}
      </div>
      <div className="mt-4 h-60">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ left: -8, right: 8 }}>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis dataKey="year" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis
              tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              width={44}
              tickFormatter={(v: number) => `${v}%`}
            />
            <Tooltip content={<ChartTooltip names={names} suffix="%" />} />
            {keys.map((k, i) => (
              <Line key={k} type="monotone" dataKey={k} stroke={LINE_COLORS[i]} strokeWidth={2.5} dot={{ r: 3 }} connectNulls />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Panel>
  );
}

function PolicyPage() {
  const { data } = useSuspenseQuery(labourDataQuery());
  const { series } = data;
  const indicators = strategyIndicators();
  const byStrategy = (s: Strategy) => indicators.filter((i) => i.strategy === s);
  const met = indicators.filter((i) => indicatorStatus(i.current, i.target) === "Met").length;

  const enrolment = latest(series.tertiaryEnrolment);
  const youth = latest(series.youthUnemployment);
  const gradAdv = latest(series.advancedUnemployment);

  const topSkills = topForecastShortages(5);
  const shortfall = shortfallSeries(topSkills.map((s) => s.id));
  const skillNames = Object.fromEntries(topSkills.map((s) => [s.id, s.name]));
  const now = nationalShortfall(2026);
  const future = nationalShortfall(2030);

  return (
    <>
      <PageHeader
        eyebrow="Policy dashboard · for Ministry planning"
        title="Higher Education 2030 & We the UAE 2031 tracker"
        description="Jobs and education indicators only: graduate outcomes, Emiratisation, talent and skills. Live national figures come from the World Bank."
        aside={
          <Badge variant={data.live ? "success" : "soft"}>
            {data.live ? "Live · World Bank Open Data" : "Saved snapshot · World Bank"}
          </Badge>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Strategy targets met" value={`${met} of ${indicators.length}`} note="jobs & education indicators tracked" />
        <StatCard
          label="Tertiary enrolment"
          value={`${enrolment?.value ?? "–"}%`}
          note={`gross rate · ${enrolment?.year ?? ""}`}
        />
        <StatCard label="Youth unemployment" value={`${youth?.value ?? "–"}%`} note={`ages 15–24 · ${youth?.year ?? ""}`} />
        <StatCard
          label="Unemployment, degree holders"
          value={`${gradAdv?.value ?? "–"}%`}
          note={`advanced education · ${gradAdv?.year ?? ""}`}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <StrategyPanel strategy="hes2030" indicators={byStrategy("hes2030")} />
        <StrategyPanel strategy="wtu2031" indicators={byStrategy("wtu2031")} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <TrendChart
          title="Education attainment"
          description="Higher Education 2030 · access and attainment, UAE"
          keys={["tertiaryEnrolment", "bachelorsAttainment"]}
          series={series}
        />
        <TrendChart
          title="Jobs for young people and graduates"
          description="We the UAE 2031 · human capital and job opportunities, UAE"
          keys={["youthUnemployment", "advancedUnemployment", "unemployment"]}
          series={series}
        />
      </div>

      <Panel>
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-foreground">Projected skills shortfall to 2030</h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Open roles minus available graduates, top 5 skills · {now.toLocaleString()} today, {future.toLocaleString()} by 2030 (sample forecast)
            </p>
          </div>
        </div>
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
            <LineChart data={shortfall} margin={{ left: -8, right: 8 }}>
              <CartesianGrid vertical={false} stroke="var(--border)" />
              <XAxis dataKey="year" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} width={48} />
              <Tooltip content={<ChartTooltip names={skillNames} />} />
              {topSkills.map((s, i) => (
                <Line key={s.id} type="monotone" dataKey={s.id} stroke={LINE_COLORS[i]} strokeWidth={2.5} dot={{ r: 3 }} />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Panel>

      <Panel>
        <h2 className="text-base font-semibold text-foreground">Sources</h2>
        <p className="mt-0.5 text-sm text-muted-foreground">
          Graduate outcome figures are from JobSync's sample partner programs, measured against the Ministry's published thresholds.
        </p>
        <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
          {STRATEGY_SOURCES.map((s) => (
            <li key={s.url}>
              <a
                href={s.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 text-foreground underline-offset-2 hover:underline"
              >
                <ExternalLink className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </Panel>
    </>
  );
}
