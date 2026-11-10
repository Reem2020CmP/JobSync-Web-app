import type { TooltipProps } from "recharts";

/** Shared tooltip for dashboard charts. `names` maps data keys to readable labels. */
export function ChartTooltip({
  active,
  payload,
  label,
  names = {},
  suffix = "",
}: TooltipProps<number, string> & { names?: Record<string, string>; suffix?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-border bg-popover px-3 py-2.5 text-xs shadow-elevated">
      <div className="mb-1.5 font-semibold text-popover-foreground">{label}</div>
      {payload.map((p) => (
        <div key={String(p.dataKey)} className="flex items-center gap-2 text-muted-foreground">
          <span className="h-2 w-2 rounded-full" style={{ background: p.color }} />
          {names[String(p.dataKey)] ?? p.name}
          <span className="ml-auto pl-3 font-semibold tabular-nums text-foreground">
            {Number(p.value).toLocaleString()}
            {suffix}
          </span>
        </div>
      ))}
    </div>
  );
}
