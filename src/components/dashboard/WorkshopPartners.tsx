import { useMemo } from "react";
import { Award, CalendarDays, Clock, MonitorSmartphone, Star } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { WORKSHOPS, recommendWorkshops, skillName, type Workshop } from "@/lib/talent-data";

function WorkshopCard({ w, closes }: { w: Workshop; closes: string[] }) {
  const filled = Math.round(((w.seatsTotal - w.seatsLeft) / w.seatsTotal) * 100);
  const low = w.seatsLeft <= 7;
  return (
    <article className="fade-up flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-card transition-shadow hover:shadow-elevated">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">{w.partner}</p>
          <h3 className="mt-1 text-base font-semibold text-foreground">{w.title}</h3>
        </div>
        <span className="flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-xs font-semibold text-secondary-foreground">
          <Star className="h-3 w-3 fill-current" /> {w.rating}
        </span>
      </div>

      <div className="flex items-center gap-2 rounded-xl bg-muted px-3 py-2 text-sm">
        <Award className="h-4 w-4 shrink-0 text-primary" />
        <span className="text-foreground">
          Certification: <span className="font-semibold">{w.certification}</span>
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {w.skills.map((s) =>
          closes.includes(s) ? (
            <Badge key={s} variant="success">
              Closes gap · {skillName(s)}
            </Badge>
          ) : (
            <Badge key={s} variant="soft">
              {skillName(s)}
            </Badge>
          ),
        )}
      </div>

      <div className="grid grid-cols-3 gap-2 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <Clock className="h-3 w-3" /> {w.weeks} weeks
        </span>
        <span className="flex items-center gap-1">
          <MonitorSmartphone className="h-3 w-3" /> {w.format}
        </span>
        <span className="flex items-center gap-1">
          <CalendarDays className="h-3 w-3" /> In {w.startsInDays} days
        </span>
      </div>

      <div>
        <div className="mb-1.5 flex justify-between text-xs">
          <span className={low ? "font-semibold text-warning" : "text-muted-foreground"}>
            {w.seatsLeft} seats left
          </span>
          <span className="text-muted-foreground">{w.seatsTotal} total</span>
        </div>
        <Progress value={filled} className="h-1.5" />
      </div>

      <div className="mt-auto flex items-center justify-between gap-2 border-t border-border pt-4">
        <span className="text-sm font-semibold text-foreground">{w.cost}</span>
        <Button
          size="sm"
          variant="soft"
          onClick={() =>
            toast.success(`Seat reserved: ${w.title}`, {
              description: `${w.partner} will email you before it starts in ${w.startsInDays} days.`,
            })
          }
        >
          Enroll
        </Button>
      </div>
    </article>
  );
}

export function WorkshopPartners({ userSkills }: { userSkills: string[] }) {
  const recommended = useMemo(() => recommendWorkshops(userSkills), [userSkills]);
  const others = WORKSHOPS.filter((w) => !recommended.some((r) => r.id === w.id));

  return (
    <section id="workshops" className="scroll-mt-24">
      <div>
        <h2 className="text-xl font-semibold text-foreground">Workshop partners</h2>
        <p className="mt-0.5 text-sm text-muted-foreground">
          Certifications and hands-on training for the skills employers are short on — picked for you
        </p>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {recommended.map((w) => (
          <WorkshopCard key={w.id} w={w} closes={w.closes} />
        ))}
        {others.map((w) => (
          <WorkshopCard key={w.id} w={w} closes={[]} />
        ))}
      </div>
    </section>
  );
}
