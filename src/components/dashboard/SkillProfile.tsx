import { Check, Plus, Sparkles } from "lucide-react";

import { SKILLS, careerInsight, skillGap } from "@/lib/talent-data";
import { cn } from "@/lib/utils";

export function SkillProfile({
  userSkills,
  onToggle,
}: {
  userSkills: string[];
  onToggle: (id: string) => void;
}) {
  const have = new Set(userSkills);
  const insight = careerInsight(userSkills);

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-2xl bg-gradient-primary p-5 text-primary-foreground shadow-elevated">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider opacity-90">
          <Sparkles className="h-3.5 w-3.5" />
          AI career insight
        </div>
        <p key={insight} className="fade-up mt-2.5 text-sm leading-relaxed">
          {insight}
        </p>
      </div>

      <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
        <h2 className="text-base font-semibold text-foreground">Your skills</h2>
        <p className="mt-0.5 text-sm text-muted-foreground">
          Tap to add or remove. Matches update instantly.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {SKILLS.map((s) => {
            const on = have.has(s.id);
            const hot = skillGap(s) > 500;
            return (
              <button
                key={s.id}
                onClick={() => onToggle(s.id)}
                aria-pressed={on}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all",
                  on
                    ? "border-primary bg-primary text-primary-foreground shadow-card"
                    : "border-border bg-card text-muted-foreground hover:border-ring hover:text-foreground",
                )}
              >
                {on ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                {s.name}
                {hot && !on && <span className="h-1.5 w-1.5 rounded-full bg-success" aria-label="In demand" />}
              </button>
            );
          })}
        </div>
        <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
          <span className="h-1.5 w-1.5 rounded-full bg-success" /> High-shortage skill employers need now
        </p>
      </div>
    </div>
  );
}
