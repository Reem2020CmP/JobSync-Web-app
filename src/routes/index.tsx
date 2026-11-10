import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";

import { JobMatches } from "@/components/dashboard/JobMatches";
import { KpiCards } from "@/components/dashboard/KpiCards";
import { SkillProfile } from "@/components/dashboard/SkillProfile";
import { SupplyDemandChart } from "@/components/dashboard/SupplyDemandChart";
import { WorkshopPartners } from "@/components/dashboard/WorkshopPartners";
import { liveJobsQuery } from "@/lib/live-jobs.functions";
import { useUserSkills } from "@/lib/skills-context";
import { WORKSHOPS, marketTotals } from "@/lib/talent-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "JobSync — UAE skills & jobs dashboard" },
      {
        name: "description",
        content:
          "One live dashboard mapping graduate skills to labor demand, with job matches and certified workshop partners.",
      },
      { property: "og:title", content: "JobSync — UAE skills & jobs dashboard" },
      {
        property: "og:description",
        content: "See which skills employers need, get matched to companies hiring now, and close gaps with certified training.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { userSkills, toggleSkill } = useUserSkills();
  const totals = marketTotals();
  const live = useQuery(liveJobsQuery("all"));
  const liveOpenings = live.data?.totalOpenings ?? null;

  return (
    <>
      <section id="overview" className="scroll-mt-28">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-sm font-medium text-primary">Good afternoon, user</p>
            <h1 className="mt-1 text-2xl font-semibold text-foreground sm:text-3xl">
              Where your skills meet today's demand
            </h1>
          </div>
          <p className="text-xs text-muted-foreground">UAE market · live jobs from Bayt.com, sample skills data</p>
        </div>

        <KpiCards
          openRoles={liveOpenings ?? totals.demand}
          openRolesNote={liveOpenings ? "Live UAE openings · Bayt.com" : undefined}
          seekers={totals.supply}
          coverage={totals.coverage}
          workshops={WORKSHOPS.length}
        />

        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          <div className="flex flex-col gap-4 lg:col-span-2">
            <SupplyDemandChart userSkills={userSkills} />
          </div>
          <div className="flex flex-col gap-4 self-start lg:sticky lg:top-28">
            <SkillProfile userSkills={userSkills} onToggle={toggleSkill} />
          </div>
        </div>
      </section>

      <JobMatches userSkills={userSkills} />
      <WorkshopPartners userSkills={userSkills} />
    </>
  );
}
