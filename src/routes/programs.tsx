import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, Building2, Check } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { ChartTooltip } from "@/components/dashboard/ChartTooltip";
import { Panel, PageHeader, StatCard } from "@/components/dashboard/PageHeader";
import { Badge } from "@/components/ui/badge";
import { PROGRAMS, curriculumCoverage, curriculumGaps } from "@/lib/insights-data";
import { skillName } from "@/lib/talent-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/programs")({
  head: () => ({
    meta: [
      { title: "Program insights for universities — JobSync" },
      { name: "description", content: "Curriculum gaps and graduate outcomes for university programs." },
      { property: "og:title", content: "Program insights for universities — JobSync" },
      { property: "og:description", content: "See which skills each program is missing and how its graduates do in the job market." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProgramsPage,
});

function ProgramsPage() {
  const [programId, setProgramId] = useState(PROGRAMS[0]?.id ?? "");
  const program = PROGRAMS.find((p) => p.id === programId) ?? PROGRAMS[0];
  if (!program) return null;
  const gaps = curriculumGaps(program);
  const coverage = curriculumCoverage(program);

  return (
    <>
      <PageHeader
        eyebrow="Program insights · for universities"
        title="Curriculum gaps & graduate outcomes"
        description="Compare what each program teaches with what employers ask for, and track how its graduates do."
      />

      <div className="flex gap-2 overflow-x-auto pb-1">
        {PROGRAMS.map((p) => (
          <button
            key={p.id}
            onClick={() => setProgramId(p.id)}
            className={cn(
              "shrink-0 rounded-xl border px-4 py-2.5 text-left transition-colors",
              p.id === program.id ? "border-primary bg-secondary" : "border-border bg-card hover:border-ring",
            )}
          >
            <div className="text-sm font-semibold text-foreground">{p.name}</div>
            <div className="text-xs text-muted-foreground">{p.university}</div>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Employed within 6 months" value={`${program.employmentRate}%`} note={`${program.graduatesPerYear} graduates a year`} />
        <StatCard label="Median starting salary" value={`AED ${program.medianSalary.toLocaleString()}`} note="per month" />
        <StatCard label="Time to first job" value={`${program.monthsToJob} mo`} note="average" />
        <StatCard label="Working in their field" value={`${program.inFieldPct}%`} note="of employed graduates" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel>
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-foreground">Curriculum vs. employer needs</h2>
              <p className="mt-0.5 text-sm text-muted-foreground">Skills employers expect from these graduates</p>
            </div>
            <div
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full"
              style={{ background: `conic-gradient(var(--primary) ${coverage * 3.6}deg, var(--secondary) 0deg)` }}
            >
              <div className="flex h-12 w-12 flex-col items-center justify-center rounded-full bg-card">
                <span className="font-display text-sm font-semibold text-foreground">{coverage}%</span>
                <span className="text-[9px] uppercase text-muted-foreground">covered</span>
              </div>
            </div>
          </div>

          <h3 className="mt-5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Taught today</h3>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {program.taught.map((s) => (
              <Badge key={s} variant="success">
                <Check className="mr-1 h-3 w-3" /> {skillName(s)}
              </Badge>
            ))}
          </div>

          <h3 className="mt-5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Curriculum gaps · biggest market shortage first
          </h3>
          <ul className="mt-2 flex flex-col gap-2">
            {gaps.length === 0 && <li className="text-sm text-muted-foreground">No gaps — the curriculum covers every expected skill.</li>}
            {gaps.map(({ skill, gap }) => (
              <li key={skill.id} className="flex items-center gap-3 rounded-xl border border-border p-3">
                <span
                  className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                    gap > 0 ? "bg-secondary text-primary" : "bg-muted text-muted-foreground",
                  )}
                >
                  <AlertTriangle className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-foreground">{skill.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {gap > 0
                      ? `${gap.toLocaleString()} more open roles than candidates — add a module`
                      : "Market is balanced — optional elective"}
                  </div>
                </div>
                {gap > 0 && <Badge variant="soft">Priority</Badge>}
              </li>
            ))}
          </ul>
        </Panel>

        <div className="flex flex-col gap-4">
          <Panel>
            <h2 className="text-base font-semibold text-foreground">Graduate employment by cohort</h2>
            <p className="mt-0.5 text-sm text-muted-foreground">% employed within 6 months of graduating</p>
            <div className="mt-4 h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={program.cohorts} margin={{ left: -16 }}>
                  <CartesianGrid vertical={false} stroke="var(--border)" />
                  <XAxis dataKey="year" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[50, 100]} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip cursor={{ fill: "var(--muted)" }} content={<ChartTooltip names={{ employed: "Employed" }} suffix="%" />} />
                  <Bar dataKey="employed" fill="var(--primary)" radius={[6, 6, 0, 0]} maxBarSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Panel>

          <Panel>
            <h2 className="text-base font-semibold text-foreground">Top hiring employers</h2>
            <ul className="mt-3 flex flex-col gap-2">
              {program.topEmployers.map((e) => (
                <li key={e} className="flex items-center gap-3 text-sm text-foreground">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary text-primary">
                    <Building2 className="h-4 w-4" />
                  </span>
                  {e}
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </>
  );
}
