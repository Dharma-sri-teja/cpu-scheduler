import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Play, RotateCw } from "lucide-react";
import { useProcesses } from "@/lib/process-store";
import { simulate } from "@/lib/scheduler";
import { GanttChart } from "@/components/GanttChart";

export const Route = createFileRoute("/simulation")({
  head: () => ({
    meta: [
      { title: "Scheduling Simulation — CPU Scheduler" },
      {
        name: "description",
        content:
          "Run preemptive priority scheduling and visualize execution as a Gantt chart with timing metrics.",
      },
      { property: "og:title", content: "Scheduling Simulation — CPU Scheduler" },
      {
        property: "og:description",
        content:
          "Run preemptive priority scheduling and visualize execution as a Gantt chart with timing metrics.",
      },
      { property: "og:url", content: "https://cpu-schedular-1.lovable.app/simulation" },
    ],
    links: [
      { rel: "canonical", href: "https://cpu-schedular-1.lovable.app/simulation" },
    ],
  }),
  component: SimulationPage,
});

function SimulationPage() {
  const { processes, agingEnabled, setAgingEnabled, agingInterval, setAgingInterval } =
    useProcesses();
  const [hasRun, setHasRun] = useState(false);
  const [loading, setLoading] = useState(false);

  const result = useMemo(
    () => simulate(processes, { agingEnabled, agingInterval }),
    [processes, agingEnabled, agingInterval, hasRun],
  );

  function runSimulation() {
    setLoading(true);
    // Small natural delay so the user perceives the run action
    setTimeout(() => {
      setHasRun(true);
      setLoading(false);
    }, 350);
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl md:text-3xl font-bold">Scheduling Simulation</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Preemptive priority scheduling. Lower priority value = higher importance.
        </p>
      </header>

      <div className="rounded-lg border border-border bg-card p-5 flex flex-wrap items-end gap-4">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={agingEnabled}
            onChange={(e) => setAgingEnabled(e.target.checked)}
          />
          Enable Aging (Starvation Avoidance)
        </label>
        <label className="text-sm">
          <span className="block text-xs text-muted-foreground mb-1">
            Aging Interval (time units waited per priority bump)
          </span>
          <input
            type="number"
            min={1}
            max={50}
            value={agingInterval}
            disabled={!agingEnabled}
            onChange={(e) => setAgingInterval(Math.max(1, Number(e.target.value) || 1))}
            className="w-32 border border-border rounded px-3 py-1.5 bg-background"
          />
        </label>
        <div className="ml-auto flex gap-2">
          <button
            onClick={runSimulation}
            disabled={processes.length === 0 || loading}
            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50"
          >
            {loading ? (
              <RotateCw className="h-4 w-4 animate-spin" />
            ) : (
              <Play className="h-4 w-4" />
            )}
            {loading ? "Running..." : "Run Simulation"}
          </button>
        </div>
      </div>

      {processes.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          No processes defined. Go to{" "}
          <Link to="/processes" className="text-primary hover:underline">
            Process Management
          </Link>{" "}
          to add some.
        </div>
      ) : (
        <>
          <Section title="Gantt Chart">
            <GanttChart timeline={result.timeline} />
          </Section>

          <div className="grid gap-4 md:grid-cols-4">
            <Stat label="Avg Waiting Time" value={result.avgWaiting.toFixed(2)} />
            <Stat label="Avg Turnaround" value={result.avgTurnaround.toFixed(2)} />
            <Stat label="CPU Utilization" value={`${result.cpuUtilization.toFixed(1)}%`} />
            <Stat label="Throughput" value={`${result.throughput.toFixed(3)} /unit`} />
          </div>

          <Section title="Per-Process Metrics">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 text-muted-foreground">
                  <tr>
                    <Th>PID</Th>
                    <Th>Arrival</Th>
                    <Th>Burst</Th>
                    <Th>Base Priority</Th>
                    <Th>Final Priority</Th>
                    <Th>Completion</Th>
                    <Th>Turnaround</Th>
                    <Th>Waiting</Th>
                    <Th>Response</Th>
                  </tr>
                </thead>
                <tbody>
                  {result.stats.map((s) => (
                    <tr key={s.id} className="border-t border-border">
                      <Td className="font-medium">{s.id}</Td>
                      <Td>{s.arrival}</Td>
                      <Td>{s.burst}</Td>
                      <Td>{s.basePriority}</Td>
                      <Td>
                        <span
                          className={
                            s.finalPriority < s.basePriority
                              ? "text-primary font-medium"
                              : ""
                          }
                        >
                          {s.finalPriority}
                        </span>
                      </Td>
                      <Td>{s.completion}</Td>
                      <Td>{s.turnaround}</Td>
                      <Td>{s.waiting}</Td>
                      <Td>{s.response}</Td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>

          <Section title="Step-by-Step Execution">
            <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside max-h-72 overflow-y-auto">
              {result.timeline.map((s, i) => (
                <li key={i}>
                  Time {s.start} → {s.end}:{" "}
                  {s.pid === "IDLE" ? (
                    <span className="italic">CPU idle</span>
                  ) : (
                    <>
                      <span className="font-medium text-foreground">{s.pid}</span> running
                    </>
                  )}
                </li>
              ))}
            </ol>
          </Section>

          <Section title="Scheduler Event Log">
            {result.events.length === 0 ? (
              <p className="text-sm text-muted-foreground">No events recorded.</p>
            ) : (
              <ul className="text-xs md:text-sm space-y-1 max-h-72 overflow-y-auto font-mono">
                {result.events.map((e, i) => {
                  // Colour-code by event type so it reads like a real OS trace
                  if (e.type === "aging") {
                    return (
                      <li key={i} className="text-primary">
                        [t={e.time}] AGING — {e.pid} priority {e.from} → {e.to}
                      </li>
                    );
                  }
                  if (e.type === "preempt") {
                    return (
                      <li key={i} className="text-destructive">
                        [t={e.time}] PREEMPT — {e.from} preempted by {e.to}
                      </li>
                    );
                  }
                  if (e.type === "dispatch") {
                    return (
                      <li key={i} className="text-muted-foreground">
                        [t={e.time}] DISPATCH — CPU starts running {e.pid}
                      </li>
                    );
                  }
                  return (
                    <li key={i} className="text-foreground">
                      [t={e.time}] COMPLETE — {e.pid} finished
                    </li>
                  );
                })}
              </ul>
            )}
          </Section>
        </>
      )}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-border bg-card p-5">
      <h2 className="font-semibold mb-4">{title}</h2>
      {children}
    </section>
  );
}
function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-2xl font-semibold mt-1">{value}</p>
    </div>
  );
}
function Th({ children }: { children: React.ReactNode }) {
  return <th className="text-left font-medium px-3 py-2">{children}</th>;
}
function Td({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <td className={`px-3 py-2 ${className}`}>{children}</td>;
}
