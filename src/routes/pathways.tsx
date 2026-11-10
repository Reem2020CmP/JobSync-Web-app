import { useMemo, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Award, BookOpen, Briefcase, CheckCircle2, Clock, Hammer, MapPin } from "lucide-react";
import { toast } from "sonner";

import { Panel, PageHeader } from "@/components/dashboard/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { buildPathway, type PathwayStep } from "@/lib/insights-data";
import { useUserSkills } from "@/lib/skills-context";
import { rankJobs, skillName } from "@/lib/talent-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/pathways")({
  head: () => ({
    meta: [
      { title: "Career pathways — JobSync" },
      { name: "description", content: "Step-by-step plans from course to job, built around the skills you already have." },
      { property: "og:title", content: "Career pathways — JobSync" },
      { property: "og:description", content: "Pick a target role and get a step-by-step plan from course to job." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PathwaysPage,
});

const STEP_ICON: Record<PathwayStep["kind"], typeof BookOpen> = {
  course: Award,
  self: BookOpen,
  project: Hammer,
  apply: Briefcase,
};

function PathwaysPage() {
  const { userSkills } = useUserSkills();
  const jobs = useMemo(() => rankJobs(userSkills), [userSkills]);
  const [selectedId, setSelectedId] = useState<string | undefined>(jobs[0]?.id);
  const job = jobs.find((j) => j.id === selectedId) ?? jobs[0];
  const pathway = job ? buildPathway(job, userSkills) : null;

  return (
    <>
      <PageHeader
        eyebrow="Career pathways"
        title="Your plan from course to job"
        description="Choose a role. We skip what you already know and line up the courses, certifications and steps to get you hired."
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,340px)_1fr]">
        <Panel className="self-start">
          <h2 className="text-base font-semibold text-foreground">Target role</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">Ranked by how close you are today</p>
          <div className="mt-4 flex flex-col gap-2">
            {jobs.map((j) => (
              <button
                key={j.id}
                onClick={() => setSelectedId(j.id)}
                className={cn(
                  "flex items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors",
                  j.id === job?.id
                    ? "border-primary bg-secondary"
                    : "border-border bg-card hover:border-ring",
                )}
              >
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold text-foreground">{j.role}</div>
                  <div className="truncate text-xs text-muted-foreground">{j.company}</div>
                </div>
                <span className="font-display text-sm font-semibold text-primary">{j.score}%</span>
              </button>
            ))}
          </div>
          <Link to="/" className="mt-4 inline-block text-xs font-semibold text-primary hover:underline">
            Edit your skills →
          </Link>
        </Panel>

        {job && pathway && (
          <Panel>
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
              <div>
                <h2 className="text-lg font-semibold text-foreground">{job.role}</h2>
                <p className="mt-0.5 flex items-center gap-1 text-sm text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5" /> {job.company} · {job.location} · {job.salary}
                </p>
              </div>
              <div className="rounded-xl bg-gradient-sky px-4 py-2 text-right">
                <div className="font-display text-xl font-semibold text-accent-foreground">
                  ~{pathway.totalWeeks} weeks
                </div>
                <div className="text-xs text-muted-foreground">to job-ready</div>
              </div>
            </div>

            <ol className="mt-5 flex flex-col">
              <li className="relative flex gap-4 pb-6">
                <span className="absolute left-[19px] top-10 h-[calc(100%-2.5rem)] w-px bg-border" />
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-success-soft text-success">
                  <CheckCircle2 className="h-5 w-5" />
                </span>
                <div className="pt-1">
                  <div className="text-xs font-semibold uppercase tracking-wider text-success">Starting point</div>
                  <div className="mt-0.5 text-sm font-semibold text-foreground">
                    {pathway.have.length > 0 ? "You already have" : "No matching skills yet — that's fine"}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {pathway.have.map((s) => (
                      <Badge key={s} variant="success">
                        {skillName(s)}
                      </Badge>
                    ))}
                  </div>
                </div>
              </li>

              {pathway.steps.map((step, i) => {
                const Icon = STEP_ICON[step.kind];
                const last = i === pathway.steps.length - 1;
                return (
                  <li key={`${step.kind}-${step.title}`} className="fade-up relative flex gap-4 pb-6 last:pb-0">
                    {!last && <span className="absolute left-[19px] top-10 h-[calc(100%-2.5rem)] w-px bg-border" />}
                    <span
                      className={cn(
                        "flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
                        last ? "bg-gradient-primary text-primary-foreground" : "bg-secondary text-primary",
                      )}
                    >
                      <Icon className="h-4.5 w-4.5" />
                    </span>
                    <div className="min-w-0 flex-1 pt-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                          Step {i + 1}
                        </span>
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="h-3 w-3" /> {step.weeks} {step.weeks === 1 ? "week" : "weeks"}
                        </span>
                      </div>
                      <div className="mt-0.5 text-sm font-semibold text-foreground">{step.title}</div>
                      {step.partner && (
                        <div className="text-xs text-muted-foreground">
                          {step.partner} · Certification: {step.certification}
                        </div>
                      )}
                      <div className="mt-0.5 text-xs text-muted-foreground">{step.detail}</div>
                      {step.kind !== "project" && step.skills.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {step.skills.map((s) => (
                            <Badge key={s} variant="soft">
                              Learn {skillName(s)}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>

            <div className="mt-6 flex justify-end border-t border-border pt-4">
              <Button
                variant="hero"
                onClick={() =>
                  toast.success("Pathway saved", {
                    description: `We'll remind you of each step toward ${job.role}.`,
                  })
                }
              >
                Start this pathway
              </Button>
            </div>
          </Panel>
        )}
      </div>
    </>
  );
}
