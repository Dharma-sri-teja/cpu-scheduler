import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { useProcesses } from "@/lib/process-store";
import { simulate } from "@/lib/scheduler";
import { ArrowRight } from "lucide-react";

export const Route = createFileRoute("/aging")({
  head: () => ({
    meta: [
      { title: "Aging Visualization — CPU Scheduler" },
      {
        name: "description",
        content:
          "Visualize how the aging technique prevents starvation in priority-based CPU scheduling.",
      },
      { property: "og:title", content: "Aging Visualization — CPU Scheduler" },
      {
        property: "og:description",
        content:
          "Side-by-side comparison showing how the aging technique prevents starvation of low-priority processes.",
      },
      { property: "og:url", content: "https://cpu-schedular-1.lovable.app/aging" },
    ],
    links: [
      { rel: "canonical", href: "https://cpu-schedular-1.lovable.app/aging" },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: "Aging Visualization — CPU Scheduler",
          url: "https://cpu-schedular-1.lovable.app/aging",
          description:
            "Educational visualization of the aging technique used to avoid starvation in priority-based CPU scheduling.",
          about: "Aging technique in CPU scheduling",
        }),
      },
    ],
  }),
  component: AgingPage,
});

function AgingPage() {
  const { processes, agingInterval } = useProcesses();

  const without = useMemo(
    () => simulate(processes, { agingEnabled: false, agingInterval }),
    [processes, agingInterval],
  );
  const withAging = useMemo(
    () => simulate(processes, { agingEnabled: true, agingInterval }),
    [processes, agingInterval],
  );

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl md:text-3xl font-bold">Aging Visualization</h1>
        <p className="text-muted-foreground text-sm mt-1">
          See how the aging technique prevents low-priority processes from starving.
        </p>
      </header>

      <section className="rounded-lg border border-border bg-card p-6">
        <h2 className="font-semibold mb-2">How Aging Works</h2>
        <p className="text-sm text-muted-foreground">
          Every time a process waits in the ready queue for{" "}
          <strong>{agingInterval} time units</strong> (configurable in the
          Simulation page), the scheduler reduces its priority value by 1
          (i.e. raises its priority). Eventually even the lowest-priority
          process becomes important enough to run, so it never starves.
        </p>
        <pre className="mt-4 text-xs bg-muted/60 rounded-md p-4 overflow-x-auto">
{`if (waitingTime % agingInterval == 0)
    process.priority = max(1, process.priority - 1)`}
        </pre>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <Card title="Without Aging">
          <PriorityTable
            rows={without.stats.map((s) => ({
              id: s.id,
              base: s.basePriority,
              final: s.finalPriority,
              waiting: s.waiting,
            }))}
          />
        </Card>
        <Card title="With Aging">
          <PriorityTable
            rows={withAging.stats.map((s) => ({
              id: s.id,
              base: s.basePriority,
              final: s.finalPriority,
              waiting: s.waiting,
            }))}
          />
        </Card>
      </section>

      <section className="rounded-lg border border-border bg-card p-5">
        <h2 className="font-semibold mb-3">Aging Events Log</h2>
        {withAging.agingEvents.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No aging adjustments were needed for this dataset.
          </p>
        ) : (
          <ul className="text-sm text-muted-foreground space-y-1 max-h-72 overflow-y-auto">
            {withAging.agingEvents.map((e, i) => (
              <li key={i} className="flex items-center gap-2">
                <span className="text-xs text-foreground/60">t = {e.time}</span>
                <span className="font-medium text-foreground">{e.pid}</span>
                priority {e.from} <ArrowRight className="h-3 w-3 inline" /> {e.to}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <Compare
          label="Average Waiting Time"
          before={without.avgWaiting}
          after={withAging.avgWaiting}
        />
        <Compare
          label="Average Turnaround Time"
          before={without.avgTurnaround}
          after={withAging.avgTurnaround}
        />
      </section>
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-border bg-card p-5">
      <h3 className="font-semibold mb-3">{title}</h3>
      {children}
    </div>
  );
}

function PriorityTable({
  rows,
}: {
  rows: { id: string; base: number; final: number; waiting: number }[];
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="text-muted-foreground">
          <tr>
            <th className="text-left font-medium px-2 py-1">PID</th>
            <th className="text-left font-medium px-2 py-1">Base Pri</th>
            <th className="text-left font-medium px-2 py-1">Final Pri</th>
            <th className="text-left font-medium px-2 py-1">Waiting</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-t border-border">
              <td className="px-2 py-1.5 font-medium">{r.id}</td>
              <td className="px-2 py-1.5">{r.base}</td>
              <td className="px-2 py-1.5">
                <span
                  className={
                    r.final < r.base ? "text-primary font-medium" : ""
                  }
                >
                  {r.final}
                </span>
              </td>
              <td className="px-2 py-1.5">{r.waiting}</td>
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={4} className="text-center text-muted-foreground py-6">
                Add processes to see results.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function Compare({
  label,
  before,
  after,
}: {
  label: string;
  before: number;
  after: number;
}) {
  const diff = before - after;
  return (
    <div className="rounded-lg border border-border bg-card p-5">
      <p className="text-xs text-muted-foreground">{label}</p>
      <div className="flex items-end gap-3 mt-2">
        <div>
          <p className="text-xs text-muted-foreground">Without</p>
          <p className="text-xl font-semibold">{before.toFixed(2)}</p>
        </div>
        <ArrowRight className="h-4 w-4 mb-1.5 text-muted-foreground" />
        <div>
          <p className="text-xs text-muted-foreground">With Aging</p>
          <p className="text-xl font-semibold text-primary">{after.toFixed(2)}</p>
        </div>
        <span
          className={`ml-auto text-xs px-2 py-1 rounded ${
            diff > 0
              ? "bg-primary/10 text-primary"
              : diff < 0
                ? "bg-destructive/10 text-destructive"
                : "bg-muted text-muted-foreground"
          }`}
        >
          {diff > 0 ? "↓" : diff < 0 ? "↑" : "="} {Math.abs(diff).toFixed(2)}
        </span>
      </div>
    </div>
  );
}
