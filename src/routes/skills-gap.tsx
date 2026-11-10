import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";

import { Panel, PageHeader } from "@/components/dashboard/PageHeader";
import { Badge } from "@/components/ui/badge";
import { EMIRATES, heatCell, type Emirate } from "@/lib/insights-data";
import { SKILLS, WORKSHOPS, getSkill } from "@/lib/talent-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/skills-gap")({
  head: () => ({
    meta: [
      { title: "Skills gap heatmap — JobSync" },
      { name: "description", content: "What employers need vs. what graduates have, skill by skill and emirate by emirate." },
      { property: "og:title", content: "Skills gap heatmap — JobSync" },
      { property: "og:description", content: "Heatmap of employer demand vs. graduate supply across the UAE." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HeatmapPage,
});

const SHORT: Record<Emirate, string> = {
  "Abu Dhabi": "Abu Dhabi",
  Dubai: "Dubai",
  Sharjah: "Sharjah",
  Ajman: "Ajman",
  "Umm Al Quwain": "UAQ",
  "Ras Al Khaimah": "RAK",
  Fujairah: "Fujairah",
};

/** Shortage → deeper blue; surplus → soft amber. */
function cellStyle(shortagePct: number) {
  if (shortagePct >= 0) {
    const strength = Math.min(shortagePct, 80) / 80;
    return {
      background: `color-mix(in oklab, var(--demand) ${Math.round(8 + strength * 82)}%, var(--card))`,
      strong: strength > 0.45,
    };
  }
  const strength = Math.min(-shortagePct, 80) / 80;
  return {
    background: `color-mix(in oklab, var(--warning) ${Math.round(8 + strength * 30)}%, var(--card))`,
    strong: false,
  };
}

function HeatmapPage() {
  const [selected, setSelected] = useState<{ skill: string; emirate: Emirate }>({
    skill: "cyber",
    emirate: "Abu Dhabi",
  });
  const cell = heatCell(selected.skill, selected.emirate);
  const skill = getSkill(selected.skill);
  const training = WORKSHOPS.filter((w) => w.skills.includes(selected.skill));

  return (
    <>
      <PageHeader
        eyebrow="Skills gap heatmap"
        title="What employers need vs. what graduates have"
        description="Each square compares open roles with graduates who have the skill in that emirate. Darker blue means a bigger shortage."
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
        <Panel className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-separate border-spacing-1.5 text-sm">
            <thead>
              <tr>
                <th className="w-36" />
                {EMIRATES.map((e) => (
                  <th key={e} className="pb-1 text-center text-xs font-semibold text-muted-foreground">
                    {SHORT[e]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {SKILLS.map((s) => (
                <tr key={s.id}>
                  <th className="pr-2 text-left text-xs font-semibold text-foreground">{s.name}</th>
                  {EMIRATES.map((e) => {
                    const c = heatCell(s.id, e);
                    const style = cellStyle(c.shortagePct);
                    const active = selected.skill === s.id && selected.emirate === e;
                    return (
                      <td key={e} className="p-0">
                        <button
                          onClick={() => setSelected({ skill: s.id, emirate: e })}
                          aria-label={`${s.name} in ${e}: ${c.shortagePct}% shortage`}
                          className={cn(
                            "flex h-11 w-full items-center justify-center rounded-lg text-xs font-semibold tabular-nums transition-transform hover:scale-105",
                            style.strong ? "text-primary-foreground" : "text-foreground",
                            active && "ring-2 ring-foreground ring-offset-2 ring-offset-card",
                          )}
                          style={{ background: style.background }}
                        >
                          {c.shortagePct > 0 ? `${c.shortagePct}%` : c.shortagePct === 0 ? "0" : `+${-c.shortagePct}%`}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-2">
              <span className="h-3 w-16 rounded" style={{ background: "linear-gradient(90deg, color-mix(in oklab, var(--demand) 10%, var(--card)), var(--demand))" }} />
              Shortage — more roles than graduates
            </span>
            <span className="flex items-center gap-2">
              <span className="h-3 w-6 rounded" style={{ background: "color-mix(in oklab, var(--warning) 30%, var(--card))" }} />
              +% Surplus — more graduates than roles
            </span>
          </div>
        </Panel>

        <Panel className="self-start">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">{selected.emirate}</p>
          <h2 className="mt-1 text-lg font-semibold text-foreground">{skill?.name}</h2>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <div className="rounded-xl bg-muted p-3">
              <div className="text-xs text-muted-foreground">Open roles</div>
              <div className="font-display text-xl font-semibold text-foreground">{cell.demand.toLocaleString()}</div>
            </div>
            <div className="rounded-xl bg-muted p-3">
              <div className="text-xs text-muted-foreground">Graduates</div>
              <div className="font-display text-xl font-semibold text-foreground">{cell.supply.toLocaleString()}</div>
            </div>
          </div>
          <div className="mt-3">
            {cell.gap > 0 ? (
              <Badge variant="soft">Short by {cell.gap.toLocaleString()} people</Badge>
            ) : (
              <Badge variant="warning">{Math.abs(cell.gap).toLocaleString()} more graduates than roles</Badge>
            )}
          </div>
          <h3 className="mt-5 text-sm font-semibold text-foreground">Training that closes this gap</h3>
          <ul className="mt-2 flex flex-col gap-2">
            {training.length === 0 && <li className="text-xs text-muted-foreground">No partner workshop yet.</li>}
            {training.map((w) => (
              <li key={w.id} className="rounded-xl border border-border p-3">
                <div className="text-sm font-semibold text-foreground">{w.title}</div>
                <div className="text-xs text-muted-foreground">
                  {w.partner} · {w.weeks} weeks · {w.cost}
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </>
  );
}
