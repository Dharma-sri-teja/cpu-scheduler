import { TimelineSlice } from "@/lib/scheduler";

const COLORS = [
  "oklch(0.65 0.16 250)",
  "oklch(0.7 0.14 180)",
  "oklch(0.72 0.16 80)",
  "oklch(0.65 0.18 30)",
  "oklch(0.6 0.18 320)",
  "oklch(0.7 0.15 140)",
  "oklch(0.62 0.17 280)",
  "oklch(0.7 0.16 50)",
];

function colorFor(pid: string) {
  if (pid === "IDLE") return "oklch(0.85 0.01 250)";
  let h = 0;
  for (let i = 0; i < pid.length; i++) h = (h * 31 + pid.charCodeAt(i)) >>> 0;
  return COLORS[h % COLORS.length];
}

export function GanttChart({ timeline }: { timeline: TimelineSlice[] }) {
  if (timeline.length === 0) {
    return (
      <div className="text-sm text-muted-foreground p-4 border border-dashed border-border rounded-md">
        No execution data. Run the simulation to see the Gantt chart.
      </div>
    );
  }
  const total = timeline[timeline.length - 1].end - timeline[0].start;
  return (
    <div className="w-full overflow-x-auto">
      <div className="min-w-[600px]">
        <div className="flex w-full rounded-md overflow-hidden border border-border">
          {timeline.map((s, i) => {
            const w = ((s.end - s.start) / total) * 100;
            return (
              <div
                key={i}
                className="text-xs font-medium text-white grid place-items-center py-3 border-r border-white/30 last:border-r-0"
                style={{
                  width: `${w}%`,
                  background: colorFor(s.pid),
                  color: s.pid === "IDLE" ? "oklch(0.4 0.02 250)" : "white",
                }}
                title={`${s.pid}: ${s.start} → ${s.end}`}
              >
                {s.pid}
              </div>
            );
          })}
        </div>
        <div className="flex w-full mt-1 text-[11px] text-muted-foreground">
          {timeline.map((s, i) => {
            const w = ((s.end - s.start) / total) * 100;
            return (
              <div key={i} style={{ width: `${w}%` }} className="relative">
                <span className="absolute -left-1">{s.start}</span>
                {i === timeline.length - 1 && (
                  <span className="absolute -right-1">{s.end}</span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
