import { useMemo, useState } from "react";
import { Bookmark, Clock, MapPin, Users } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { JOBS_NOTE, rankJobs, skillName } from "@/lib/talent-data";
import { cn } from "@/lib/utils";

type Filter = "all" | "strong" | "flexible";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All hiring now" },
  { id: "strong", label: "Strong match 60%+" },
  { id: "flexible", label: "Remote & hybrid" },
];

function MatchRing({ score }: { score: number }) {
  return (
    <div
      className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full"
      style={{
        background: `conic-gradient(var(--primary) ${score * 3.6}deg, var(--secondary) 0deg)`,
      }}
      aria-label={`${score}% match`}
    >
      <div className="flex h-11 w-11 flex-col items-center justify-center rounded-full bg-card">
        <span className="font-display text-[13px] font-semibold leading-none tracking-tight text-foreground">{score}%</span>
        <span className="mt-0.5 text-[9px] font-medium uppercase tracking-wide text-muted-foreground">match</span>
      </div>
    </div>
  );
}

function postedLabel(hours: number) {
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export function JobMatches({ userSkills }: { userSkills: string[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [saved, setSaved] = useState<Set<string>>(new Set());

  const jobs = useMemo(() => {
    const ranked = rankJobs(userSkills);
    if (filter === "strong") return ranked.filter((j) => j.score >= 60);
    if (filter === "flexible") return ranked.filter((j) => j.mode !== "On-site");
    return ranked;
  }, [userSkills, filter]);

  const toggleSave = (id: string) =>
    setSaved((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <section id="jobs" className="scroll-mt-24">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-foreground">Job matching</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Graduate roles at UAE employers, ranked by how well your skills fit
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">{JOBS_NOTE}</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-semibold transition-colors",
                filter === f.id
                  ? "bg-foreground text-background"
                  : "bg-card text-muted-foreground shadow-card hover:text-foreground",
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {jobs.length === 0 && (
          <div className="col-span-full rounded-2xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
            No roles fit this filter yet. Add a skill above or try a workshop below.
          </div>
        )}
        {jobs.map((job) => (
          <article
            key={job.id}
            className="fade-up flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-card transition-shadow hover:shadow-elevated"
          >
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-sky font-display text-sm font-semibold text-accent-foreground">
                {job.initials}
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="truncate text-base font-semibold text-foreground">{job.role}</h3>
                <p className="text-sm text-muted-foreground">
                  {job.company} · {job.sector}
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3 w-3" /> {job.location} · {job.mode}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" /> {postedLabel(job.postedHoursAgo)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="h-3 w-3" /> {job.openings} openings
                  </span>
                </div>
              </div>
              <MatchRing score={job.score} />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {job.matched.map((s) => (
                <Badge key={s} variant="soft">
                  {skillName(s)}
                </Badge>
              ))}
              {job.missing.map((s) => (
                <Badge key={s} variant="gap">
                  + {skillName(s)}
                </Badge>
              ))}
              {job.graduateFriendly && <Badge variant="success">Graduate friendly</Badge>}
            </div>

            <div className="mt-auto flex items-center justify-between gap-2 border-t border-border pt-4">
              <span className="font-display text-sm font-semibold text-foreground">{job.salary}<span className="font-sans text-xs font-normal text-muted-foreground"> / month</span></span>
              <div className="flex gap-2">
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label={saved.has(job.id) ? "Unsave job" : "Save job"}
                  onClick={() => toggleSave(job.id)}
                >
                  <Bookmark className={cn(saved.has(job.id) && "fill-primary text-primary")} />
                </Button>
                <Button
                  size="sm"
                  onClick={() =>
                    toast.success(`Application started at ${job.company}`, {
                      description: `${job.role} — your profile and matched skills were shared.`,
                    })
                  }
                >
                  Apply now
                </Button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
